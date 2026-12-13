import React from 'react';
import { Slot, Redirect } from 'expo-router';
import { useAuth } from '../../src/core/AuthContext';
import { AppShell } from '../../src/components/AppShell';

export default function TeacherLayout() {
  const { user } = useAuth();
  if (!user) return <Redirect href="/(auth)/login" />;
  return (
    <AppShell>
      <Slot />
    </AppShell>
  );
}
