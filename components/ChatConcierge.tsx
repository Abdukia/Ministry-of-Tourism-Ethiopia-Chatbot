import React, { useState, useRef, useEffect } from 'react';
import { createChatSession } from '../services/geminiService';
import { Language, Message, Sender } from '../types';
import { Send, User, Bot, Globe } from 'lucide-react';

const ChatConcierge: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      text: "Selam! Welcome to Ethiopia. I am your personal guide. How can I assist you with your travel plans today?",
      sender: Sender.BOT,
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState<Language>(Language.ENGLISH);
  const chatRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize chat session on mount or language change
  useEffect(() => {
    chatRef.current = createChatSession(language);
  }, [language]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: input,
      sender: Sender.USER,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const result = await chatRef.current.sendMessage({ message: userMsg.text });
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: result.text || "I apologize, I couldn't generate a response.",
        sender: Sender.BOT,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: "I'm having trouble connecting to the Ministry servers. Please try again.",
        sender: Sender.BOT,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-stone-50">
      {/* Header */}
      <div className="bg-white border-b border-stone-200 p-4 flex justify-between items-center shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-stone-800">Tourism Concierge</h2>
          <p className="text-xs text-stone-500">Powered by Gemini 3.0 Pro</p>
        </div>
        <div className="flex items-center space-x-2">
          <Globe className="w-4 h-4 text-stone-500" />
          <select 
            value={language} 
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="bg-transparent text-sm font-medium text-stone-700 outline-none cursor-pointer"
          >
            {Object.values(Language).map((lang) => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.sender === Sender.USER ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[85%] md:max-w-[70%] ${msg.sender === Sender.USER ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mx-2 ${msg.sender === Sender.USER ? 'bg-green-700 text-white' : 'bg-yellow-500 text-white'}`}>
                {msg.sender === Sender.USER ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
                msg.sender === Sender.USER 
                  ? 'bg-green-700 text-white rounded-tr-none' 
                  : 'bg-white text-stone-800 rounded-tl-none border border-stone-100'
              }`}>
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex flex-row">
               <div className="flex-shrink-0 w-8 h-8 rounded-full bg-yellow-500 text-white flex items-center justify-center mx-2">
                 <Bot size={16} />
               </div>
               <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-stone-100 shadow-sm">
                 <div className="flex space-x-2">
                   <div className="w-2 h-2 bg-stone-300 rounded-full animate-bounce"></div>
                   <div className="w-2 h-2 bg-stone-300 rounded-full animate-bounce delay-75"></div>
                   <div className="w-2 h-2 bg-stone-300 rounded-full animate-bounce delay-150"></div>
                 </div>
               </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-stone-200 mb-16 md:mb-0">
        <div className="flex items-center bg-stone-100 rounded-full px-4 py-2 border border-stone-200 focus-within:border-green-600 transition-colors">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={`Ask about visiting Ethiopia in ${language}...`}
            className="flex-1 bg-transparent outline-none text-stone-800 placeholder-stone-400"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="ml-2 p-2 bg-green-700 text-white rounded-full hover:bg-green-800 disabled:opacity-50 transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatConcierge;