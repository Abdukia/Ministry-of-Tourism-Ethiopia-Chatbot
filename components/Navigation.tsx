import React from 'react';
import { AppMode } from '../types';
import { Home, MessageSquare, Map, Mic, Image as ImageIcon, Settings } from 'lucide-react';

interface NavigationProps {
  currentMode: AppMode;
  setMode: (mode: AppMode) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentMode, setMode }) => {
  const navItems = [
    { mode: AppMode.HOME, icon: Home, label: 'Home' },
    { mode: AppMode.CHAT, icon: MessageSquare, label: 'Concierge' },
    { mode: AppMode.EXPLORE, icon: Map, label: 'Explore' },
    { mode: AppMode.VOICE, icon: Mic, label: 'Live Voice' },
    { mode: AppMode.PHOTO, icon: ImageIcon, label: 'Photo Studio' },
  ];

  return (
    <nav className="fixed bottom-0 w-full bg-white border-t border-stone-200 md:relative md:w-20 md:h-full md:border-t-0 md:border-r md:flex md:flex-col md:items-center md:py-8 z-50">
      <div className="flex justify-around md:flex-col md:space-y-8 w-full">
        {navItems.map((item) => {
          const isActive = currentMode === item.mode;
          return (
            <button
              key={item.mode}
              onClick={() => setMode(item.mode)}
              className={`p-4 flex flex-col items-center justify-center transition-colors duration-200 ${
                isActive ? 'text-green-700 bg-green-50 md:w-full md:border-r-4 md:border-green-700' : 'text-stone-500 hover:text-green-600'
              }`}
            >
              <item.icon className="w-6 h-6 mb-1" />
              <span className="text-[10px] uppercase font-medium tracking-wide">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default Navigation;