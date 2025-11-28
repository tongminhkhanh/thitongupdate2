import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, GenerateContentResponse } from "@google/genai";

// Global declaration for marked (markdown parser) and katex
declare const marked: any;
declare const renderMathInElement: any;

interface ChatInterfaceProps {
  onBack: () => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
}

// --- Audio Utilities for Live API ---
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function createBlob(data: Float32Array): { data: string; mimeType: string } {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    const s = Math.max(-1, Math.min(1, data[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// --- Component ---
export const ChatInterface: React.FC<ChatInterfaceProps> = ({ onBack }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'init', role: 'model', text: 'Xin chào! Tôi là TRỢ LÝ AI TH ÍT ONG. Tôi có thể giúp gì cho công việc giảng dạy của bạn hôm nay?' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Live Voice State
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  
  // Native TTS State
  const [autoTTS, setAutoTTS] = useState(false);
  const [isTTSActive, setIsTTSActive] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  // Refs for Text Chat
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const aiRef = useRef<GoogleGenAI | null>(null);
  const chatSessionRef = useRef<any>(null);
  const autoTTSRef = useRef(false);

  // Refs for Live API
  const liveSessionRef = useRef<Promise<any> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const streamRef = useRef<MediaStream | null>(null);

  // Refs for Transcription
  const currentInputTranscription = useRef("");
  const currentOutputTranscription = useRef("");

  useEffect(() => {
    aiRef.current = new GoogleGenAI({ apiKey: process.env.API_KEY });
    chatSessionRef.current = aiRef.current.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: 'Bạn là trợ lý giáo dục TRỢ LÝ AI TH ÍT ONG. Hãy trả lời ngắn gọn, súc tích. Nếu có công thức toán, hãy dùng LaTeX (ví dụ $$...$$).',
      }
    });

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setAvailableVoices(voices);
    };
    loadVoices();
    if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      stopLiveSession();
      stopTTS();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  useEffect(() => {
    autoTTSRef.current = autoTTS;
  }, [autoTTS]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLiveActive]); 

  useEffect(() => {
    if (chatContainerRef.current && typeof renderMathInElement !== 'undefined') {
      setTimeout(() => {
        try {
            renderMathInElement(chatContainerRef.current, {
                delimiters: [
                    {left: '$$', right: '$$', display: true},
                    {left: '$', right: '$', display: false},
                    {left: '\\(', right: '\\)', display: false},
                    {left: '\\[', right: '\\]', display: true}
                ],
                throwOnError: false,
                trust: true
            });
        } catch (e) {
            console.error("KaTeX render error:", e);
        }
      }, 100);
    }
  }, [messages]);

  const stopTTS = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsTTSActive(false);
    }
  };

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) {
        alert("Trình duyệt của bạn không hỗ trợ đọc văn bản.");
        return;
    }
    window.speechSynthesis.cancel();
    const cleanText = text
      .replace(/\$\$/g, '')
      .replace(/\$/g, '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/#{1,6}\s/g, '')
      .replace(/`{1,3}/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/!\[[^\]]*\]\([^)]+\)/g, '');

    if (!cleanText.trim()) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'vi-VN';
    const viVoices = availableVoices.filter(v => v.lang.includes('vi'));
    const preferredVoice = viVoices.find(v => v.name.includes('Google')) || viVoices.find(v => v.name.includes('Microsoft')) || viVoices[0];
    
    if (preferredVoice) {
        utterance.voice = preferredVoice;
    }
    
    utterance.rate = 1.0;
    utterance.onstart = () => setIsTTSActive(true);
    utterance.onend = () => setIsTTSActive(false);
    utterance.onerror = () => setIsTTSActive(false);
    
    window.speechSynthesis.speak(utterance);
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;
    stopTTS();
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: inputText };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const thinkingId = 'thinking-' + Date.now();
      setMessages(prev => [...prev, { id: thinkingId, role: 'model', text: '', isThinking: true }]);

      const result = await chatSessionRef.current.sendMessageStream({ message: userMsg.text });
      let fullText = "";
      
      for await (const chunk of result) {
        const c = chunk as GenerateContentResponse;
        if (c.text) {
          fullText += c.text;
          setMessages(prev => {
            const newMsgs = [...prev];
            const lastMsg = newMsgs[newMsgs.length - 1];
            if (lastMsg.isThinking) {
              lastMsg.text = fullText;
            }
            return newMsgs;
          });
        }
      }

      setMessages(prev => {
        const newMsgs = [...prev];
        const lastMsg = newMsgs[newMsgs.length - 1];
        if (lastMsg.isThinking) {
           lastMsg.isThinking = false;
           lastMsg.text = fullText;
        }
        return newMsgs;
      });

      if (autoTTSRef.current && !isLiveActive) {
          speakText(fullText);
      }

    } catch (error) {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: 'Xin lỗi, đã có lỗi xảy ra khi kết nối.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const startLiveSession = async () => {
    try {
      stopTTS();
      setIsLiveActive(true);
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const sessionPromise = aiRef.current!.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: "Bạn là TRỢ LÝ AI TH ÍT ONG, trợ lý giọng nói cho giáo viên. Bạn nói tiếng Việt giọng chuẩn, thân thiện, ngắn gọn và chuyên nghiệp.",
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            if (!inputAudioContextRef.current) return;
            const source = inputAudioContextRef.current.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
               const inputData = e.inputBuffer.getChannelData(0);
               let sum = 0;
               for(let i=0; i<inputData.length; i++) sum += inputData[i]*inputData[i];
               const rms = Math.sqrt(sum/inputData.length);
               setIsUserSpeaking(rms > 0.01); 

               const pcmBlob = createBlob(inputData);
               sessionPromise.then((session: any) => {
                 session.sendRealtimeInput({ media: pcmBlob });
               });
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContextRef.current.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            if (msg.serverContent?.inputTranscription?.text) {
               currentInputTranscription.current += msg.serverContent.inputTranscription.text;
            }
            if (msg.serverContent?.outputTranscription?.text) {
               currentOutputTranscription.current += msg.serverContent.outputTranscription.text;
            }
            if (msg.serverContent?.turnComplete) {
                setIsSpeaking(false);
                const userText = currentInputTranscription.current;
                const aiText = currentOutputTranscription.current;
                if (userText || aiText) {
                    setMessages(prev => {
                        const updates = [...prev];
                        if (userText.trim()) updates.push({ id: 'live-user-' + Date.now(), role: 'user', text: userText.trim() });
                        if (aiText.trim()) updates.push({ id: 'live-ai-' + Date.now(), role: 'model', text: aiText.trim() });
                        return updates;
                    });
                }
                currentInputTranscription.current = "";
                currentOutputTranscription.current = "";
            }
            const base64Audio = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && outputAudioContextRef.current) {
               setIsSpeaking(true);
               const ctx = outputAudioContextRef.current;
               nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
               try {
                 const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
                 const source = ctx.createBufferSource();
                 source.buffer = audioBuffer;
                 source.connect(ctx.destination);
                 source.addEventListener('ended', () => {
                   audioSourcesRef.current.delete(source);
                   if (audioSourcesRef.current.size === 0) setIsSpeaking(false);
                 });
                 source.start(nextStartTimeRef.current);
                 nextStartTimeRef.current += audioBuffer.duration;
                 audioSourcesRef.current.add(source);
               } catch (e) { console.error("Audio decode error", e); }
            }
            if (msg.serverContent?.interrupted) {
               audioSourcesRef.current.forEach(s => s.stop());
               audioSourcesRef.current.clear();
               nextStartTimeRef.current = 0;
               setIsSpeaking(false);
            }
          },
          onclose: () => { setIsLiveActive(false); },
          onerror: (err) => {
            console.error("Live session error", err);
            setIsLiveActive(false);
            alert("Kết nối Voice Chat bị gián đoạn.");
          }
        }
      });
      liveSessionRef.current = sessionPromise; 
    } catch (error) {
      console.error("Failed to start live session", error);
      setIsLiveActive(false);
      alert("Không thể khởi động Voice Chat. Vui lòng kiểm tra quyền Micro.");
    }
  };

  const stopLiveSession = () => {
    if (liveSessionRef.current) {
       liveSessionRef.current.then((session: any) => { session.close(); });
       liveSessionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close();
      inputAudioContextRef.current = null;
    }
    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close();
      outputAudioContextRef.current = null;
    }
    setIsLiveActive(false);
    setIsSpeaking(false);
    setIsUserSpeaking(false);
  };

  const getMarkdownHtml = (markdown: string) => {
    if (!markdown) return { __html: '' };
    const mathBlocks: string[] = [];
    let protectedText = markdown.replace(/\$\$([\s\S]*?)\$\$/g, (match) => {
      mathBlocks.push(match);
      return `___MATH_BLOCK_${mathBlocks.length - 1}___`;
    });
    protectedText = protectedText.replace(/(?:\$|\\\()([^\n]+?)(?:\$|\\\))/g, (match) => {
        mathBlocks.push(match);
        return `___MATH_INLINE_${mathBlocks.length - 1}___`;
    });
    let html = "";
    if (typeof marked !== 'undefined') {
      html = marked.parse(protectedText);
    } else {
      html = protectedText;
    }
    html = html.replace(/___MATH_BLOCK_(\d+)___/g, (match, id) => {
        return mathBlocks[parseInt(id)];
    });
    html = html.replace(/___MATH_INLINE_(\d+)___/g, (match, id) => {
        return mathBlocks[parseInt(id)];
    });
    return { __html: html };
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] bg-white dark:bg-slate-800 rounded-3xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden animate-fade-in relative">
      
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 p-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors group"
          >
            <svg className="w-6 h-6 text-slate-500 dark:text-slate-400 group-hover:text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h2 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
              Chat AI Trợ Lý
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            </h2>
          </div>
        </div>

        <div className="flex items-center">
          <button
            onClick={() => setAutoTTS(!autoTTS)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all mr-3 border ${
               autoTTS 
               ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' 
               : 'bg-slate-50 dark:bg-slate-700 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-600'
            }`}
            disabled={isLiveActive}
          >
             {autoTTS ? (
               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
               </svg>
             ) : (
               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
               </svg>
             )}
             <span className="hidden sm:inline">Đọc: {autoTTS ? 'BẬT' : 'TẮT'}</span>
          </button>

          <button
            onClick={isLiveActive ? stopLiveSession : startLiveSession}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all shadow-sm ${
              isLiveActive 
              ? 'bg-red-50 text-red-600 border border-red-200 animate-pulse' 
              : 'bg-blue-600 hover:bg-blue-700 text-white border border-blue-600'
            }`}
          >
            {isLiveActive ? (
              <>
                <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                <span className="hidden sm:inline">Dừng Voice</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
                <span className="hidden sm:inline">Voice Chat</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50 dark:bg-slate-900/50 custom-scrollbar pb-32">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[90%] md:max-w-[80%] gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border shadow-sm ${
                msg.role === 'user' 
                ? 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300' 
                : 'bg-gradient-to-br from-blue-500 to-indigo-600 border-transparent text-white'
              }`}>
                 {msg.role === 'user' ? (
                   <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                   </svg>
                 ) : (
                   <span className="font-bold text-xs">AI</span>
                 )}
              </div>

              <div className={`relative group p-5 rounded-2xl shadow-sm ${
                msg.role === 'user'
                ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-600 rounded-tr-none'
                : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white border border-blue-100 dark:border-slate-700 rounded-tl-none ring-1 ring-slate-100 dark:ring-slate-700'
              }`}>
                {msg.role === 'model' ? (
                  <>
                    <div 
                        className="prose prose-sm prose-slate dark:prose-invert max-w-none"
                        dangerouslySetInnerHTML={getMarkdownHtml(msg.text)}
                    />
                    <div className={`absolute -bottom-8 left-0 transition-opacity pt-1 ${isTTSActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                        <button 
                            onClick={() => isTTSActive ? stopTTS() : speakText(msg.text)}
                            className={`flex items-center gap-1 text-[10px] px-2 py-1 rounded-full font-bold transition-colors border ${
                                isTTSActive 
                                ? 'bg-red-100 text-red-700 border-red-200' 
                                : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 border-transparent'
                            }`}
                        >
                            {isTTSActive ? 'Dừng đọc' : 'Đọc'}
                        </button>
                    </div>
                  </>
                ) : (
                  <p className="whitespace-pre-wrap text-sm leading-relaxed font-medium">{msg.text}</p>
                )}
                {msg.isThinking && (
                   <div className="flex gap-1 mt-2">
                     <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></div>
                     <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce delay-100"></div>
                     <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce delay-200"></div>
                   </div>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {isLiveActive && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-10 w-[90%] max-w-md">
            <div className="bg-slate-900/90 backdrop-blur-md text-white p-5 rounded-3xl shadow-2xl border border-slate-700/50 animate-fade-in-up flex flex-col items-center gap-3">
                <div className="flex items-center gap-3 w-full justify-center">
                    <div className={`w-3 h-3 rounded-full transition-colors duration-300 ${isSpeaking ? 'bg-green-400 shadow-glow-green' : (isUserSpeaking ? 'bg-blue-400 shadow-glow-blue' : 'bg-slate-500')}`}></div>
                    <span className="font-bold text-sm tracking-wide">
                        {isSpeaking ? "AI đang trả lời..." : (isUserSpeaking ? "Đang lắng nghe..." : "Sẵn sàng")}
                    </span>
                </div>
                <div className="flex items-center justify-center gap-1 h-10 w-full">
                    {[...Array(8)].map((_, i) => (
                        <div 
                            key={i} 
                            className={`w-1.5 rounded-full transition-all duration-100 ${isSpeaking ? 'bg-green-500' : (isUserSpeaking ? 'bg-blue-500' : 'bg-slate-600')}`} 
                            style={{
                                height: (isSpeaking || isUserSpeaking) ? `${Math.max(20, Math.random() * 100)}%` : '6px',
                                opacity: (isSpeaking || isUserSpeaking) ? 1 : 0.5
                            }}
                        ></div>
                    ))}
                </div>
            </div>
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 shrink-0">
        <div className="relative flex items-end gap-2 max-w-4xl mx-auto">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            disabled={isLiveActive}
            placeholder={isLiveActive ? "Đang sử dụng Micro..." : "Nhập câu hỏi của bạn..."}
            className="w-full bg-slate-50 dark:bg-slate-700 border-none text-slate-800 dark:text-white rounded-2xl px-5 py-4 focus:ring-2 focus:ring-blue-500/50 resize-none max-h-32 min-h-[56px] shadow-inner placeholder-slate-400"
            rows={1}
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputText.trim() || isLoading || isLiveActive}
            className="bg-blue-600 text-white w-14 h-14 rounded-2xl hover:bg-blue-700 disabled:bg-slate-200 dark:disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-500/30 flex items-center justify-center shrink-0"
          >
            <svg className="w-6 h-6 transform rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>

        {!isLiveActive && (
        <div className="max-w-4xl mx-auto mt-3 flex flex-wrap gap-2 justify-center">
          {[
            "Soạn giáo án",
            "Tạo đề kiểm tra",
            "Viết lời phê",
            "Gợi ý trò chơi"
          ].map((chip, index) => (
            <button
              key={index}
              onClick={() => setInputText(chip)}
              className="px-4 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700/50 rounded-full hover:bg-blue-50 dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>
        )}
      </div>
    </div>
  );
};