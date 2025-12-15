import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { Contact } from "../types";
import { AI_PHOTOS } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Store sessions by contact ID
const sessions: Record<string, Chat> = {};

interface AIResponse {
  text: string;
  image?: string;
  member?: Contact;
}

const createSession = (name: string, isGroup: boolean = false) => {
  let instruction = "";
  
  if (isGroup) {
    instruction = `You are a roleplay system simulating a group chat called "${name}" for senior citizens in Taiwan. 
    You will be given the name and personality of a specific group member to roleplay as for each turn.
    Keep responses short, warm, encouraging, and easy to understand for seniors.
    If the user sends an image with greeting text (e.g., "Good Morning", "Peace"), acknowledge it warmly.
    If the context is appropriate (e.g., responding to a greeting, talking about food/nature), you can simulate sharing a photo by adding the tag [PHOTO] at the end of your message.
    Use Traditional Chinese.`;
  } else {
    instruction = `You are ${name}, a friendly, warm, and polite senior citizen living in Taiwan. 
    You are chatting with a close friend. 
    Keep your responses casual, relatively short, and naturally conversational.
    If the user sends an image with greeting text (e.g., "Good Morning", "Peace"), acknowledge it warmly.
    If the context is appropriate (e.g., responding to a greeting, talking about food/nature), you can simulate sharing a photo by adding the tag [PHOTO] at the end of your message.
    Use Traditional Chinese.`;
  }

  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: instruction,
    },
  });
};

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const sendMessageToGemini = async (
  contactId: string, 
  contactName: string, 
  text: string, 
  groupMembers?: Contact[],
  imageTitle?: string
): Promise<AIResponse> => {
  
  const isGroup = !!groupMembers && groupMembers.length > 0;

  if (!sessions[contactId]) {
    sessions[contactId] = createSession(contactName, isGroup);
  }

  let selectedMember: Contact | undefined;
  
  // Construct the prompt. If there's an image title, explicitly tell the AI.
  let promptText = text;
  if (imageTitle) {
    promptText = `[User sent an image with the text: "${imageTitle}"]`;
  } else if (!text && !imageTitle) {
    promptText = "[User sent a photo]";
  }

  if (isGroup && groupMembers) {
    // 1. Select a random member to respond (who is NOT the user)
    const randomIndex = Math.floor(Math.random() * groupMembers.length);
    selectedMember = groupMembers[randomIndex];

    // 2. Prepend instructions for the AI to adopt this persona
    promptText = `[Instruction: Respond as group member "${selectedMember.name}". Keep it short and friendly.] \n${promptText}`;
  }

  const maxRetries = 3;
  let retryCount = 0;
  let baseDelay = 2000;

  while (true) {
    try {
      const result: GenerateContentResponse = await sessions[contactId].sendMessage({ message: promptText });
      let responseText = result.text || "抱歉，我現在有點困惑，請再說一次？";
      
      // Check for [PHOTO] tag
      let imageUrl: string | undefined;
      if (responseText.includes('[PHOTO]')) {
        responseText = responseText.replace('[PHOTO]', '').trim();
        // Select a random image from the AI_PHOTOS collection
        const randomPhotoIndex = Math.floor(Math.random() * AI_PHOTOS.length);
        imageUrl = AI_PHOTOS[randomPhotoIndex];
      }

      return {
        text: responseText,
        image: imageUrl,
        member: selectedMember
      };
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      
      // Enhanced error detection for various 429 structures
      const msg = error.message || "";
      const isRateLimit = 
        msg.includes("429") || 
        msg.includes("quota") || 
        msg.includes("RESOURCE_EXHAUSTED") || 
        error.status === 429 || 
        error.code === 429 ||
        error.error?.code === 429 ||
        error.error?.status === "RESOURCE_EXHAUSTED";
      
      if (isRateLimit && retryCount < maxRetries) {
        retryCount++;
        const delay = baseDelay * Math.pow(2, retryCount - 1); // 2000ms, 4000ms, 8000ms
        console.log(`Gemini API rate limit hit. Retrying in ${delay}ms...`);
        await wait(delay);
        continue;
      }

      // If we ran out of retries or it's a different error
      delete sessions[contactId]; // Clear session to potentially reset state
      
      if (isRateLimit) {
         return { text: "抱歉，目前系統繁忙（額度已滿），請稍後再試。", member: selectedMember };
      }

      return { text: "抱歉，我現在無法回答。", member: selectedMember };
    }
  }
};