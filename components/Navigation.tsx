import React from 'react';
import { AppMode } from '../types';
import { Home, MessageSquare, Mic } from 'lucide-react';

interface NavigationProps {
  currentMode: AppMode;
  setMode: (mode: AppMode) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentMode, setMode }) => {
  const navItems = [
    { mode: AppMode.HOME, icon: Home, label: 'Home' },
    { mode: AppMode.CHAT, icon: MessageSquare, label: 'Concierge' },
    { mode: AppMode.VOICE, icon: Mic, label: 'Live Voice' },
  ];

  return (
    <nav className="fixed bottom-0 w-full bg-white border-t border-stone-200 md:relative md:w-24 md:h-full md:border-t-0 md:border-r md:flex md:flex-col md:items-center md:py-8 z-50">
      
      {/* Desktop Logo Placeholder */}
      <div className="hidden md:flex flex-col items-center mb-10">
        <div className="w-10 h-10 bg-green-700 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md">
          ET
        </div>
      </div>

      <div className="flex justify-around md:flex-col md:space-y-6 w-full h-full md:h-auto">
        {navItems.map((item) => {
          const isActive = currentMode === item.mode;
          return (
            <button
              key={item.mode}
              onClick={() => setMode(item.mode)}
              className={`p-3 md:p-4 flex flex-col items-center justify-center transition-all duration-200 w-full md:w-auto ${
                isActive 
                  ? 'text-green-800 bg-green-50 md:border-r-4 md:border-green-700' 
                  : 'text-stone-500 hover:text-green-600 hover:bg-stone-50'
              }`}
            >
              <div className={`p-2 rounded-xl ${isActive ? 'bg-white shadow-sm' : ''}`}>
                <item.icon className={`w-6 h-6 ${isActive ? 'fill-green-700 text-green-700' : ''}`} />
              </div>
              <span className={`text-[10px] mt-1 uppercase font-semibold tracking-wide ${isActive ? 'text-green-800' : 'text-stone-400'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default Navigation;