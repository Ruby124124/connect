
export interface Contact {
  id: string;
  name: string;
  status: string;
  avatar: string;
  voice?: {
    pitch: number;
    rate: number;
  };
}

export interface Message {
  id: string;
  sender: 'user' | 'ai';
  text?: string;
  image?: string;
  imageTitle?: string; // New field for the text overlaid on the image
  timestamp: number;
  senderInfo?: {
    name: string;
    avatar: string;
    voice?: {
      pitch: number;
      rate: number;
    };
  };
}

export interface HelpRequest {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  title: string;
  description: string;
  status: 'open' | 'fulfilled';
  helperName?: string;
  timestamp: number;
}

export interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  type: 'general' | 'medicine' | 'emergency';
  content: string;
}
