import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AuthSession, Permission, User, UserRole } from '../../types';
import { mockStore } from '../../mocks/store';

interface AuthContextValue {
  session: AuthSession | null;
  pendingMfaUser: User | null;
  sessionWarning: boolean;
  login: (email: string, roleHint?: UserRole) => Promise<'authenticated' | 'mfa_required'>;
  verifyMfa: (code: string) => Promise<boolean>;
  logout: () => void;
  extendSession: () => void;
  hasPermission: (permission: Permission) => boolean;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  pendingMfaUser: null,
  sessionWarning: false,
  login: async () => 'authenticated',
  verifyMfa: async () => false,
  logout: () => {},
  extendSession: () => {},
  hasPermission: () => false,
});

// Session is stored strictly in React memory (never persisted in localStorage for privileged tokens per SRS/SDD).
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [pendingMfaUser, setPendingMfaUser] = useState<User | null>(null);
  const [sessionWarning, setSessionWarning] = useState(false);

  const login = useCallback(async (email: string, roleHint?: UserRole) => {
    const matched =
      mockStore.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) ??
      (roleHint ? mockStore.users.find((u) => u.role === roleHint) : undefined);

    if (!matched || matched.status === 'inactive') {
      throw new Error('Invalid credentials or inactive account.');
    }

    if (matched.mfa_enabled) {
      setPendingMfaUser(matched);
      return 'mfa_required';
    }

    mockStore.currentActor = matched;
    setSession({
      user: matched,
      expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      mfa_verified: true,
    });
    setSessionWarning(false);
    return 'authenticated';
  }, []);

  const verifyMfa = useCallback(
    async (code: string) => {
      if (!pendingMfaUser) return false;
      if (code.trim().length !== 6) return false;
      mockStore.currentActor = pendingMfaUser;
      setSession({
        user: pendingMfaUser,
        expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        mfa_verified: true,
      });
      setPendingMfaUser(null);
      setSessionWarning(false);
      return true;
    },
    [pendingMfaUser]
  );

  const logout = useCallback(() => {
    mockStore.currentActor = null;
    setSession(null);
    setPendingMfaUser(null);
    setSessionWarning(false);
  }, []);

  const extendSession = useCallback(() => {
    if (!session) return;
    setSession({
      ...session,
      expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    });
    setSessionWarning(false);
  }, [session]);

  useEffect(() => {
    if (!session) return;
    const interval = setInterval(() => {
      const remaining = new Date(session.expires_at).getTime() - Date.now();
      if (remaining <= 0) {
        logout();
      } else if (remaining < 5 * 60 * 1000) {
        setSessionWarning(true);
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [session, logout]);

  const hasPermission = useCallback(
    (permission: Permission) => {
      if (!session) return false;
      return session.user.permissions.includes(permission);
    },
    [session]
  );

  return (
    <AuthContext.Provider
      value={{
        session,
        pendingMfaUser,
        sessionWarning,
        login,
        verifyMfa,
        logout,
        extendSession,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  return useContext(AuthContext);
}
