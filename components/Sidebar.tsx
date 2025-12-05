import React, { useContext } from 'react';
import { UserContext } from '../App';
import { ActivePanel } from '../types';

interface SidebarProps {
  setActivePanel: (panel: ActivePanel) => void;
  activePanel: ActivePanel;
}

export const Sidebar: React.FC<SidebarProps> = ({ setActivePanel, activePanel }) => {
  const userContext = useContext(UserContext);

  if (!userContext) {
    throw new Error("Sidebar must be used within a UserContext.Provider");
  }

  const { user } = userContext;

  const navItems = [
    { name: ActivePanel.Project, icon: '📊' },
    { name: ActivePanel.StationBranding, icon: '📺' }, // Added Station Branding
    { name: ActivePanel.Anchors, icon: '🧑‍🎤' },
    { name: ActivePanel.Segments, icon: '📰' },
    { name: ActivePanel.LiveChat, icon: '🎙️' },
    { name: ActivePanel.ImageGen, icon: '🖼️' },
    { name: ActivePanel.VideoGen, icon: '🎬' },
    { name: ActivePanel.ImageEdit, icon: '🖊️' },
    { name: ActivePanel.ImageAnalyze, icon: '🔍' },
    { name: ActivePanel.AudioTranscribe, icon: '📝' },
    { name: ActivePanel.MapsSearch, icon: '🗺️' },
    { name: ActivePanel.HelpGuide, icon: '📚' },
  ];

  return (
    <aside className="w-20 bg-gray-800 h-full p-2 flex flex-col justify-start items-center shadow-inner overflow-y-auto">
      {navItems.map((item) => (
        <button
          key={item.name}
          onClick={() => setActivePanel(item.name)}
          className={`relative w-full py-3 my-1 flex flex-col items-center justify-center text-xs font-semibold rounded-lg transition-all duration-200
            ${activePanel === item.name
              ? 'bg-blue-700 text-white shadow-md'
              : 'bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white'
            }`}
        >
          <span className="text-xl mb-1">{item.icon}</span>
          <span className="hidden md:block text-center">{item.name}</span>
          {activePanel === item.name && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-3/4 rounded-r-lg bg-blue-400"></div>
          )}
        </button>
      ))}
      {user?.isAdmin && (
        <button
          onClick={() => setActivePanel(ActivePanel.Admin)}
          className={`relative w-full py-3 my-1 flex flex-col items-center justify-center text-xs font-semibold rounded-lg transition-all duration-200 mt-auto
            ${activePanel === ActivePanel.Admin
              ? 'bg-purple-700 text-white shadow-md'
              : 'bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white'
            }`}
        >
          <span className="text-xl mb-1">👑</span>
          <span className="hidden md:block text-center">Admin</span>
          {activePanel === ActivePanel.Admin && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-3/4 rounded-r-lg bg-purple-400"></div>
          )}
        </button>
      )}
    </aside>
  );
};