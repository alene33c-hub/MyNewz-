import React, { useState, createContext, useCallback } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { StudioLayout } from './components/StudioLayout';
import { User } from './types';

interface UserContextType {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

export const UserContext = createContext<UserContextType | undefined>(undefined);

function App() {
  const [user, setUser] = useState<User | null>(null);

  // Simulate persistent login on app load
  React.useEffect(() => {
    const storedUser = localStorage.getItem('myNewzUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = useCallback((loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('myNewzUser', JSON.stringify(loggedInUser));
  }, []);

  const handleLogout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('myNewzUser');
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      <div className="min-h-screen flex flex-col bg-gray-900 text-white">
        {user ? (
          <StudioLayout onLogout={handleLogout} />
        ) : (
          <AuthScreen onLogin={handleLogin} />
        )}
      </div>
    </UserContext.Provider>
  );
}

export default App;