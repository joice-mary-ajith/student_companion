import React from 'react';
import { Slot } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from '../src/theme/ThemeContext';
import { AuthProvider } from '../src/core/AuthContext';
import { SocketProvider } from '../src/core/SocketContext';
import { TimetableAssignmentsProvider } from '../src/modules/timetable-assignments/store';
import { QuizLabProvider } from '../src/modules/quiz-lab/store';
import { DoubtForumProvider } from '../src/modules/doubt-forum/store';

function RootContent() {
  const { mode } = useTheme();
  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Slot />
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <SocketProvider>
            <TimetableAssignmentsProvider>
              <QuizLabProvider>
                <DoubtForumProvider>
                  <RootContent />
                </DoubtForumProvider>
              </QuizLabProvider>
            </TimetableAssignmentsProvider>
          </SocketProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
