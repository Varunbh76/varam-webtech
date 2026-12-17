import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  subscribeToAuthState,
  loginAdmin,
  registerClientAuthAccount,
  logoutAdmin,
  getAuthModeInfo,
} from '../services/authService';
import { apiClient } from '../services/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState({
    loading: true,
    authenticated: false,
    user: null,
    token: null,
    role: null,
    tenantId: null,
    customer: null,
    packageInfo: null,
    roleError: null,
  });

  const hydrateRole = useCallback(async (baseState) => {
    if (!baseState.authenticated) {
      setAuthState({
        loading: false,
        authenticated: false,
        user: null,
        token: null,
        role: null,
        tenantId: null,
        customer: null,
        packageInfo: null,
        roleError: null,
      });
      return null;
    }

    try {
      const res = await apiClient.getMySessionRole();
      const roleData = res.data || {};
      const next = {
        loading: false,
        authenticated: true,
        user: baseState.user,
        token: baseState.token,
        role: roleData.role || null,
        tenantId: roleData.tenantId || null,
        customer: roleData.customer || null,
        packageInfo: roleData.packageInfo || null,
        roleError: null,
      };
      setAuthState(next);
      return next;
    } catch (err) {
      const next = {
        loading: false,
        authenticated: true,
        user: baseState.user,
        token: baseState.token,
        role: null,
        tenantId: null,
        customer: null,
        packageInfo: null,
        roleError: err.message,
      };
      setAuthState(next);
      return next;
    }
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((state) => {
      if (state.authenticated) {
        setAuthState((prev) => ({
          ...prev,
          loading: true,
          authenticated: true,
          user: state.user,
          token: state.token,
        }));
        hydrateRole(state);
      } else {
        hydrateRole({ authenticated: false });
      }
    });
    return () => unsubscribe();
  }, [hydrateRole]);

  const login = async (email, password) => {
    const res = await loginAdmin(email, password);
    const hydrated = await hydrateRole({
      authenticated: true,
      user: res.user,
      token: res.token,
    });
    return { ...res, roleData: hydrated };
  };

  const registerClient = async (payload, initialConfig = null) => {
    const res = await registerClientAuthAccount(payload);
    let backendCustomer = res.customer || null;
    if (res.needsBackendProvision) {
      const regApiRes = await apiClient.registerSelfServeTenant(payload, initialConfig);
      backendCustomer = regApiRes?.data || backendCustomer;
    }
    const hydrated = await hydrateRole({
      authenticated: true,
      user: res.user,
      token: res.token,
    });
    return { ...res, customer: backendCustomer, roleData: hydrated };
  };

  const logout = async () => {
    await logoutAdmin();
    setAuthState({
      loading: false,
      authenticated: false,
      user: null,
      token: null,
      role: null,
      tenantId: null,
      customer: null,
      packageInfo: null,
      roleError: null,
    });
  };

  const refreshRole = useCallback(async () => {
    if (!authState.authenticated) return null;
    return hydrateRole({
      authenticated: true,
      user: authState.user,
      token: authState.token,
    });
  }, [authState.authenticated, authState.user, authState.token, hydrateRole]);

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        isSuperAdmin: authState.role === 'super_admin',
        isClientOwner: authState.role === 'client_owner',
        authInfo: getAuthModeInfo(),
        login,
        registerClient,
        logout,
        refreshRole,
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
