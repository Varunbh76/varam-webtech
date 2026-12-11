import React, { createContext, useContext, useState, useEffect } from 'react';
import { subscribeToAuthState, loginAdmin, logoutAdmin, getAuthModeInfo } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState({
    loading: true,
    authenticated: false,
    user: null,
    token: null,
  });

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((state) => {
      setAuthState({
        loading: false,
        authenticated: state.authenticated,
        user: state.user,
        token: state.token,
      });
    });
    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    const res = await loginAdmin(email, password);
    setAuthState({
      loading: false,
      authenticated: true,
      user: res.user,
      token: res.token,
    });
    return res;
  };

  const logout = async () => {
    await logoutAdmin();
    setAuthState({
      loading: false,
      authenticated: false,
      user: null,
      token: null,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        authInfo: getAuthModeInfo(),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
