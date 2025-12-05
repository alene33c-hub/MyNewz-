import React, { useState, useCallback } from 'react';
import { User } from '../types';
import { ADMIN_USERNAME } from '../constants';

interface AuthScreenProps {
  onLogin: (user: User) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (isRegistering) {
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        setLoading(false);
        return;
      }
      // Simulate registration
      console.log('Registering user:', { username, email, password });
      // In a real app, this would be an API call to register
      setTimeout(() => {
        const newUser: User = {
          id: `user-${Date.now()}`,
          username: username,
          email: email,
          isAdmin: username === ADMIN_USERNAME, // Make user admin if username matches
        };
        onLogin(newUser);
        setLoading(false);
      }, 1500);
    } else {
      // Simulate login
      console.log('Logging in user:', { email, password });
      // In a real app, this would be an API call to authenticate
      setTimeout(() => {
        // For demonstration, any login attempt will succeed and create a dummy user
        // If the username matches ADMIN_USERNAME, make them an admin
        const loggedInUser: User = {
          id: `user-${Date.now()}`,
          username: 'DemoUser', // Can be replaced by a fetched username
          email: email,
          isAdmin: username === ADMIN_USERNAME,
        };
        onLogin(loggedInUser);
        setLoading(false);
      }, 1500);
    }
  }, [isRegistering, username, email, password, confirmPassword, onLogin]);

  const handleOAuthLogin = useCallback((provider: 'Google' | 'Facebook') => {
    setError('');
    setLoading(true);
    console.log(`Logging in with ${provider}...`);
    // Simulate OAuth flow
    setTimeout(() => {
      const demoUser: User = {
        id: `oauth-${provider}-${Date.now()}`,
        username: `${provider}User`,
        email: `${provider.toLowerCase()}@example.com`,
        isAdmin: false,
      };
      onLogin(demoUser);
      setLoading(false);
    }, 1500);
  }, [onLogin]);


  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 p-4">
      <div className="bg-gray-800 p-8 rounded-lg shadow-2xl w-full max-w-md border border-gray-700">
        <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600 mb-6 text-center">
          {isRegistering ? 'Sign Up' : 'Login'} to My Newz
        </h2>
        {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegistering && (
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-300">Username</label>
              <input
                type="text"
                id="username"
                className="mt-1 block w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300">Email</label>
            <input
              type="email"
              id="email"
              className="mt-1 block w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-300">Password</label>
            <input
              type="password"
              id="password"
              className="mt-1 block w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          {isRegistering && (
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                className="mt-1 block w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:ring-blue-500 focus:border-blue-500"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          )}
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-md transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 disabled:opacity-50"
            disabled={loading}
          >
            {loading ? (isRegistering ? 'Registering...' : 'Logging In...') : (isRegistering ? 'Register' : 'Login')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-blue-400 hover:underline text-sm disabled:opacity-50"
            disabled={loading}
          >
            {isRegistering ? 'Already have an account? Login' : "Don't have an account? Sign Up"}
          </button>
        </div>

        <div className="relative flex items-center justify-center my-6">
          <div className="absolute inset-x-0 h-px bg-gray-700"></div>
          <span className="relative bg-gray-800 px-3 text-sm text-gray-400">OR</span>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => handleOAuthLogin('Google')}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-md flex items-center justify-center transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-75 disabled:opacity-50"
            disabled={loading}
          >
            <img src="https://upload.wikimedia.org/wikipedia/commons/4/4a/Logo-Gmail.png" alt="Google" className="h-5 w-5 mr-3" />
            Login with Google
          </button>
          <button
            onClick={() => handleOAuthLogin('Facebook')}
            className="w-full bg-blue-800 hover:bg-blue-900 text-white font-bold py-3 rounded-md flex items-center justify-center transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:ring-opacity-75 disabled:opacity-50"
            disabled={loading}
          >
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Facebook_Logo_%282019%29.svg/1024px-Facebook_Logo_%282019%29.svg.png" alt="Facebook" className="h-5 w-5 mr-3" />
            Login with Facebook
          </button>
        </div>
      </div>
    </div>
  );
};