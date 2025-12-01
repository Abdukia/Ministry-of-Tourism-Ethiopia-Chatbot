import React, { useState, useRef, useEffect } from 'react';
import { createChatSession } from '../services/geminiService';
import { Language, Message, Sender, LeadInfo } from '../types';
import { Send, User, Bot, Globe, ChevronRight, Phone, Mail, X } from 'lucide-react';

const SUGGESTED_TOPICS = [
  "Plan Custom Itinerary",
  "Visa Requirements",
  "Is it safe to travel?",
  "Best places to visit",
  "Cultural Etiquette"
];

const ChatConcierge: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      text: "Selam! I am Lucy, your official guide from the Ministry of Tourism. How can I help you plan your journey to Ethiopia today?",
      sender: Sender.BOT,
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState<Language>(Language.ENGLISH);
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [leadInfo, setLeadInfo] = useState<LeadInfo>({ name: '', email: '', interest: '' });
  
  const chatRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    chatRef.current = createChatSession(language);
  }, [language]);

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: textToSend,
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

  const submitLead = () => {
    // In a real app, this would send data to a CRM
    setShowLeadModal(false);
    const thankYouMsg: Message = {
        id: Date.now().toString(),
        text: `Thank you, ${leadInfo.name}. We have received your request. An official tour operator will contact you at ${leadInfo.email} shortly regarding "${leadInfo.interest}".`,
        sender: Sender.BOT,
        timestamp: new Date(),
    };
    setMessages(prev => [...prev, thankYouMsg]);
    setLeadInfo({ name: '', email: '', interest: '' });
  };

  return (
    <div className="flex flex-col h-full bg-stone-50 relative">
      
      {/* Header */}
      <div className="bg-white border-b border-stone-200 px-6 py-4 flex justify-between items-center shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-green-700 to-green-600 rounded-full flex items-center justify-center text-white shadow-md">
            <Bot size={24} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-stone-800 leading-tight">Ministry of Tourism</h2>
            <p className="text-xs text-stone-500 font-medium">Official AI Concierge</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowLeadModal(true)}
            className="hidden md:flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-white text-xs font-bold px-4 py-2 rounded-full transition-colors"
          >
            <Phone size={14} /> Connect with Agent
          </button>
          
          <div className="flex items-center gap-1 bg-stone-100 px-3 py-1.5 rounded-full">
            <Globe className="w-3.5 h-3.5 text-stone-500" />
            <select 
              value={language} 
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-transparent text-xs font-semibold text-stone-600 outline-none cursor-pointer uppercase"
            >
              {Object.values(Language).map((lang) => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.sender === Sender.USER ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[90%] md:max-w-[75%] ${msg.sender === Sender.USER ? 'flex-row-reverse' : 'flex-row'}`}>
              
              {msg.sender === Sender.BOT && (
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-700 text-white flex items-center justify-center mr-3 mt-1 shadow-sm">
                  <Bot size={16} />
                </div>
              )}

              <div className={`px-5 py-3.5 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap ${
                msg.sender === Sender.USER 
                  ? 'bg-stone-800 text-white rounded-tr-none' 
                  : 'bg-white text-stone-800 rounded-tl-none border border-stone-100'
              }`}>
                {msg.text}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
             <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-700 text-white flex items-center justify-center mr-3 mt-1">
               <Bot size={16} />
             </div>
             <div className="bg-white px-5 py-4 rounded-2xl rounded-tl-none border border-stone-100 shadow-sm">
               <div className="flex space-x-1.5">
                 <div className="w-1.5 h-1.5 bg-green-600 rounded-full animate-bounce"></div>
                 <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-bounce delay-75"></div>
                 <div className="w-1.5 h-1.5 bg-red-600 rounded-full animate-bounce delay-150"></div>
               </div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Topics (Pills) */}
      <div className="px-4 py-2 bg-stone-50 overflow-x-auto whitespace-nowrap scrollbar-hide">
        <div className="flex space-x-2 pb-2">
          {SUGGESTED_TOPICS.map((topic) => (
             <button
              key={topic}
              onClick={() => handleSend(topic)}
              className="px-3 py-1.5 bg-white border border-stone-200 rounded-full text-xs font-medium text-stone-600 hover:text-green-700 hover:border-green-300 transition-colors shadow-sm"
             >
               {topic}
             </button>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-stone-200 mb-16 md:mb-0">
        <div className="max-w-4xl mx-auto flex items-center gap-2">
          <button 
            onClick={() => setShowLeadModal(true)}
            className="md:hidden p-3 text-stone-400 hover:text-green-600 hover:bg-green-50 rounded-full transition-colors"
          >
            <Phone size={20} />
          </button>
          
          <div className="flex-1 flex items-center bg-stone-100 rounded-2xl px-4 py-3 border border-stone-200 focus-within:border-green-600 focus-within:bg-white transition-all shadow-inner">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about visas, safety, or attractions..."
              className="flex-1 bg-transparent outline-none text-stone-800 placeholder-stone-400 text-sm"
            />
          </div>
          
          <button 
            onClick={() => handleSend()}
            disabled={!input.trim() || loading}
            className="p-3 bg-stone-900 text-white rounded-full hover:bg-stone-800 disabled:opacity-50 transition-transform hover:scale-105 shadow-md"
          >
            <Send size={20} />
          </button>
        </div>
      </div>

      {/* Lead Generation Modal */}
      {showLeadModal && (
        <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-fadeIn">
            <div className="bg-green-700 p-6 text-white relative">
              <button 
                onClick={() => setShowLeadModal(false)}
                className="absolute top-4 right-4 text-white/80 hover:text-white"
              >
                <X size={20} />
              </button>
              <h3 className="text-xl font-bold mb-1">Plan Your Trip</h3>
              <p className="text-green-100 text-sm">Leave your details and an authorized agent will assist you personally.</p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Full Name</label>
                <input 
                  type="text" 
                  value={leadInfo.name}
                  onChange={(e) => setLeadInfo({...leadInfo, name: e.target.value})}
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl outline-none focus:border-green-600 transition-colors"
                  placeholder="e.g. Abebe Bikila"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Email Address</label>
                <input 
                  type="email" 
                  value={leadInfo.email}
                  onChange={(e) => setLeadInfo({...leadInfo, email: e.target.value})}
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl outline-none focus:border-green-600 transition-colors"
                  placeholder="e.g. abebe@email.com"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-1">Interest</label>
                <select
                  value={leadInfo.interest}
                  onChange={(e) => setLeadInfo({...leadInfo, interest: e.target.value})}
                  className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl outline-none focus:border-green-600 transition-colors text-stone-600"
                >
                  <option value="">Select an interest...</option>
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Historical Tour">Historical Tour</option>
                  <option value="Wildlife Safari">Wildlife Safari</option>
                  <option value="Business Travel">Business Travel</option>
                </select>
              </div>
              <button 
                onClick={submitLead}
                disabled={!leadInfo.name || !leadInfo.email}
                className="w-full bg-stone-900 text-white py-3 rounded-xl font-bold hover:bg-stone-800 disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
              >
                <Mail size={16} /> Submit Request
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ChatConcierge;