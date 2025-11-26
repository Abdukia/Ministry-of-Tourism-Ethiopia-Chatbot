import React, { useState, useRef, useEffect } from 'react';
import { searchTourismInfo } from '../services/geminiService';
import { Search, MapPin, Navigation, ExternalLink, Loader2 } from 'lucide-react';
import { Message, Sender } from '../types';

const ExploreGrounding: React.FC = () => {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'WEB' | 'MAPS'>('WEB');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);

  useEffect(() => {
    // Get location for Maps Grounding
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.warn("Geolocation denied or failed", error);
        }
      );
    }
  }, []);

  const handleSearch = async () => {
    if (!query.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: query,
      sender: Sender.USER,
      timestamp: new Date()
    };
    setMessages(prev => [userMsg, ...prev]); // Newest first for this view
    setLoading(true);
    setQuery('');

    try {
      const response = await searchTourismInfo(
        userMsg.text, 
        mode === 'MAPS', 
        location?.lat, 
        location?.lng
      );

      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: response.text || "No results found.",
        sender: Sender.BOT,
        timestamp: new Date(),
        groundingLinks: [],
        mapLocation: []
      };

      // Extract metadata
      if (groundingChunks) {
        groundingChunks.forEach((chunk: any) => {
          if (chunk.web) {
            botMsg.groundingLinks?.push({
              title: chunk.web.title || 'Source',
              uri: chunk.web.uri
            });
          }
          if (chunk.maps) {
             // Often embedded in the text but sometimes structured. 
             // We can push raw links or try to extract logic.
             // Usually Maps grounding returns data directly or embedded.
             // We will assume standard structure if present.
          }
        });
      }

      setMessages(prev => [botMsg, ...prev]);

    } catch (err) {
      const errM: Message = {
        id: Date.now().toString(),
        text: "Could not fetch live data. Please check connection.",
        sender: Sender.BOT,
        timestamp: new Date()
      };
      setMessages(prev => [errM, ...prev]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-stone-50 p-6 overflow-hidden">
      <div className="max-w-3xl mx-auto w-full flex flex-col h-full">
        
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-stone-900 mb-2">Live Explorer</h1>
          <p className="text-stone-600">Real-time data powered by Google Search & Maps</p>
        </div>

        {/* Search Bar */}
        <div className="bg-white p-2 rounded-2xl shadow-lg border border-stone-200 flex items-center mb-8">
          <div className="flex bg-stone-100 rounded-xl p-1 mr-2">
            <button 
              onClick={() => setMode('WEB')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === 'WEB' ? 'bg-white shadow text-blue-600' : 'text-stone-500 hover:text-stone-800'}`}
            >
              <div className="flex items-center gap-2">
                <Search size={16} /> Web
              </div>
            </button>
            <button 
              onClick={() => setMode('MAPS')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${mode === 'MAPS' ? 'bg-white shadow text-green-600' : 'text-stone-500 hover:text-stone-800'}`}
            >
              <div className="flex items-center gap-2">
                <MapPin size={16} /> Maps
              </div>
            </button>
          </div>
          <input 
            className="flex-1 outline-none text-stone-800 px-2"
            placeholder={mode === 'WEB' ? "Search latest news, events..." : "Find hotels, restaurants nearby..."}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button 
            onClick={handleSearch}
            disabled={loading || !query}
            className="bg-stone-900 text-white p-3 rounded-xl hover:bg-stone-800 disabled:opacity-50 transition-colors"
          >
            {loading ? <Loader2 className="animate-spin" size={20}/> : <Navigation size={20} />}
          </button>
        </div>

        {/* Results Stream */}
        <div className="flex-1 overflow-y-auto space-y-6 pb-20 scrollbar-hide">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col animate-fadeIn`}>
              {msg.sender === Sender.USER && (
                <div className="self-end bg-stone-200 text-stone-800 px-4 py-2 rounded-2xl rounded-tr-none mb-2 text-sm font-medium">
                  {msg.text}
                </div>
              )}
              {msg.sender === Sender.BOT && (
                <div className="bg-white border border-stone-200 p-6 rounded-2xl shadow-sm">
                  <div className="prose prose-stone text-sm max-w-none mb-4">
                     {/* Simple rendering of text with newlines */}
                     {msg.text.split('\n').map((line, i) => <p key={i} className="mb-2">{line}</p>)}
                  </div>
                  
                  {/* Citations / Links */}
                  {msg.groundingLinks && msg.groundingLinks.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-stone-100">
                      <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">Sources</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {msg.groundingLinks.map((link, idx) => (
                          <a 
                            key={idx} 
                            href={link.uri} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex items-center p-2 bg-stone-50 rounded-lg hover:bg-stone-100 transition-colors border border-stone-100"
                          >
                            <ExternalLink size={12} className="text-stone-400 mr-2" />
                            <span className="text-xs text-blue-600 truncate">{link.title}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default ExploreGrounding;