import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { storageUtils } from '../utils/localStorage';

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const VALID_USERS = {
  admin: { password: 'admin123', role: 'admin' as const },
  user: { password: 'user123', role: 'user' as const },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const currentUser = storageUtils.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    storageUtils.initializeDummyData();
  }, []);

  const login = (username: string, password: string): boolean => {
    const validUser = VALID_USERS[username as keyof typeof VALID_USERS];
    if (validUser && validUser.password === password) {
      const userData = { username, role: validUser.role };
      setUser(userData);
      storageUtils.setCurrentUser(userData);
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    storageUtils.clearCurrentUser();
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
