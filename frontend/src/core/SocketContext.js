import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SOCKET_URL =
  process.env.EXPO_PUBLIC_SOCKET_URL ||
  (Platform.OS === 'android' ? 'http://10.0.2.2:4000' : 'http://localhost:4000');

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user, token } = useAuth();
  const [liveAlert, setLiveAlert] = useState(null);

  useEffect(() => {
    if (!user || !token) return;

    const socket = io(SOCKET_URL, {
      auth: { role: user.role },
      transports: ['websocket', 'polling'],
    });

    const onEvent = (data) => {
      setLiveAlert({
        id: Date.now(),
        title: data.title,
        message: data.message,
      });
    };

    socket.on('timetable:alert', onEvent);
    socket.on('quiz:unlocked', onEvent);
    socket.on('assignment:graded', onEvent);
    socket.on('doubt:escalated', onEvent);

    return () => {
      socket.disconnect();
    };
  }, [user?.role, token]);

  const dismissAlert = () => setLiveAlert(null);

  return (
    <SocketContext.Provider value={{ liveAlert, dismissAlert }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useRealtimeAlerts() {
  const ctx = useContext(SocketContext);
  return ctx || { liveAlert: null, dismissAlert: () => {} };
}
