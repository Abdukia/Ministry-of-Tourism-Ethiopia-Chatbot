import React from 'react';
import { AppMode } from '../types';
import { MessageSquare, Mic, ArrowRight, ShieldCheck, MapPin } from 'lucide-react';

interface DashboardProps {
  setMode: (mode: AppMode) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ setMode }) => {
  return (
    <div className="h-full overflow-y-auto bg-stone-50 p-6 md:p-12">
      <div className="max-w-4xl mx-auto flex flex-col h-full">
        
        <div className="flex-1">
          {/* Hero */}
          <div className="mb-12 text-center md:text-left">
            <div className="inline-block px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-bold uppercase tracking-wide mb-4">
              Official Ministry of Tourism
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-stone-900 mb-6 leading-tight">
              Welcome to the <br/> <span className="text-green-700">Land of Origins</span>
            </h1>
            <p className="text-lg text-stone-600 max-w-2xl leading-relaxed">
              Your official digital companion for visiting Ethiopia. Get verified visa information, safety updates, and personalized travel itineraries instantly.
            </p>
          </div>

          {/* Main Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            
            <div 
              onClick={() => setMode(AppMode.CHAT)}
              className="group bg-white p-8 rounded-3xl shadow-sm border border-stone-100 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all"
            >
              <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center text-green-700 mb-6 group-hover:scale-110 transition-transform">
                <MessageSquare size={28} />
              </div>
              <h3 className="text-2xl font-bold text-stone-900 mb-3">Concierge Chat</h3>
              <p className="text-stone-500 mb-6 leading-relaxed">
                Chat with <strong>Lucy</strong>, our AI guide. Ask about visas, entry requirements, and trip planning in 5 languages.
              </p>
              <div className="flex items-center text-green-700 font-bold text-sm uppercase tracking-wide">
                Start Chatting <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            <div 
              onClick={() => setMode(AppMode.VOICE)}
              className="group bg-gradient-to-br from-stone-900 to-stone-800 p-8 rounded-3xl shadow-lg cursor-pointer hover:shadow-2xl hover:-translate-y-1 transition-all text-white relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-full pointer-events-none"></div>
              
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform">
                <Mic size={28} />
              </div>
              <h3 className="text-2xl font-bold mb-3">Live Voice Guide</h3>
              <p className="text-stone-400 mb-6 leading-relaxed">
                Have a real-time spoken conversation. Perfect for learning Amharic phrases or hearing local stories.
              </p>
              <div className="flex items-center text-white font-bold text-sm uppercase tracking-wide">
                Speak Now <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

          </div>

          {/* Info Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-stone-200 pt-8">
              <div className="flex items-start gap-3">
                  <div className="bg-stone-100 p-2 rounded-lg text-stone-600">
                      <ShieldCheck size={20} />
                  </div>
                  <div>
                      <h4 className="font-bold text-stone-800 text-sm">Verified Info</h4>
                      <p className="text-stone-500 text-xs">Official government data</p>
                  </div>
              </div>
              <div className="flex items-start gap-3">
                  <div className="bg-stone-100 p-2 rounded-lg text-stone-600">
                      <MapPin size={20} />
                  </div>
                  <div>
                      <h4 className="font-bold text-stone-800 text-sm">Regional Guides</h4>
                      <p className="text-stone-500 text-xs">Covers all major regions</p>
                  </div>
              </div>
              <div className="flex items-start gap-3">
                  <div className="bg-stone-100 p-2 rounded-lg text-stone-600">
                      <MessageSquare size={20} />
                  </div>
                  <div>
                      <h4 className="font-bold text-stone-800 text-sm">Multilingual</h4>
                      <p className="text-stone-500 text-xs">Amharic, Oromo, French +</p>
                  </div>
              </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 border-t border-stone-200 pt-6 text-center text-stone-400 text-xs pb-6">
          <p>&copy; {new Date().getFullYear()} Ministry of Tourism Ethiopia. All Rights Reserved.</p>
          <p className="mt-1 font-medium text-green-700/60">Developed by Abdukia</p>
        </footer>

      </div>
    </div>
  );
};

export default Dashboard;