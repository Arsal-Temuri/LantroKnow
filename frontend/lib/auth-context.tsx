'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { User } from './api';

// Dev-stub user (placeholder until Phase 5 auth is implemented)
const DEV_USER: User = {
  id: '1',
  name: 'Sarah Chen',
  email: 'sarah.chen@example.com',
  role: 'EMPLOYEE',
  department: 'Engineering',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
  reputation: 42,
};

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Dev-stub: always return the same user
  const value: AuthContextType = {
    user: DEV_USER,
    isLoading: false,
    error: null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
