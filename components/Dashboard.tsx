import React from 'react';
import { AppMode } from '../types';
import { MessageSquare, Map, Mic, Image, ArrowRight } from 'lucide-react';

interface DashboardProps {
  setMode: (mode: AppMode) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ setMode }) => {
  return (
    <div className="h-full overflow-y-auto bg-stone-50 p-6 md:p-12">
      <div className="max-w-5xl mx-auto">
        
        {/* Hero */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-stone-900 mb-4">
            Welcome to <span className="text-green-700">Ethiopia</span>
          </h1>
          <p className="text-lg text-stone-600 max-w-2xl">
            Explore the Land of Origins with the official AI companion of the Ministry of Tourism. 
            Plan your journey, translate conversations, and capture the magic.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div 
            onClick={() => setMode(AppMode.CHAT)}
            className="group bg-white p-8 rounded-3xl shadow-sm border border-stone-100 cursor-pointer hover:shadow-md transition-all"
          >
            <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-green-700 mb-6 group-hover:scale-110 transition-transform">
              <MessageSquare size={24} />
            </div>
            <h3 className="text-xl font-bold text-stone-900 mb-2">Concierge Chat</h3>
            <p className="text-stone-500 mb-4">Get 24/7 answers about visas, safety, and itineraries in Amharic, Oromo, French, Chinese, and English.</p>
            <div className="flex items-center text-green-700 font-medium text-sm">
              Start chatting <ArrowRight size={16} className="ml-2" />
            </div>
          </div>

          <div 
            onClick={() => setMode(AppMode.EXPLORE)}
            className="group bg-white p-8 rounded-3xl shadow-sm border border-stone-100 cursor-pointer hover:shadow-md transition-all"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-700 mb-6 group-hover:scale-110 transition-transform">
              <Map size={24} />
            </div>
            <h3 className="text-xl font-bold text-stone-900 mb-2">Live Explorer</h3>
            <p className="text-stone-500 mb-4">Find real-time information on local restaurants, hotels, and events using Google Maps data.</p>
            <div className="flex items-center text-blue-700 font-medium text-sm">
              Find places <ArrowRight size={16} className="ml-2" />
            </div>
          </div>

          <div 
            onClick={() => setMode(AppMode.VOICE)}
            className="group bg-gradient-to-br from-stone-900 to-stone-800 p-8 rounded-3xl shadow-lg cursor-pointer hover:shadow-xl transition-all text-white"
          >
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform">
              <Mic size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Voice Guide</h3>
            <p className="text-stone-400 mb-4">Have a natural, real-time conversation with our AI guide about history and culture.</p>
            <div className="flex items-center text-white font-medium text-sm">
              Speak now <ArrowRight size={16} className="ml-2" />
            </div>
          </div>

          <div 
            onClick={() => setMode(AppMode.PHOTO)}
            className="group bg-white p-8 rounded-3xl shadow-sm border border-stone-100 cursor-pointer hover:shadow-md transition-all"
          >
            <div className="w-12 h-12 bg-yellow-100 rounded-2xl flex items-center justify-center text-yellow-700 mb-6 group-hover:scale-110 transition-transform">
              <Image size={24} />
            </div>
            <h3 className="text-xl font-bold text-stone-900 mb-2">Photo Studio</h3>
            <p className="text-stone-500 mb-4">Edit your travel photos with magic. "Make it sunny" or "Add a retro filter" instantly.</p>
            <div className="flex items-center text-yellow-700 font-medium text-sm">
              Edit photos <ArrowRight size={16} className="ml-2" />
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Dashboard;