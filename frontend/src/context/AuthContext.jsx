import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { tokenStorage } from '../services/apiClient';
import { fetchCurrentUser, loginRequest } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

    const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
  }, []);

  useEffect(() => {
    const restoreSession = async () => {
      if (!tokenStorage.get()) {
        setLoading(false);
        return;
      }
      try {
        const { user } = await fetchCurrentUser();
        setUser(user);
      } catch {
        tokenStorage.clear();
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  useEffect(() => {
    window.addEventListener('auth:unauthorized', logout);
    return () => window.removeEventListener('auth:unauthorized', logout);
  }, [logout]);

  const login = async (email, password) => {
    const { token, user } = await loginRequest(email, password);
    tokenStorage.set(token);
    setUser(user);
    return user;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);