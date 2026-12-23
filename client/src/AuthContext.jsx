import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // The session is in a cookie this page cannot read, so ask the server who is logged in.
  useEffect(() => {
    api
      .getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    setUser(null);
  }, []);

  /** Returns the message to show. An expired session goes back to the login page. */
  const handleError = useCallback((error) => {
    if (error.status === 401) setUser(null);
    return error.message;
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, setUser, logout, handleError }),
    [user, isLoading, logout, handleError],
  );
  return <AuthContext value={value}>{children}</AuthContext>;
}
