import React, { createContext, useContext, useState } from 'react';
import { apiRequest } from './api';

const DEMO_USERS = {
  student: {
    id: 'stu-1',
    name: 'Aarav Mehta',
    initials: 'AM',
    email: 'aarav.mehta@campus.edu',
    rollNo: 'CS24B104',
    role: 'student',
  },
  teacher: {
    id: 'tch-1',
    name: 'Prof. Nair',
    initials: 'PN',
    email: 'nair.cs@campus.edu',
    rollNo: 'FAC-CS-08',
    role: 'teacher',
  },
  admin: {
    id: 'adm-1',
    name: 'Campus Admin',
    initials: 'CA',
    email: 'ops.admin@campus.edu',
    rollNo: 'OPS-01',
    role: 'admin',
  },
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState('All Subjects');

  const loginAsRole = async (role, customProfile = {}) => {
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: {
          role,
          email: customProfile.email,
          password: customProfile.password,
        },
      });
      setToken(data.token);
      setUser(data.user);
      return data.user;
    } catch {
      const base = DEMO_USERS[role] || DEMO_USERS.student;
      const fallbackUser = { ...base, ...customProfile, role };
      setToken(null);
      setUser(fallbackUser);
      return fallbackUser;
    }
  };

  const registerAccount = async ({ name, email, rollNo, role, password }) => {
    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: { name, email, rollNo, role, password },
      });
      setToken(data.token);
      setUser(data.user);
      return data.user;
    } catch {
      const base = DEMO_USERS[role] || DEMO_USERS.student;
      const fallbackUser = { ...base, name, email, rollNo, role };
      setToken(null);
      setUser(fallbackUser);
      return fallbackUser;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setSelectedSubject('All Subjects');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        selectedSubject,
        setSelectedSubject,
        loginAsRole,
        registerAccount,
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
