'use client';

import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Send, Mic, Activity, Volume2, Wifi, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
};

export default function Home() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize Socket connection
    const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:1979';
    const newSocket = io(SOCKET_URL, {
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
    
    newSocket.on('connect', () => {
      console.log('Connected to backend');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected');
      setIsConnected(false);
    });

    newSocket.on('response', (data: { text: string }) => {
      addMessage('assistant', data.text);
    });

    newSocket.on('audio', (data: { audio: string }) => {
      playAudio(data.audio);
    });

    setSocket(newSocket);

    // Cleanup
    return () => {
      newSocket.close();
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addMessage = (role: 'user' | 'assistant', content: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substring(7),
        role,
        content,
        timestamp: new Date(),
      },
    ]);
  };

  const sendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || !socket) return;

    // Add user message
    addMessage('user', input);

    // Send to backend
    socket.emit('message', { text: input });

    setInput('');
  };

  const playAudio = (base64Audio: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null; // Remove previous listener
    }

    const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
    audioRef.current = audio;
    
    setIsSpeaking(true);
    audio.play().catch(e => {
      console.error("Audio playback failed", e);
      setIsSpeaking(false);
    });
    
    audio.onended = () => {
      setIsSpeaking(false);
      audioRef.current = null; // Cleanup reference
    };
  };

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support speech recognition. Please try Chrome or Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript) {
        setInput(prev => {
          const newText = prev + (prev && !prev.endsWith(' ') ? ' ' : '') + finalTranscript;
          return newText;
        });
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      // If stopped naturally (silence) or manually, ensure state is updated
      // We rely on the user to manually stop for now to ensure they are done speaking,
      // but if the browser stops it (timeout), we update UI.
      // Note: We don't automatically restart to avoid infinite loops if permission denied.
      if (isRecording) { 
        // Checks if it wasn't a manual stop (logic can be complex, simplifying for now)
         setIsRecording(false);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <main className="flex min-h-screen flex-col bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-800/50 bg-slate-950/80 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute -inset-1 rounded-full bg-indigo-500/20 blur-sm animate-pulse"></div>
            <div className="relative h-10 w-10 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Activity size={20} />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
              Alic3X
            </h1>
            <p className="text-xs text-slate-500 font-medium tracking-wide">LIVE CONNECT</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
            isConnected 
              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
              : "bg-red-500/10 text-red-400 border-red-500/20"
          )}>
            {isConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
            {isConnected ? 'ONLINE' : 'OFFLINE'}
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-4 opacity-50">
            <Activity size={48} className="text-indigo-500/50 mb-4" />
            <p className="text-lg font-medium">Ready when you are.</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex w-full",
                msg.role === 'user' ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={cn(
                  "max-w-[80%] md:max-w-[60%] rounded-2xl px-5 py-3 shadow-md backdrop-blur-sm transition-all duration-300",
                  msg.role === 'user' 
                    ? "bg-indigo-600 text-white rounded-br-sm shadow-indigo-500/10" 
                    : "bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-sm shadow-slate-900/50"
                )}
              >
                <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                <span className="text-[10px] opacity-50 block mt-2 font-mono">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Footer / Input */}
      <div className="sticky bottom-0 bg-slate-950/80 backdrop-blur-xl border-t border-slate-800/50 p-4 md:p-6">
        <div className="max-w-4xl mx-auto w-full">
          {/* Audio Visualizer Placeholder */}
          {isSpeaking && (
             <div className="absolute -top-12 left-0 right-0 flex justify-center items-center gap-1 h-8 pointer-events-none">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="w-1 bg-indigo-400 rounded-full animate-pulse" style={{ height: `${Math.random() * 20 + 8}px`, animationDuration: `${Math.random() * 0.5 + 0.2}s` }}></div>
                ))}
            </div>
          )}

          <form onSubmit={sendMessage} className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={toggleRecording}
              aria-label={isRecording ? "Stop recording" : "Start recording"}
              className={cn(
                "p-3 rounded-full transition-all duration-300 flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-indigo-500/50",
                isRecording 
                  ? "bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/20" 
                  : "bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-indigo-400"
              )}
            >
              <Mic size={20} />
            </button>

            <div className="relative flex-1">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Message Alic3X..."
                className="w-full bg-slate-900/50 border border-slate-800 text-slate-100 rounded-full py-3.5 pl-5 pr-12 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/50 transition-all placeholder:text-slate-600"
              />
              <button
                type="submit"
                disabled={!input.trim() || !isConnected}
                aria-label="Send message"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-500/20"
              >
                <Send size={16} />
              </button>
            </div>
          </form>
          <div className="text-center mt-2">
             <p className="text-[10px] text-slate-600 font-medium uppercase tracking-widest">
                Powered by OpenAI & ElevenLabs
             </p>
          </div>
        </div>
      </div>
    </main>
  );
}
