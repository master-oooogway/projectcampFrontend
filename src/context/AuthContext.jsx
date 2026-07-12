import { createContext, useCallback, useEffect, useState } from "react";
import * as authApi from "../api/auth";
import { clearAccessToken, setAccessToken } from "../api/axios";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessTokenState] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    clearAccessToken();
    setAccessTokenState(null);
    setUser(null);
  }, []);

  const fetchCurrentUser = useCallback(async () => {
    const response = await authApi.getCurrentUser();
    const userData = response.data.data;
    setUser(userData);
    return userData;
  }, []);

  const startSession = useCallback(async (data) => {
    setAccessToken(data.accessToken);
    setAccessTokenState(data.accessToken);
    setUser(data.user);
    return data;
  }, []);

  const login = async (payload) => {
    const response = await authApi.loginUser(payload);
    return startSession(response.data.data);
  };

  const register = async (payload) => (await authApi.registerUser(payload)).data;

  const logout = async () => {
    try {
      await authApi.logoutUser();
    } finally {
      clearSession();
    }
  };

  const refreshSession = useCallback(async () => {
    const token = await authApi.refreshSession();
    setAccessTokenState(token);
    return token;
  }, []);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      try {
        await refreshSession();
        await fetchCurrentUser();
      } catch {
        clearSession();
      } finally {
        if (active) setLoading(false);
      }
    };
    bootstrap();
    return () => {
      active = false;
    };
  }, [clearSession, fetchCurrentUser, refreshSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated: Boolean(accessToken && user),
        loading,
        login,
        register,
        logout,
        refreshSession,
        fetchCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
