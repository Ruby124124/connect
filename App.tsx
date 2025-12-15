import React, { useState, useEffect, useRef } from 'react';
import { CONTACTS, GROUPS, GROUP_MEMBERS, ELDER_IMAGES, INITIAL_MESSAGES, USER_AVATAR, INITIAL_HELP_REQUESTS, INITIAL_CALENDAR_EVENTS } from './constants';
import { Message, Contact, HelpRequest, CalendarEvent } from './types';
import { sendMessageToGemini } from './services/geminiService';
import { 
  AppLogo, 
  PhoneIcon, 
  VideoIcon, 
  SearchIcon, 
  MicrophoneIcon,
  StopIcon,
  PencilIcon,
  TrashIcon,
  XIcon
} from './components/Icons';

// Mock data for dynamic request generation
const MOCK_AID_TITLES = [
  "多出的有機蔬菜", "誰有十字起子？", "想學做古早味蛋糕", "推薦好的推拿師傅", "舊衣物回收", 
  "需要借用手推車", "家裡燈泡壞了", "分享自製蘿蔔糕", "尋找走失的狗", "社區花園澆水志工",
  "有人會設定手機嗎？", "贈送二手書籍", "揪團去買菜", "想找人下象棋", "浴室防滑貼片安裝"
];
const MOCK_AID_DESCRIPTIONS = [
  "朋友送太多了，一個人吃不完，分送給有緣人。", "要組裝櫃子，找不到工具。", "小時候的味道，想自己動手做做看。", 
  "腰痠背痛好幾天了，想找厲害的師傅。", "整理了一些沒穿的衣服，都很新。",
  "要搬幾箱水，需要借推車一小時。", "天花板太高了，我不敢爬梯子，求助。", "剛蒸好的，很香喔！",
  "黑色的貴賓狗，叫皮皮，麻煩大家幫忙留意。", "最近天氣熱，花草需要多澆水。",
  "字太小了看不清楚，想調大一點。", "都是一些養生的書，歡迎索取。", "明天早上要去市場，有人要一起分攤計程車費嗎？",
  "好久沒下棋了，在活動中心等你。", "怕滑倒，買了貼片但不會貼。"
];

