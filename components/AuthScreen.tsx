import React, { useState, useCallback } from 'react';
import { User } from '../types';
import { ADMIN_USERNAME, ADMIN_PASSWORD_SIMULATION } from '../constants';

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
      console.log('Logging in user:', { username, email, password }); // Log username for clarity
      // In a real app, this would be an API call to authenticate
      setTimeout(() => {
        let isAdminUser = false;
        // Check for Super CEO Admin credentials
        if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD_SIMULATION) {
          isAdminUser = true;
          alert("Super CEO Admin Login Successful!"); // Provide immediate feedback
        } else if (username === ADMIN_USERNAME && password !== ADMIN_PASSWORD_SIMULATION) {
            setError("Incorrect password for admin user."); // Specific error for wrong admin pass
            setLoading(false);
            return;
        }

        // For demonstration, any non-admin login attempt with correct password pattern will succeed
        // In a real app, this would involve proper credential validation.
        const loggedInUser: User = {
          id: `user-${Date.now()}`,
          username: username || 'DemoUser',
          email: email, // Use entered email
          isAdmin: isAdminUser,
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
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-950 to-purple-950 p-4 animate-fade-in">
      <div className="bg-gray-800 p-8 rounded-lg shadow-2xl w-full max-w-md border border-fuchsia-600 transform transition-all duration-300 hover:scale-[1.01] hover:shadow-lg hover:shadow-fuchsia-500/30">
        <h2 className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-lime-300 via-cyan-400 to-fuchsia-500 mb-8 text-center tracking-wider animate-title-glow">
          My Newz
        </h2>
        <p className="text-lg text-gray-300 mb-6 text-center">
          {isRegistering ? 'Create your exciting news studio account!' : 'Welcome back, sign in to continue!'}
        </p>
        {error && <p className="text-red-400 text-sm mb-4 text-center animate-shake">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Always show username field for admin login check */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-purple-300 mb-1">Username</label>
              <input
                type="text"
                id="username"
                className="mt-1 block w-full px-4 py-2 bg-gray-700 border border-fuchsia-600 rounded-md text-white placeholder-gray-400 focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200 hover:border-cyan-500"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                required
                disabled={loading}
              />
            </div>
          {isRegistering && (
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-purple-300 mb-1">Email</label>
              <input
                type="email"
                id="email"
                className="mt-1 block w-full px-4 py-2 bg-gray-700 border border-fuchsia-600 rounded-md text-white placeholder-gray-400 focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200 hover:border-cyan-500"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                disabled={loading}
              />
            </div>
          )}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-purple-300 mb-1">Password</label>
            <input
              type="password"
              id="password"
              className="mt-1 block w-full px-4 py-2 bg-gray-700 border border-fuchsia-600 rounded-md text-white placeholder-gray-400 focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200 hover:border-cyan-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              disabled={loading}
            />
          </div>
          {isRegistering && (
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-purple-300 mb-1">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                className="mt-1 block w-full px-4 py-2 bg-gray-700 border border-fuchsia-600 rounded-md text-white placeholder-gray-400 focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200 hover:border-cyan-500"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                required
                disabled={loading}
              />
            </div>
          )}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-pink-600 to-purple-700 hover:from-pink-700 hover:to-purple-800 text-white font-bold py-4 px-8 rounded-md transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-fuchsia-500 focus:ring-opacity-75 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {loading ? (isRegistering ? 'Registering...' : 'Logging In...') : (isRegistering ? 'Join My Newz' : 'Login')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-lime-300 hover:text-lime-100 hover:underline text-sm transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {isRegistering ? 'Already a My Newz creator? Login' : "New to My Newz? Sign Up"}
          </button>
        </div>

        <div className="relative flex items-center justify-center my-6">
          <div className="absolute inset-x-0 h-px bg-cyan-700"></div>
          <span className="relative bg-gray-800 px-3 text-sm text-gray-400">OR</span>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => handleOAuthLogin('Google')}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-md flex items-center justify-center transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-gray-700/50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-75 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {/* Google G icon */}
            <svg className="h-5 w-5 mr-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.611 20.083H42V20H24v8.934h11.919c-.611 3.916-2.815 6.782-6.908 9.073L35.2 44.022H43.8C43.611 41.764 43.611 32 43.611 20.083z"/>
              <path fill="#FF3D00" d="M6.306 14.613L16.2 21.6V30.9L6.306 37.387A24.088 24.088 0 0 1 0 24.004C0 19.327 1.306 15.603 3.324 13.067l2.982 1.546z"/>
              <path fill="#4CAF50" d="M24 48c6.486 0 11.923-2.131 15.89-5.817l-7.739-6.035c-2.158 1.488-4.94 2.4-8.15 2.4-6.237 0-11.528-4.145-13.492-9.771L6.306 37.387A23.951 23.951 0 0 0 24 48z"/>
              <path fill="#1976D2" d="M43.611 20.083A23.996 23.088 0 0 0 24 0C17.514 0 11.972 2.131 8.1 5.818l7.739 6.035c2.158-1.488 4.94-2.4 8.15-2.4c6.237 0 11.528 4.145 13.492 9.771l2.982-1.546z"/>
            </svg>
            Login with Google
          </button>
          <button
            onClick={() => handleOAuthLogin('Facebook')}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 rounded-md flex items-center justify-center transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-gray-700/50 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-opacity-75 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {/* Facebook F icon */}
            <svg className="h-5 w-5 mr-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.373 0 0 5.373 0 12c0 5.088 3.712 9.333 8.567 10.748V14.505H6.284V12h2.283V9.782c0-2.264 1.344-3.518 3.411-3.518 1 0 1.846.075 2.096.108v2.443h-1.44c-1.134 0-1.354.54-1.354 1.332V12h2.721l-.444 2.505h-2.277v6.243C19.986 21.05 24 16.963 24 12c0-6.627-5.373-12-12-12z"/>
            </svg>
            Login with Facebook
          </button>
        </div>
      </div>
    </div>
  );
};