import React, { useState, useCallback } from 'react';
import { SUPER_ADMIN_SECRET_REFERENCE } from '../constants';

interface AdminDashboardProps {
  setAdminBroadcast: (message: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ setAdminBroadcast }) => {
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [publishedMessage, setPublishedMessage] = useState('');
  const [error, setError] = useState('');
  const [contactMessages, setContactMessages] = useState([
    { id: 'msg1', sender: 'User123', subject: 'Feature Request: More voice options', message: 'It would be great to have more diverse voice options for anchors.', read: false },
    { id: 'msg2', sender: 'BetaTester', subject: 'Bug Report: Video export failed', message: 'My last video export got stuck at 90%. Please investigate.', read: false },
  ]);
  const [blockedUsers, setBlockedUsers] = useState(['SpammerBot', 'Hater123']);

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

  const handleMarkAsRead = useCallback((id: string) => {
    setContactMessages(prev => prev.map(msg => msg.id === id ? { ...msg, read: true } : msg));
  }, []);

  const handleBlockUser = useCallback((username: string) => {
    if (!blockedUsers.includes(username)) {
      setBlockedUsers(prev => [...prev, username]);
      alert(`User ${username} has been blocked.`);
    }
  }, [blockedUsers]);

  const handleUnblockUser = useCallback((username: string) => {
    setBlockedUsers(prev => prev.filter(user => user !== username));
    alert(`User ${username} has been unblocked.`);
  }, []);


  return (
    <div className="p-8 bg-gray-800 rounded-xl shadow-lg border border-purple-700 h-full flex flex-col">
      <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-400 mb-6">
        Super CEO Admin Dashboard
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 overflow-y-auto">
        {/* User Engagement Analytics */}
        <div className="p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700">
          <h3 className="text-xl font-semibold text-gray-200 mb-4">User Engagement Analytics</h3>
          <ul className="space-y-3 text-gray-300">
            <li className="flex justify-between items-center bg-gray-800 p-3 rounded-md">
              <span>📊 Daily Active Users (DAU):</span>
              <span className="font-bold text-green-400">1,250</span>
            </li>
            <li className="flex justify-between items-center bg-gray-800 p-3 rounded-md">
              <span>📈 Monthly Active Users (MAU):</span>
              <span className="font-bold text-green-400">25,800</span>
            </li>
            <li className="flex justify-between items-center bg-gray-800 p-3 rounded-md">
              <span>⏳ Avg. Project Length:</span>
              <span className="font-bold text-yellow-400">3:45 min</span>
            </li>
            <li className="flex justify-between items-center bg-gray-800 p-3 rounded-md">
              <span>⭐ Top Segment Category:</span>
              <span className="font-bold text-blue-400">Tech News</span>
            </li>
            <li className="flex justify-between items-center bg-gray-800 p-3 rounded-md">
              <span>🎤 Most Popular Anchor Voice:</span>
              <span className="font-bold text-purple-400">Zephyr</span>
            </li>
          </ul>
          <p className="mt-4 text-sm text-gray-500 italic">Data pulled from backend analytics service.</p>
        </div>

        {/* Contact Me Inbox */}
        <div className="p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700">
          <h3 className="text-xl font-semibold text-gray-200 mb-4">Contact Me Inbox</h3>
          {contactMessages.length === 0 ? (
            <p className="text-gray-400 italic">No new messages.</p>
          ) : (
            <div className="space-y-3">
              {contactMessages.map((msg) => (
                <div key={msg.id} className={`bg-gray-800 p-3 rounded-md border ${msg.read ? 'border-gray-600' : 'border-blue-500'}`}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-white">{msg.sender}</span>
                    <span className={`text-xs ${msg.read ? 'text-gray-400' : 'text-blue-400 font-semibold'}`}>
                      {msg.read ? 'Read' : 'New!'}
                    </span>
                  </div>
                  <p className="text-gray-300 text-sm mb-1">{msg.subject}</p>
                  <p className="text-gray-400 text-xs line-clamp-2">{msg.message}</p>
                  {!msg.read && (
                    <button
                      onClick={() => handleMarkAsRead(msg.id)}
                      className="mt-2 text-blue-300 hover:text-blue-100 text-xs"
                    >
                      Mark as Read
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          <p className="mt-4 text-sm text-gray-500 italic">Messages from user "Contact Us" forms.</p>
        </div>

        {/* User Flags & Reports */}
        <div className="p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700">
          <h3 className="text-xl font-semibold text-gray-200 mb-4">User Flags & Reports</h3>
          <ul className="space-y-3 text-gray-300">
            <li className="bg-gray-800 p-3 rounded-md flex justify-between items-center">
              <span>🚩 Report: "Misleading Content" by user "FactChecker"</span>
              <button className="bg-red-600 hover:bg-red-700 text-white text-xs px-2 py-1 rounded">Review</button>
            </li>
            <li className="bg-gray-800 p-3 rounded-md flex justify-between items-center">
              <span>🚫 Report: "Inappropriate Avatar" by user "CommunityWatch"</span>
              <button className="bg-red-600 hover:bg-red-700 text-white text-xs px-2 py-1 rounded">Review</button>
            </li>
          </ul>
          <p className="mt-4 text-sm text-gray-500 italic">Content moderation queue for flagged user content.</p>
        </div>

        {/* App Revenue Data & Payouts */}
        <div className="p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700">
          <h3 className="text-xl font-semibold text-gray-200 mb-4">App Revenue Data & Payouts</h3>
          <ul className="space-y-3 text-gray-300">
            <li className="flex justify-between items-center bg-gray-800 p-3 rounded-md">
              <span>💰 Total Revenue (MTD):</span>
              <span className="font-bold text-green-400">$12,450.75</span>
            </li>
            <li className="flex justify-between items-center bg-gray-800 p-3 rounded-md">
              <span>💵 Next Payout (Stripe):</span>
              <span className="font-bold text-yellow-400">June 1st, 2024</span>
            </li>
            <li className="flex justify-between items-center bg-gray-800 p-3 rounded-md">
              <span>🔗 Stripe Connection Status:</span>
              <span className="font-bold text-green-400">Connected</span>
            </li>
          </ul>
          <button className="mt-4 bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-lg transition-transform transform hover:scale-105">
            Manage Stripe Connections
          </button>
          <p className="mt-4 text-sm text-gray-500 italic">Integrate with Stripe for in-app revenue payouts.</p>
        </div>

        {/* Blocked User Monitoring */}
        <div className="lg:col-span-2 p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700">
          <h3 className="text-xl font-semibold text-gray-200 mb-4">Blocked User Monitoring</h3>
          {blockedUsers.length === 0 ? (
            <p className="text-gray-400 italic">No users currently blocked.</p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {blockedUsers.map(user => (
                <div key={user} className="bg-red-900 bg-opacity-30 border border-red-700 text-red-300 px-3 py-1 rounded-full flex items-center space-x-2">
                  <span>{user}</span>
                  <button onClick={() => handleUnblockUser(user)} className="text-red-100 hover:text-white ml-2">
                    &times;
                  </button>
                </div>
              ))}
            </div>
          )}
          <p className="mt-4 text-sm text-gray-500 italic">Monitor and manage users who have been blocked from the platform.</p>
        </div>

        {/* Other Admin Features Placeholders */}
        <div className="lg:col-span-2 p-6 bg-gray-900 rounded-lg shadow-inner border border-gray-700">
          <h3 className="text-2xl font-semibold text-gray-200 mb-4">Other Admin Controls</h3>
          <ul className="space-y-4 text-gray-300">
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
    </div>
  );
};