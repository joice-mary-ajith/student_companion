import React from 'react';
import { Slot, Redirect } from 'expo-router';
import { useAuth } from '../../src/core/AuthContext';
import { AppShell } from '../../src/components/AppShell';

export default function AdminLayout() {
  const { user } = useAuth();
  if (!user) return <Redirect href="/(auth)/login" />;
  return (
    <AppShell showSubjectFilter={false}>
      <Slot />
    </AppShell>
  );
}
