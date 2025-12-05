import React, { useState, useCallback } from 'react';
import { SUPER_ADMIN_SECRET_REFERENCE } from '../constants';

interface AdminDashboardProps {
  setAdminBroadcast: (message: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ setAdminBroadcast }) => {
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [publishedMessage, setPublishedMessage] = useState('');
  const [error, setError] = useState('');

  const handlePublishBroadcast = useCallback(() => {
    if (!broadcastMessage.trim()) {
      setError('Broadcast message cannot be empty.');
      return;
    }
    setAdminBroadcast(broadcastMessage);
    setPublishedMessage(broadcastMessage);
    setBroadcastMessage('');
    setError('');
    alert('Broadcast message published successfully!');
  }, [broadcastMessage, setAdminBroadcast]);

  return (
    <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-purple-700 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-400 mb-6">
        Admin Dashboard
      </h2>

      {error && (
        <div className="bg-red-900 bg-opacity-30 border border-red-700 text-red-300 p-3 rounded-md mb-4 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-300 hover:text-red-100 font-bold ml-4">
            &times;
          </button>
        </div>
      )}

      {/* Broadcast Prompter */}
      <div className="mb-8 p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700">
        <h3 className="text-xl font-semibold text-gray-200 mb-3">Publish Global Broadcast</h3>
        <p className="text-sm text-gray-400 mb-4">
          This message will scroll across the top of all users' apps.
        </p>
        <textarea
          value={broadcastMessage}
          onChange={(e) => setBroadcastMessage(e.target.value)}
          placeholder="Enter broadcast message here..."
          rows={3}
          className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-purple-500 focus:border-purple-500 resize-y"
        ></textarea>
        <button
          onClick={handlePublishBroadcast}
          className="mt-4 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-5 rounded-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-75"
        >
          Publish Broadcast
        </button>
        {publishedMessage && (
          <p className="mt-4 text-green-400 text-sm">
            Current Broadcast: <span className="italic">"{publishedMessage}"</span>
          </p>
        )}
      </div>

      {/* Admin Features Placeholders */}
      <div className="flex-1 mt-8 p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700 overflow-y-auto">
        <h3 className="text-2xl font-semibold text-gray-200 mb-4">Admin Controls</h3>
        <ul className="space-y-4 text-gray-300">
          <li className="flex items-center">
            <span className="text-lg mr-3">📊</span>
            <span>User Engagement Analytics (DAU/MAU, Project Length) - <span className="italic text-gray-500">Backend Implementation</span></span>
          </li>
          <li className="flex items-center">
            <span className="text-lg mr-3">🚩</span>
            <span>User Flags/Reports Inbox & Content Moderation Queue - <span className="italic text-gray-500">Backend Implementation</span></span>
          </li>
          <li className="flex items-center">
            <span className="text-lg mr-3">🚫</span>
            <span>Manual Takedown & Content Blocking - <span className="italic text-gray-500">Backend Implementation</span></span>
          </li>
          <li className="flex items-center">
            <span className="text-lg mr-3">🔒</span>
            <span>Admin Account Management & MFA (via Secrets Manager: <code className="bg-gray-700 px-1 rounded text-yellow-300">{SUPER_ADMIN_SECRET_REFERENCE}</code>) - <span className="italic text-gray-500">Backend/DevOps</span></span>
          </li>
          <li className="flex items-center">
            <span className="text-lg mr-3">🚨</span>
            <span>Security Audits & Pen-Testing Schedules - <span className="italic text-gray-500">DevOps/Security</span></span>
          </li>
        </ul>
      </div>
    </div>
  );
};