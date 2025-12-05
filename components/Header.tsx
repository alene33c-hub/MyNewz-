import React, { useContext } from 'react';
import { UserContext } from '../App';

interface HeaderProps {
  onLogout: () => void;
  adminBroadcast: string;
}

export const Header: React.FC<HeaderProps> = ({ onLogout, adminBroadcast }) => {
  const userContext = useContext(UserContext);

  if (!userContext) {
    throw new Error("Header must be used within a UserContext.Provider");
  }

  const { user } = userContext;

  return (
    <header className="sticky top-0 z-10 w-full bg-gray-800 p-4 shadow-lg flex flex-col sm:flex-row items-center justify-between">
      <div className="flex items-center mb-2 sm:mb-0">
        <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600 mr-4">
          My Newz
        </h1>
        {user && (
          <span className="text-gray-300 text-sm italic">
            Welcome, {user.username}!
          </span>
        )}
      </div>

      {adminBroadcast && (
        <div className="w-full sm:w-auto overflow-hidden bg-gradient-to-r from-yellow-500 to-orange-500 text-gray-900 font-bold py-1 px-4 rounded-full mb-2 sm:mb-0">
          <div className="whitespace-nowrap animate-marquee">
            {adminBroadcast}
          </div>
        </div>
      )}

      <button
        onClick={onLogout}
        className="ml-auto bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-transform transform hover:scale-105"
      >
        Logout
      </button>
    </header>
  );
};
