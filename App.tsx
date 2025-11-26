import React, { useState } from 'react';
import Navigation from './components/Navigation';
import ChatConcierge from './components/ChatConcierge';
import LiveVoice from './components/LiveVoice';
import ImageEditor from './components/ImageEditor';
import ExploreGrounding from './components/ExploreGrounding';
import Dashboard from './components/Dashboard';
import { AppMode } from './types';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.HOME);

  const renderContent = () => {
    switch (mode) {
      case AppMode.HOME:
        return <Dashboard setMode={setMode} />;
      case AppMode.CHAT:
        return <ChatConcierge />;
      case AppMode.EXPLORE:
        return <ExploreGrounding />;
      case AppMode.VOICE:
        return <LiveVoice />;
      case AppMode.PHOTO:
        return <ImageEditor />;
      default:
        return <Dashboard setMode={setMode} />;
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-stone-50">
      <Navigation currentMode={mode} setMode={setMode} />
      <main className="flex-1 h-full overflow-hidden relative mb-16 md:mb-0">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;