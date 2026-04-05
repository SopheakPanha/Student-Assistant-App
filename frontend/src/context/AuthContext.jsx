import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService.js';
import { setAuthToken } from '../services/api.js';

const AuthContext = createContext(null);
const TOKEN_KEY = 'smart-student-assistant-token';
const USER_KEY = 'smart-student-assistant-user';

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem(USER_KEY);
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [isLoading, setIsLoading] = useState(Boolean(token));

  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  useEffect(() => {
    const syncUser = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetchCurrentUser();
        setUser(response.user);
        localStorage.setItem(USER_KEY, JSON.stringify(response.user));
      } catch (_error) {
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    syncUser();
  }, [token]);

  const persistSession = (payload) => {
    setToken(payload.token);
    setUser(payload.user);
    localStorage.setItem(TOKEN_KEY, payload.token);
    localStorage.setItem(USER_KEY, JSON.stringify(payload.user));
  };

  const login = async (credentials) => {
    const response = await loginUser(credentials);
    persistSession(response);
    return response;
  };

  const register = async (payload) => {
    const response = await registerUser(payload);
    persistSession(response);
    return response;
  };

  const logout = async () => {
    if (token) {
      try {
        await logoutUser();
      } catch (_error) {
        // Logging out still succeeds locally even if the API call fails.
      }
    }

    setToken(null);
    setUser(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setAuthToken(null);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      isLoading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
    }),
    [token, user, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};