const App: React.FC = () => {
  // Top Level View State: 'chat' | 'aid' | 'calendar'
  const [viewMode, setViewMode] = useState<'chat' | 'aid' | 'calendar'>('chat');

  // --- Chat Room States ---
  const [activeTab, setActiveTab] = useState<'friends' | 'groups'>('friends');
  const [activeContactId, setActiveContactId] = useState<string>(CONTACTS[0].id);
  const [conversations, setConversations] = useState<Record<string, Message[]>>(() => {
    const initial: Record<string, Message[]> = {};
    CONTACTS.forEach(contact => {
      initial[contact.id] = contact.id === '1' ? [...INITIAL_MESSAGES] : [];
    });
    GROUPS.forEach(group => {
      initial[group.id] = [];
    });
    return initial;
  });
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isVideoCallActive, setIsVideoCallActive] = useState(false);
  
  // --- Mutual Aid States ---
  const [helpRequests, setHelpRequests] = useState<HelpRequest[]>(() => {
    const randomReqs = Array.from({ length: 3 }).map((_, i) => {
      const randomContact = CONTACTS[Math.floor(Math.random() * CONTACTS.length)];
      const idx = Math.floor(Math.random() * MOCK_AID_TITLES.length);
      return {
        id: `init-rand-${i}-${Date.now()}`,
        authorId: randomContact.id,
        authorName: randomContact.name,
        authorAvatar: randomContact.avatar,
        title: MOCK_AID_TITLES[idx],
        description: MOCK_AID_DESCRIPTIONS[idx],
        status: 'open' as const,
        timestamp: Date.now() - Math.floor(Math.random() * 86400000) // Random time within last 24h
      };
    });
    return [...INITIAL_HELP_REQUESTS, ...randomReqs].sort((a, b) => b.timestamp - a.timestamp);
  });
  const [aidInputText, setAidInputText] = useState('');
  const [isListeningAid, setIsListeningAid] = useState(false);

  // --- Calendar States ---
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(INITIAL_CALENDAR_EVENTS);
  const [calendarInputText, setCalendarInputText] = useState('');
  const [isListeningCalendar, setIsListeningCalendar] = useState(false);
  
  // Modal & Edit States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [isListeningEdit, setIsListeningEdit] = useState(false);

  // Refs
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // --- Derived Data ---
  const activeContact = [...CONTACTS, ...GROUPS].find(c => c.id === activeContactId) || CONTACTS[0];
  const currentMessages = conversations[activeContactId] || [];
  const displayList = activeTab === 'friends' ? CONTACTS : GROUPS;

  // --- Effects ---
  useEffect(() => {
    if (!isVideoCallActive && viewMode === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [currentMessages, isTyping, activeContactId, isVideoCallActive, viewMode]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    if (isVideoCallActive) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(s => {
          stream = s;
          if (localVideoRef.current) localVideoRef.current.srcObject = s;
        })
        .catch(err => console.error("Error accessing camera:", err));
    }
    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, [isVideoCallActive]);

  useEffect(() => {
    if (isVideoCallActive && !isSpeaking && !isTyping && !isListening) {
      const timer = setTimeout(() => startListening(), 800);
      return () => clearTimeout(timer);
    }
  }, [isVideoCallActive, isSpeaking, isTyping, isListening]);

  // Effect to simulate dynamic updates in Mutual Aid Society
  useEffect(() => {
    const intervalId = setInterval(() => {
      const randomAction = Math.random();
      
      // 50% chance to add a new request from a neighbor
      if (randomAction < 0.5) {
        const randomContact = CONTACTS[Math.floor(Math.random() * CONTACTS.length)];
        const idx = Math.floor(Math.random() * MOCK_AID_TITLES.length);
        
        const newReq: HelpRequest = {
          id: `auto-${Date.now()}-${Math.floor(Math.random()*1000)}`,
          authorId: randomContact.id,
          authorName: randomContact.name,
          authorAvatar: randomContact.avatar,
          title: MOCK_AID_TITLES[idx],
          description: MOCK_AID_DESCRIPTIONS[idx],
          status: 'open',
          timestamp: Date.now()
        };
        
        setHelpRequests(prev => [newReq, ...prev].slice(0, 50)); // Keep list size manageable
      } 
      // 30% chance to fulfill an existing open request (simulate a neighbor helping)
      else if (randomAction < 0.8) {
         setHelpRequests(prev => {
            const openReqs = prev.filter(r => r.status === 'open' && r.authorId !== 'user');
            if (openReqs.length === 0) return prev;
            
            const targetReq = openReqs[Math.floor(Math.random() * openReqs.length)];
            // Pick a random helper who is NOT the author
            let helper = CONTACTS[Math.floor(Math.random() * CONTACTS.length)];
            
            return prev.map(req => {
               if (req.id === targetReq.id) {
                  return { ...req, status: 'fulfilled', helperName: helper.name };
               }
               return req;
            });
         });
      }
    }, 10000);

    return () => clearInterval(intervalId);
  }, []);

  // --- Helper Functions ---

  const speak = (text: string, pitch = 1, rate = 1.9) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-TW'; 
      utterance.rate = rate; 
      utterance.pitch = pitch;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const processMessage = async (text?: string, imageUrl?: string, imageTitle?: string) => {
    if (!text && !imageUrl) return;
    const timestamp = Date.now();
    const userMsg: Message = {
      id: timestamp.toString(),
      sender: 'user',
      text: text || '',
      image: imageUrl,
      imageTitle: imageTitle,
      timestamp: timestamp,
    };

    setConversations(prev => ({
      ...prev,
      [activeContactId]: [...(prev[activeContactId] || []), userMsg]
    }));
    
    setIsTyping(true);
    stopSpeaking();

    try {
      const isGroup = activeTab === 'groups' || !!GROUPS.find(g => g.id === activeContactId);
      const groupMembers = isGroup ? GROUP_MEMBERS[activeContactId] : undefined;
      
      const aiResponse = await sendMessageToGemini(
        activeContactId, activeContact.name, text || '', groupMembers, imageTitle
      );
      
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: aiResponse.text,
        image: aiResponse.image,
        timestamp: Date.now(),
        senderInfo: aiResponse.member ? {
          name: aiResponse.member.name,
          avatar: aiResponse.member.avatar,
          voice: aiResponse.member.voice
        } : ( !isGroup ? {
          name: activeContact.name,
          avatar: activeContact.avatar,
          voice: activeContact.voice
        } : undefined)
      };

      setConversations(prev => ({
        ...prev,
        [activeContactId]: [...(prev[activeContactId] || []), aiMsg]
      }));

      const pitch = aiMsg.senderInfo?.voice?.pitch || 1;
      const rate = aiMsg.senderInfo?.voice?.rate || 1.9;
      if (aiResponse.text) speak(aiResponse.text, pitch, rate);

    } catch (error) {
      console.error("Error getting AI response", error);
    } finally {
      setIsTyping(false);
    }
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window)) {
      if (!isVideoCallActive) alert("您的瀏覽器不支援語音辨識功能。");
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = 'zh-TW';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => {
      setIsListening(true);
      window.speechSynthesis.cancel();
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) processMessage(transcript);
    };
    recognition.onend = () => setIsListening(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };
    try { recognition.start(); } catch (e) { console.error("Recognition start failed", e); setIsListening(false); }
  };

  const toggleVideoCall = () => {
    if (isVideoCallActive) {
      stopSpeaking();
      setIsVideoCallActive(false);
    } else {
      setIsVideoCallActive(true);
    }
  };

  // --- Mutual Aid Logic ---
  const startListeningAid = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("您的瀏覽器不支援語音辨識功能。");
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = 'zh-TW';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListeningAid(true);
      window.speechSynthesis.cancel();
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        setAidInputText(transcript);
      }
    };

    recognition.onend = () => {
      setIsListeningAid(false);
    };
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      console.error("Aid Speech error", event.error);
      setIsListeningAid(false);
    };

    try {
      recognition.start();
    } catch (e) {
      console.error("Aid Recognition start failed", e);
      setIsListeningAid(false);
    }
  };

  const handlePostRequest = () => {
    if (!aidInputText.trim()) return;
    const newRequest: HelpRequest = {
      id: Date.now().toString(),
      authorId: 'user',
      authorName: '我 (Me)',
      authorAvatar: USER_AVATAR,
      title: aidInputText, 
      description: '語音發布的需求',
      status: 'open',
      timestamp: Date.now()
    };
    setHelpRequests([newRequest, ...helpRequests]);
    setAidInputText('');
    alert('需求已發布！');
  };

  const handleHelp = (reqId: string) => {
    setHelpRequests(prev => prev.map(req => {
      if (req.id === reqId) {
        return { ...req, status: 'fulfilled', helperName: '我 (Me)' };
      }
      return req;
    }));
    alert('太棒了！感謝您的熱心幫忙！');
  };

  // --- Calendar Logic ---
  const startListeningCalendar = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("您的瀏覽器不支援語音辨識功能。");
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = 'zh-TW';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListeningCalendar(true);
      window.speechSynthesis.cancel();
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
        setCalendarInputText(transcript);
      }
    };

    recognition.onend = () => {
      setIsListeningCalendar(false);
    };
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      console.error("Calendar Speech error", event.error);
      setIsListeningCalendar(false);
    };

    try {
      recognition.start();
    } catch (e) {
      console.error("Calendar Recognition start failed", e);
      setIsListeningCalendar(false);
    }
  };

  const startListeningEdit = (eventId: string) => {
     if (!('webkitSpeechRecognition' in window)) {
      alert("您的瀏覽器不支援語音辨識功能。");
      return;
    }
    setEditingEventId(eventId);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = 'zh-TW';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListeningEdit(true);
      window.speechSynthesis.cancel();
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) {
         setCalendarEvents(prev => prev.map(ev => {
            if (ev.id === eventId) {
               const isMedicine = transcript.includes('藥');
               const isEmergency = transcript.includes('跌倒') || transcript.includes('不舒服');
               return { 
                  ...ev, 
                  content: transcript,
                  type: isEmergency ? 'emergency' : (isMedicine ? 'medicine' : 'general')
               };
            }
            return ev;
         }));
      }
    };

    recognition.onend = () => {
      setIsListeningEdit(false);
      setEditingEventId(null);
    };
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      console.error("Calendar Edit Speech error", event.error);
      setIsListeningEdit(false);
      setEditingEventId(null);
    };

    try {
      recognition.start();
    } catch (e) {
      console.error("Calendar Edit Recognition start failed", e);
      setIsListeningEdit(false);
      setEditingEventId(null);
    }
  }

  const handleAddCalendarEvent = () => {
    if (!calendarInputText.trim()) return;
    
    const isMedicine = calendarInputText.includes('藥');
    const isEmergency = calendarInputText.includes('跌倒') || calendarInputText.includes('不舒服');
    
    const newEvent: CalendarEvent = {
      id: `cal-${Date.now()}`,
      date: selectedDate,
      type: isEmergency ? 'emergency' : (isMedicine ? 'medicine' : 'general'),
      content: calendarInputText
    };

    setCalendarEvents([...calendarEvents, newEvent]);
    setCalendarInputText('');
    // alert('已新增至月曆！'); // Removed alert to streamline UX
  };

  const handleDeleteEvent = (id: string) => {
    // Immediate deletion without confirmation to ensure smooth UX as requested
    setCalendarEvents(prev => prev.filter(ev => ev.id !== id));
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const days = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    return { days, firstDay };
  };

  const renderCalendar = () => {
    const { days, firstDay } = getDaysInMonth(currentDate);
    const dayElements = [];
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // Empty slots for days before the 1st
    for (let i = 0; i < firstDay; i++) {
      dayElements.push(<div key={`empty-${i}`} className="h-32 border-b border-r border-[#E0E0E0] bg-[#FFF8E7]"></div>);
    }

    // Days of the month
    for (let d = 1; d <= days; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isSelected = selectedDate === dateStr;
      const dayEvents = calendarEvents.filter(e => e.date === dateStr);
      
      dayElements.push(
        <div 
          key={dateStr} 
          onClick={() => {
            setSelectedDate(dateStr);
            setCalendarInputText(''); // Clear input when opening new date
            setIsModalOpen(true);
          }}
          className={`h-32 border-b border-r border-[#E0E0E0] p-2 cursor-pointer transition-colors relative flex flex-col gap-1 overflow-hidden ${isSelected ? 'bg-[#E3F2FD] ring-2 ring-inset ring-[#1A3D7C]' : 'bg-white hover:bg-[#F9F9F9]'}`}
        >
          <span className={`font-bold text-lg mb-1 ${isSelected ? 'text-[#1A3D7C]' : 'text-[#000000]'}`}>{d}</span>
          {dayEvents.slice(0, 3).map(ev => (
            <div key={ev.id} className={`text-xs px-2 py-1 rounded-full truncate font-medium ${
                ev.type === 'emergency' ? 'bg-[#FFF3E0] text-[#E65100]' :
                ev.type === 'medicine' ? 'bg-[#E3F2FD] text-[#1A3D7C]' : 'bg-[#F5F5F5] text-[#333333]'
            }`}>
              {ev.type === 'emergency' ? '⚠️ ' : (ev.type === 'medicine' ? '💊 ' : '')}{ev.content}
            </div>
          ))}
          {dayEvents.length > 3 && (
             <div className="text-xs text-center text-[#333333] font-bold">...還有 {dayEvents.length - 3} 項</div>
          )}
        </div>
      );
    }

    return dayElements;
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F2F2F2] p-4 font-sans text-slate-900">
      
      <div className="relative flex h-[834px] w-[1194px] flex-col overflow-hidden rounded-[2rem] bg-[#FFF8E7] shadow-2xl ring-8 ring-black/5 group/design-root">
        
        {/* Modal for Calendar Events */}
        {isModalOpen && viewMode === 'calendar' && (
           <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 animate-in fade-in duration-200 backdrop-blur-sm">
              <div className="bg-[#FFF8E7] rounded-[2.5rem] w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden ring-8 ring-[#1A3D7C]/10">
                 {/* Modal Header - Larger */}
                 <div className="p-8 border-b-2 border-[#E0E0E0] flex justify-between items-center bg-[#FFF8E7]">
                    <div className="flex items-center gap-4">
                       <div className="bg-[#1A3D7C] text-white px-6 py-3 rounded-2xl text-3xl font-black shadow-md tracking-wide">{selectedDate}</div>
                       <h3 className="text-3xl font-bold text-[#000000]">行程紀錄</h3>
                    </div>
                    <button 
                       onClick={() => {
                          setIsModalOpen(false);
                          setEditingEventId(null);
                          setIsListeningEdit(false);
                          setCalendarInputText('');
                       }} 
                       className="p-4 hover:bg-black/5 rounded-full text-[#333333] transition-colors hover:scale-110 active:scale-95"
                    >
                       <div className="scale-150"><XIcon /></div>
                    </button>
                 </div>
                 
                 {/* Modal Body: List - Spaced out */}
                 <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-[#FFF8E7]">
                    {calendarEvents.filter(e => e.date === selectedDate).length === 0 ? (
                       <div className="flex flex-col items-center justify-center py-20 text-[#333333]/50 gap-6">
                          <div className="scale-[3] mb-4 text-[#1A3D7C]/20"><PencilIcon /></div>
                          <p className="text-3xl font-bold text-[#333333]/40">今天還沒有任何紀錄喔！</p>
                          <p className="text-xl">請點擊下方麥克風新增</p>
                       </div>
                    ) : (
                       calendarEvents.filter(e => e.date === selectedDate).map((ev) => (
                          <div key={ev.id} className="bg-white border-2 border-[#E0E0E0] rounded-3xl p-6 flex items-center justify-between shadow-sm group hover:border-[#1A3D7C]/50 transition-all">
                             <div className="flex-1 flex items-center gap-6">
                                {/* Huge Icon */}
                                <div className={`shrink-0 w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shadow-inner ${
                                    ev.type === 'emergency' ? 'bg-[#FFF3E0] text-[#E65100]' :
                                    ev.type === 'medicine' ? 'bg-[#E3F2FD] text-[#1A3D7C]' : 'bg-[#F5F5F5] text-[#333333]'
                                }`}>
                                   {ev.type === 'emergency' ? '⚠️' : (ev.type === 'medicine' ? '💊' : '📅')}
                                </div>
                                
                                <div className="flex-1">
                                   {editingEventId === ev.id ? (
                                      <p className="text-3xl font-bold text-[#FF7F50] animate-pulse flex items-center gap-3">
                                         <span className="w-4 h-4 rounded-full bg-[#FF7F50]"></span>
                                         聆聽中...
                                      </p>
                                   ) : (
                                      <p className="text-3xl font-bold text-[#000000] leading-snug">{ev.content}</p>
                                   )}
                                   <p className="text-xl font-medium text-[#333333] mt-2 flex items-center gap-2">
                                      {ev.type === 'emergency' ? '⚠️ 緊急事件' : (ev.type === 'medicine' ? '💊 用藥提醒' : '📅 一般行程')}
                                   </p>
                                </div>
                             </div>
                             
                             <div className="flex items-center gap-3 ml-6">
                                <button 
                                   onClick={() => startListeningEdit(ev.id)}
                                   disabled={isListeningEdit || isListeningCalendar}
                                   className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-all border-4 ${isListeningEdit && editingEventId === ev.id ? 'bg-[#FF7F50] text-white border-[#FF7F50] shadow-lg scale-110' : 'bg-white text-[#1A3D7C] border-[#1A3D7C] hover:bg-[#E3F2FD]'}`}
                                   title="語音編輯"
                                >
                                   <div className="scale-150">{isListeningEdit && editingEventId === ev.id ? <MicrophoneIcon /> : <PencilIcon />}</div>
                                </button>
                                <button 
                                   onClick={() => handleDeleteEvent(ev.id)}
                                   disabled={isListeningEdit || isListeningCalendar}
                                   className="w-20 h-20 bg-white text-[#FF7F50] border-4 border-[#FF7F50] rounded-2xl flex items-center justify-center hover:bg-[#FFF3E0] transition-colors"
                                   title="刪除"
                                >
                                   <div className="scale-150"><TrashIcon /></div>
                                </button>
                             </div>
                          </div>
                       ))
                    )}
                 </div>

                 {/* Modal Footer: Add New Event via Voice - Maximized for touch */}
                 <div className="p-8 bg-[#F2F2F2] border-t-2 border-[#E0E0E0] shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)]">
                    <h4 className="text-[#1A3D7C] font-bold mb-4 flex items-center gap-3 text-2xl">
                        <div className="p-2 bg-[#E3F2FD] rounded-lg"><MicrophoneIcon /></div>
                        新增記事
                    </h4>
                    <div className="flex items-center gap-6">
                        <button 
                            onClick={startListeningCalendar}
                            disabled={isListeningCalendar || isListeningEdit}
                            className={`shrink-0 flex items-center justify-center w-24 h-24 rounded-full border-8 transition-all shadow-xl active:scale-95 ${isListeningCalendar ? 'bg-red-500 border-red-200 animate-pulse text-white' : 'bg-[#FF7F50] border-white text-white hover:bg-[#E06E45] ring-4 ring-[#FF7F50]/20'}`}
                        >
                             <div className="scale-[2]"><MicrophoneIcon /></div>
                        </button>
                        
                        <div className="flex-1 h-24 rounded-3xl bg-white border-2 border-[#E0E0E0] flex items-center px-6 overflow-hidden relative shadow-inner">
                             {isListeningCalendar ? (
                                 <span className="text-[#FF7F50] font-bold animate-pulse text-2xl">正在聆聽中...</span>
                             ) : calendarInputText ? (
                                 <span className="text-[#000000] font-bold text-2xl truncate">{calendarInputText}</span>
                             ) : (
                                 <span className="text-gray-400 text-2xl font-medium">點擊左側麥克風說話...</span>
                             )}
                        </div>

                        <button 
                            onClick={handleAddCalendarEvent}
                            disabled={!calendarInputText || isListeningCalendar}
                            className={`shrink-0 h-24 px-10 rounded-3xl font-black text-2xl transition-all ${!calendarInputText || isListeningCalendar ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-[#1A3D7C] text-white hover:bg-[#153265] shadow-lg hover:shadow-[#1A3D7C]/30 hover:-translate-y-1 active:translate-y-0'}`}
                        >
                            新增
                        </button>
                    </div>
                 </div>
              </div>
           </div>
        )}

        {/* Video Call Overlay */}
        {isVideoCallActive && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-between bg-black/95 p-6 text-white animate-in fade-in duration-300">
            <div className="flex flex-1 flex-col items-center justify-center gap-8 w-full">
               <div className="relative">
                 <div className={`rounded-full border-4 border-white/20 shadow-2xl transition-all duration-300 overflow-hidden ${isSpeaking ? 'scale-110 ring-8 ring-[#FF7F50]/60' : 'scale-100'}`} style={{ width: '280px', height: '280px' }}>
                    <img src={activeContact.avatar} alt="Contact" className="w-full h-full object-cover" />
                 </div>
                 <div className="absolute bottom-2 right-1/2 translate-x-1/2 translate-y-full mt-4 flex items-center gap-2 bg-gray-800/80 px-4 py-2 rounded-full backdrop-blur-sm">
                    {isSpeaking ? <span className="flex items-center gap-2 text-[#FF7F50] font-bold animate-pulse"><div className="w-2 h-2 rounded-full bg-[#FF7F50]"></div> 說話中...</span> 
                    : isListening ? <span className="flex items-center gap-2 text-green-400 font-bold animate-pulse"><MicrophoneIcon /> 聆聽中...</span> 
                    : isTyping ? <span className="text-white/80">思考中...</span> 
                    : <span className="text-white/50">連線中</span>}
                 </div>
               </div>
               <div className="text-center">
                 <h3 className="text-4xl font-bold mb-2">{activeContact.name}</h3>
                 <p className="text-xl text-white/60">{activeContact.status}</p>
               </div>
            </div>
            <div className="absolute top-8 right-8 w-56 aspect-[3/4] bg-gray-900 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20 z-10">
               <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover transform scale-x-[-1]" />
            </div>
            <div className="pb-10">
               <button onClick={toggleVideoCall} className="flex items-center justify-center w-24 h-24 bg-red-600 rounded-full shadow-lg hover:bg-red-700 active:scale-95 transition-all ring-4 ring-red-900/30">
                 <div className="transform rotate-[135deg] scale-150 text-white"><PhoneIcon /></div>
               </button>
               <p className="text-center mt-4 text-white/50 font-medium">結束通話</p>
            </div>
          </div>
        )}

        <div className="layout-container flex h-full grow flex-col">
          {/* Header */}
          <header className="relative flex items-center justify-between whitespace-nowrap border-b border-solid border-b-[#E0E0E0] px-10 py-4 sticky top-0 bg-[#FFF8E7] z-10">
            <div className="flex items-center gap-4 text-[#000000]">
              <div className="size-5 text-[#1A3D7C]"><AppLogo /></div>
              <h2 className="text-[#000000] text-2xl font-bold leading-tight tracking-[-0.015em]">樂齡聊天室 Connect Senior</h2>
            </div>
            
            {/* Main View Switcher - Updated with Colors */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex bg-[#F2F2F2] p-1 rounded-xl shadow-sm">
               <button 
                 onClick={() => setViewMode('chat')}
                 className={`px-8 py-2 rounded-lg text-xl font-bold transition-all ${viewMode === 'chat' ? 'bg-[#1A3D7C] text-white shadow-sm' : 'text-[#333333] hover:bg-white/50'}`}
               >
                 聊天室
               </button>
               <button 
                 onClick={() => setViewMode('aid')}
                 className={`px-8 py-2 rounded-lg text-xl font-bold transition-all ${viewMode === 'aid' ? 'bg-[#1A3D7C] text-white shadow-sm' : 'text-[#333333] hover:bg-white/50'}`}
               >
                 互助會
               </button>
               <button 
                 onClick={() => setViewMode('calendar')}
                 className={`px-8 py-2 rounded-lg text-xl font-bold transition-all ${viewMode === 'calendar' ? 'bg-[#1A3D7C] text-white shadow-sm' : 'text-[#333333] hover:bg-white/50'}`}
               >
                 月曆
               </button>
            </div>

            <div className="flex flex-1 justify-end gap-8">
              <div className="flex items-center gap-4">
                {/* Removed Video Button from here */}
              </div>
              <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-12 shadow-sm border-2 border-white" style={{ backgroundImage: `url("${USER_AVATAR}")` }}></div>
            </div>
          </header>

          {/* Body Content */}
          <div className="gap-1 px-6 flex flex-1 justify-center py-5 overflow-hidden h-full">
            
            {/* === View 1: Chat Room Logic === */}
            {viewMode === 'chat' && (
              <>
                <div className="layout-content-container flex flex-col w-96 shrink-0 h-full overflow-y-auto hidden md:flex border-r border-[#E0E0E0] pr-6">
                  <div className="px-2 pb-6 pt-2 grid grid-cols-2 gap-3">
                    <button onClick={() => setActiveTab('friends')} className={`h-16 rounded-2xl text-xl font-bold transition-all shadow-sm ${activeTab === 'friends' ? 'bg-[#1A3D7C] text-white' : 'bg-[#F2F2F2] text-[#333333]'}`}>好友</button>
                    <button onClick={() => setActiveTab('groups')} className={`h-16 rounded-2xl text-xl font-bold transition-all shadow-sm ${activeTab === 'groups' ? 'bg-[#1A3D7C] text-white' : 'bg-[#F2F2F2] text-[#333333]'}`}>群組</button>
                  </div>
                  <div className="px-2 py-3 mb-2">
                    <label className="flex flex-col min-w-40 h-14 w-full">
                      <div className="flex w-full flex-1 items-stretch rounded-2xl h-full shadow-sm">
                        <div className="text-[#333333] flex border-none bg-[#F2F2F2] items-center justify-center pl-4 rounded-l-2xl border-r-0 scale-125"><SearchIcon /></div>
                        <input placeholder="搜尋..." className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-2xl text-[#000000] focus:outline-0 focus:ring-0 border-none bg-[#F2F2F2] focus:border-none h-full placeholder:text-[#333333] px-4 rounded-l-none border-l-0 pl-3 text-lg font-normal leading-normal" />
                      </div>
                    </label>
                  </div>
                  <div className="space-y-2">
                    {displayList.map((item) => (
                      <div key={item.id} onClick={() => { setActiveContactId(item.id); setIsTyping(false); }} className={`flex items-center gap-5 px-4 min-h-[90px] py-3 cursor-pointer hover:bg-[#F2F2F2] rounded-2xl transition-colors ${item.id === activeContactId ? 'bg-[#E3F2FD] ring-2 ring-[#1A3D7C]/20' : 'bg-[#FFF8E7]'}`}>
                        <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full h-16 w-16 shrink-0 shadow-sm border border-white" style={{ backgroundImage: `url("${item.avatar}")` }}></div>
                        <div className="flex flex-col justify-center gap-1">
                          <p className="text-[#000000] text-xl font-bold leading-normal line-clamp-1">{item.name}</p>
                          <p className="text-[#333333] text-base font-medium leading-normal line-clamp-2">{item.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="layout-content-container flex flex-col flex-1 h-full max-w-[960px] relative bg-white rounded-3xl shadow-sm border border-[#E0E0E0] ml-4 overflow-hidden">
                  <div className="flex items-center justify-between gap-3 p-6 border-b border-[#E0E0E0] bg-[#FFF8E7]">
                    <div className="flex items-center gap-4">
                       <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full h-14 w-14 shrink-0 shadow-sm border border-white" style={{ backgroundImage: `url("${activeContact.avatar}")` }}></div>
                       <div>
                          <p className="text-[#000000] tracking-light text-3xl font-bold leading-tight">{activeContact.name}</p>
                          <p className="text-[#333333] text-lg font-medium">{activeContact.status}</p>
                       </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {isSpeaking && <button onClick={stopSpeaking} className="flex items-center gap-2 bg-red-100 text-red-600 px-4 py-2 rounded-full font-bold hover:bg-red-200 transition-colors animate-pulse"><StopIcon /><span>停止朗讀</span></button>}
                      <button onClick={toggleVideoCall} className="flex max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-16 w-16 bg-[#F2F2F2] text-[#000000] hover:bg-[#E0E0E0] transition-colors border-2 border-[#E0E0E0] shadow-sm active:scale-95" title="視訊通話">
                        <div className="text-[#1A3D7C] scale-150"><VideoIcon /></div>
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white">
                    {currentMessages.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full text-[#333333] opacity-60 gap-4">
                          <div className="scale-150 p-4 bg-[#F2F2F2] rounded-full text-[#1A3D7C]"><PhoneIcon /></div>
                          <p className="text-2xl font-medium">點擊下方麥克風或選擇圖片開始聊天</p>
                      </div>
                    ) : (
                      currentMessages.map((msg) => {
                        const isUser = msg.sender === 'user';
                        const avatarUrl = msg.senderInfo?.avatar || activeContact.avatar;
                        const senderName = msg.senderInfo?.name || activeContact.name;
                        return (
                          <div key={msg.id} className={`flex items-end gap-4 ${isUser ? 'justify-end' : ''}`}>
                            {!isUser && <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full w-12 h-12 shrink-0 border border-gray-100 shadow-sm" style={{ backgroundImage: `url("${avatarUrl}")` }}></div>}
                            <div className={`flex flex-1 flex-col gap-2 ${isUser ? 'items-end' : 'items-start'}`}>
                              <p className={`text-[#333333] text-sm font-medium leading-normal max-w-[80%] ${isUser ? 'text-right' : ''}`}>{isUser ? '我' : senderName}</p>
                              {msg.image && (
                                <div className="relative rounded-2xl overflow-hidden shadow-md max-w-[280px] border-4 border-white">
                                  <img src={msg.image} alt="shared" className="w-full h-auto object-cover" />
                                  {msg.imageTitle && (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center p-2 text-center">
                                      <span className="text-3xl font-black text-yellow-300 tracking-wider leading-tight" style={{ textShadow: '2px 2px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000', fontFamily: '"Noto Sans", sans-serif' }}>{msg.imageTitle}</span>
                                    </div>
                                  )}
                                </div>
                              )}
                              {msg.text && <p className={`text-xl font-medium leading-relaxed flex max-w-[85%] rounded-2xl px-6 py-4 text-[#000000] shadow-sm ${isUser ? 'bg-[#FF7F50] text-white rounded-br-none' : 'bg-[#F2F2F2] rounded-bl-none'}`}>{msg.text}</p>}
                            </div>
                            {isUser && <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full w-12 h-12 shrink-0 border border-gray-100" style={{ backgroundImage: `url("${USER_AVATAR}")` }}></div>}
                          </div>
                        );
                      })
                    )}
                    {isTyping && (
                       <div className="flex items-end gap-4">
                         <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full w-12 h-12 shrink-0 border border-gray-100" style={{ backgroundImage: `url("${activeContact.avatar}")` }}></div>
                         <div className="flex flex-1 flex-col gap-2 items-start">
                           <p className="text-[#333333] text-sm font-medium leading-normal max-w-[80%]">{activeContact.name}</p>
                           <p className="text-xl font-medium leading-normal flex max-w-[85%] rounded-2xl px-6 py-4 bg-[#F2F2F2] text-[#000000] rounded-bl-none shadow-sm">...</p>
                         </div>
                       </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  <div className="flex flex-col gap-3 bg-[#FFF8E7] sticky bottom-0 border-t border-[#E0E0E0] pb-6 pt-3">
                     <div className="w-full overflow-x-auto px-6 py-2 no-scrollbar">
                        <div className="flex gap-4">
                           <div className="flex items-center justify-center shrink-0 px-2 text-[#333333] font-bold">分享圖片:</div>
                           {ELDER_IMAGES.map((img) => (
                             <button key={img.id} onClick={() => processMessage(undefined, img.url, img.title)} disabled={isTyping} className="relative group shrink-0 w-28 h-28 rounded-xl overflow-hidden shadow-sm border-2 border-transparent hover:border-[#FF7F50] transition-all transform hover:scale-110 hover:shadow-lg focus:outline-none" title={img.title}>
                                <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 flex items-center justify-center"><span className="text-lg font-black text-yellow-300 tracking-wide text-center leading-tight" style={{ textShadow: '1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000' }}>{img.title}</span></div>
                             </button>
                           ))}
                        </div>
                     </div>
                     <div className="flex flex-col items-center justify-center gap-2 px-6">
                        <button onClick={startListening} disabled={isListening || isTyping} className={`flex items-center justify-center rounded-full w-20 h-20 transition-all shadow-lg active:scale-95 border-4 ${isListening ? 'bg-red-500 text-white animate-pulse shadow-red-200 ring-4 ring-red-100 border-red-400' : 'bg-[#FF7F50] text-white border-white hover:bg-[#E06E45]'} ${isTyping ? 'opacity-50 cursor-not-allowed bg-gray-400' : ''}`} title="點擊開始說話">
                           <div className="scale-150"><MicrophoneIcon /></div>
                        </button>
                        <p className={`font-bold text-lg ${isListening ? 'text-red-500 animate-pulse' : 'text-[#333333]'}`}>{isListening ? '正在聆聽...' : '點擊開始說話'}</p>
                     </div>
                  </div>
                </div>
              </>
            )}

            {/* === View 2: Mutual Aid Society Logic === */}
            {viewMode === 'aid' && (
              <div className="flex w-full h-full max-w-[1000px] mx-auto bg-white rounded-3xl shadow-sm border border-[#E0E0E0] overflow-hidden">
                
                {/* Sidebar: Post Request Area */}
                <div className="w-80 border-r border-[#E0E0E0] bg-[#F2F2F2] flex flex-col p-6 items-center text-center">
                   <h2 className="text-2xl font-bold text-[#000000] mb-4">發布需求</h2>
                   <p className="text-[#333333] mb-6">點擊麥克風<br/>說出您需要的幫助</p>
                   
                   {/* Voice Controls */}
                   <div className="flex-1 flex flex-col items-center justify-center w-full gap-6">
                      {/* Display Text Box */}
                      <div className={`w-full min-h-[120px] p-4 rounded-xl text-lg flex items-center justify-center text-center leading-relaxed ${aidInputText ? 'bg-white shadow-sm text-[#000000] border border-[#E0E0E0]' : 'bg-[#E0E0E0]/50 text-gray-400 border-2 border-dashed border-[#CCCCCC]'}`}>
                          {aidInputText || "例如：\n「我需要人幫忙搬重物...」"}
                      </div>

                      {/* Mic Button */}
                      <button 
                        onClick={startListeningAid}
                        disabled={isListeningAid}
                        className={`flex items-center justify-center w-24 h-24 rounded-full border-4 transition-all shadow-lg active:scale-95 ${isListeningAid ? 'bg-red-500 border-red-200 animate-pulse text-white' : 'bg-[#FF7F50] border-white text-white hover:bg-[#E06E45]'}`}
                      >
                         <div className="scale-150"><MicrophoneIcon /></div>
                      </button>
                      
                      <p className={`font-bold ${isListeningAid ? 'text-red-500 animate-pulse' : 'text-[#333333]'}`}>
                          {isListeningAid ? '正在聆聽...' : '點擊錄音'}
                      </p>

                      {/* Submit Button */}
                      {aidInputText && (
                          <button 
                            onClick={handlePostRequest}
                            className="w-full py-4 rounded-xl bg-[#1A3D7C] text-white text-xl font-bold shadow-md hover:bg-[#153265] transition-all animate-in fade-in slide-in-from-bottom-4 mt-auto"
                          >
                            發布
                          </button>
                      )}
                   </div>
                </div>

                {/* Main Area: Request List */}
                <div className="flex-1 flex flex-col h-full bg-[#FFF8E7]">
                    <div className="p-6 border-b border-[#E0E0E0] bg-white">
                        <h2 className="text-2xl font-bold text-[#000000]">互助許願池</h2>
                        <p className="text-[#333333]">瀏覽鄰居們的需求，伸出援手</p>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                      {helpRequests.map((req) => (
                        <div key={req.id} className="bg-white border-2 border-[#E0E0E0] rounded-2xl p-5 shadow-sm hover:border-[#1A3D7C]/30 transition-colors">
                           <div className="flex items-start justify-between">
                              <div className="flex items-center gap-3">
                                 <img src={req.authorAvatar} alt={req.authorName} className="w-14 h-14 rounded-full border border-gray-100 object-cover" />
                                 <div>
                                    <p className="font-bold text-lg text-[#000000]">{req.authorName}</p>
                                    <p className="text-sm text-[#333333]">{new Date(req.timestamp).toLocaleDateString('zh-TW')} 發布</p>
                                 </div>
                              </div>
                              {req.status === 'fulfilled' && (
                                <span className="bg-[#E3F2FD] text-[#1A3D7C] px-3 py-1 rounded-full text-sm font-bold">已解決</span>
                              )}
                           </div>
                           
                           <div className="mt-4 mb-4">
                              <h3 className="text-2xl font-bold text-[#000000] mb-2">{req.title}</h3>
                              <p className="text-xl text-[#333333] leading-relaxed">{req.description}</p>
                           </div>

                           {req.status === 'open' ? (
                             <button 
                               onClick={() => handleHelp(req.id)}
                               className="w-full bg-white text-[#1A3D7C] border-2 border-[#1A3D7C] py-3 rounded-xl text-xl font-bold hover:bg-[#1A3D7C] hover:text-white transition-all flex items-center justify-center gap-2"
                             >
                               <span>💪</span> 我來幫忙
                             </button>
                           ) : (
                             <div className="bg-[#F2F2F2] p-3 rounded-xl text-center">
                                <p className="text-[#333333] font-medium">感謝 <span className="text-[#FF7F50] font-bold">{req.helperName}</span> 的熱心幫忙！</p>
                             </div>
                           )}
                        </div>
                      ))}
                      <div className="h-10"></div>
                    </div>
                </div>
              </div>
            )}

            {/* === View 3: Calendar Logic (New) === */}
            {viewMode === 'calendar' && (
              <div className="flex w-full h-full max-w-[1000px] mx-auto bg-white rounded-3xl shadow-sm border border-[#E0E0E0] overflow-hidden flex-col">
                
                {/* Main Area: Calendar Grid */}
                <div className="flex-1 flex flex-col h-full bg-[#FFF8E7]">
                    <div className="p-6 border-b border-[#E0E0E0] bg-white flex items-center justify-between">
                        <div>
                          <h2 className="text-2xl font-bold text-[#000000]">生活月曆</h2>
                          <p className="text-[#333333]">管理您的健康與生活</p>
                        </div>
                        <div className="flex gap-2">
                           <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))} className="px-4 py-2 bg-[#F2F2F2] rounded-lg text-[#333333] font-bold hover:bg-[#E0E0E0]">&lt; 上個月</button>
                           <h3 className="text-2xl font-bold text-[#000000] w-32 text-center">{currentDate.getFullYear()} / {currentDate.getMonth() + 1}</h3>
                           <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))} className="px-4 py-2 bg-[#F2F2F2] rounded-lg text-[#333333] font-bold hover:bg-[#E0E0E0]">下個月 &gt;</button>
                        </div>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-6">
                      {/* Weekday Header */}
                      <div className="grid grid-cols-7 mb-2">
                        {['日', '一', '二', '三', '四', '五', '六'].map((day, i) => (
                          <div key={day} className={`text-center font-bold text-lg ${i === 0 || i === 6 ? 'text-[#FF7F50]' : 'text-[#1A3D7C]'}`}>{day}</div>
                        ))}
                      </div>
                      
                      {/* Days Grid */}
                      <div className="grid grid-cols-7 border-t border-l border-[#E0E0E0] shadow-sm bg-white rounded-xl overflow-hidden">
                        {renderCalendar()}
                      </div>
                    </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default App;