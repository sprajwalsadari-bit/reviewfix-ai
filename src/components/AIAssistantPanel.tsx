import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  MessageSquare,
  History,
  Trash2,
  ChevronLeft,
  Loader2,
  BrainCircuit,
  MessageCircle
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage, AIAssistantContext } from '../types';
import { chatWithAssistant } from '../lib/gemini';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

interface AIAssistantPanelProps {
  isOpen: boolean;
  onClose: () => void;
  context: AIAssistantContext;
  aiModel: string;
}

export default function AIAssistantPanel({ isOpen, onClose, context, aiModel }: AIAssistantPanelProps) {
  const { language } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('reviewfix_chat_history');
    return saved ? JSON.parse(saved) : [
      {
        role: 'assistant',
        content: "Hi, I'm ReviewFix AI Assistant. Ask me anything about the review analysis results.",
        timestamp: new Date()
      }
    ];
  });
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [muted, setMuted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Speech Recognition
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    localStorage.setItem('reviewfix_chat_history', JSON.stringify(messages));
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (text: string = input) => {
    if (!text.trim()) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await chatWithAssistant(text, messages, context, aiModel, language);
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMessage]);
      
      if (!muted) {
        speak(response);
      }
    } catch (err) {
      console.error(err);
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: "Sorry, I encountered an issue while processing your request. Please try again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.1;
      utterance.pitch = 1.0;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = language === 'en' ? 'en-US' : (language === 'hi' ? 'hi-IN' : 'en-US');

        recognitionRef.current.onstart = () => setIsListening(true);
        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          handleSend(transcript);
        };
        recognitionRef.current.onend = () => setIsListening(false);
        recognitionRef.current.onerror = () => setIsListening(false);
        
        recognitionRef.current.start();
      } else {
        alert("Speech recognition is not supported in this browser.");
      }
    }
  };

  const suggestions = [
    "Explain top pain points",
    "Simulate fixing delivery",
    "Compare platforms",
    "Give action plan"
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay for mobile/small screens */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] lg:hidden"
          />

          {/* Assistant Panel */}
          <motion.div
            initial={{ x: -400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -400, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 h-screen w-full sm:w-[450px] bg-white/95 dark:bg-[#020617]/95 backdrop-blur-3xl border-r border-white/10 shadow-2xl z-[101] flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-black/5 dark:border-white/5 flex items-center justify-between bg-brand-accent/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-accent rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <BrainCircuit className="text-white w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-black tracking-tight">AI Co-Pilot</h2>
                  <div className="flex items-center gap-2">
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-[10px] uppercase tracking-widest font-black opacity-50">Systems Online</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => {
                    setMessages([{
                      role: 'assistant',
                      content: "Hi, I'm ReviewFix AI Assistant. Ask me anything about the review analysis results.",
                      timestamp: new Date()
                    }]);
                  }}
                  className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors text-brand-text-muted"
                  title="Clear Conversation"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
              {messages.map((msg, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "flex flex-col max-w-[85%]",
                    msg.role === 'user' ? "ml-auto items-end" : "items-start"
                  )}
                >
                  <div className={cn(
                    "px-4 py-3 rounded-2xl text-sm leading-relaxed mb-1",
                    msg.role === 'user' 
                      ? "bg-brand-accent text-white rounded-tr-none shadow-lg shadow-blue-500/10" 
                      : "bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-tl-none"
                  )}>
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <ReactMarkdown>
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                  <span className="text-[10px] opacity-40 font-mono px-2">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-1.5 items-center px-4 py-3 bg-black/5 dark:bg-white/5 rounded-2xl rounded-tl-none w-16">
                  <div className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-bounce" />
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Controls & Input */}
            <div className="p-6 border-t border-black/5 dark:border-white/5 space-y-4">
              {/* Suggestion Chips */}
              <div className="flex overflow-x-auto gap-2 scrollbar-hide py-1">
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(s)}
                    className="flex-shrink-0 px-4 py-2 border border-black/10 dark:border-white/10 rounded-full text-[11px] font-bold hover:bg-brand-accent hover:text-white hover:border-brand-accent transition-all"
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <textarea
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder="Type your question..."
                    className="w-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent/50 transition-all resize-none pr-12"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <button 
                      onClick={() => setMuted(!muted)}
                      className={cn(
                        "p-2 rounded-xl transition-all",
                        muted ? "text-rose-500 bg-rose-500/10" : "text-brand-text-muted hover:bg-black/5 dark:hover:bg-white/5"
                      )}
                    >
                      {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={toggleMic}
                    className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
                      isListening 
                        ? "bg-rose-500 text-white animate-pulse" 
                        : "bg-black/5 dark:bg-white/5 hover:bg-brand-accent/10 text-brand-text-muted hover:text-brand-accent font-bold"
                    )}
                  >
                    {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                  </button>
                  <button
                    onClick={() => handleSend()}
                    disabled={!input.trim() || isTyping}
                    className="w-12 h-12 bg-brand-accent text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <p className="text-[10px] text-center opacity-40 font-mono uppercase tracking-[0.2em]"> Powered by {aiModel.split('-')[0].toUpperCase()} Quantum Engine </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
