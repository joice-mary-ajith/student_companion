import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
  SafeAreaView,
} from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../core/AuthContext';
import { useRealtimeAlerts } from '../core/SocketContext';
import { SubjectFilterBar, Badge, AlertBanner } from './UIPrimitives';

const ROLE_TABS = {
  student: [
    { label: 'Overview', mobileLabel: 'Home', icon: 'home', path: '/(student)' },
    { label: 'Timetable', mobileLabel: 'Schedule', icon: 'calendar-today', path: '/(student)/timetable' },
    { label: 'Assignments', mobileLabel: 'Tasks', icon: 'assignment', path: '/(student)/assignments' },
    { label: 'Quiz Lab', mobileLabel: 'Quizzes', icon: 'psychology', path: '/(student)/quiz-lab' },
    { label: 'Doubt Board', mobileLabel: 'Doubts', icon: 'forum', path: '/(student)/doubt-board' },
  ],
  teacher: [
    { label: 'Overview', mobileLabel: 'Home', icon: 'dashboard', path: '/(teacher)' },
    { label: 'Timetable', mobileLabel: 'Schedule', icon: 'calendar-today', path: '/(teacher)/timetable' },
    { label: 'Grading', mobileLabel: 'Tasks', icon: 'grading', path: '/(teacher)/assignments' },
    { label: 'Quiz Builder', mobileLabel: 'Quizzes', icon: 'quiz', path: '/(teacher)/quiz-builder' },
    { label: 'Doubt Board', mobileLabel: 'Doubts', icon: 'forum', path: '/(teacher)/doubt-board' },
  ],
  admin: [
    { label: 'Operations', mobileLabel: 'Ops', icon: 'admin-panel-settings', path: '/(admin)' },
    { label: 'Room Broadcasts', mobileLabel: 'Broadcasts', icon: 'campaign', path: '/(admin)/broadcasts' },
    { label: 'TA Escalations', mobileLabel: 'Escalations', icon: 'support-agent', path: '/(admin)/escalations' },
    { label: 'Exam Pulse', mobileLabel: 'Pulse', icon: 'insights', path: '/(admin)/pulse' },
  ],
};

export function AppShell({ children, showSubjectFilter = true }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 860;
  const { colors, mode, toggleTheme, radii } = useTheme();
  const { user, selectedSubject, setSelectedSubject, loginAsRole, logout } = useAuth();
  const { liveAlert, dismissAlert } = useRealtimeAlerts();
  const pathname = usePathname();
  const router = useRouter();

  const role = user?.role || 'student';
  const tabs = ROLE_TABS[role] || ROLE_TABS.student;

  const isTabActive = (tabPath) => {
    const clean = tabPath.replace(/\/\([^)]+\)/, '') || '/';
    if (clean === '/') {
      return pathname === '/' || pathname === `/${role}` || pathname === `/(${role})`;
    }
    return pathname.endsWith(clean);
  };

  const cycleRole = () => {
    const order = ['student', 'teacher', 'admin'];
    const next = order[(order.indexOf(role) + 1) % order.length];
    loginAsRole(next);
    router.replace(`/(${next})`);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
      {/* Top Header */}
      <View
        style={{
          backgroundColor: colors.surfaceContainerLowest,
          borderBottomColor: colors.outlineVariant,
          borderBottomWidth: 1,
        }}
      >
        <View
          style={{
            maxWidth: 1360,
            width: '100%',
            alignSelf: 'center',
            paddingHorizontal: 16,
            height: 62,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
            <TouchableOpacity
              onPress={() => router.replace(`/(${role})`)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: radii.md,
                  backgroundColor: colors.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <MaterialIcons
                  name={role === 'admin' ? 'admin-panel-settings' : 'school'}
                  size={20}
                  color={colors.onPrimary}
                />
              </View>
              <Text style={{ color: colors.onSurface, fontSize: 17, fontWeight: '700' }}>
                CampusPulse
              </Text>
              <Badge label={role.toUpperCase()} tone="primary" />
            </TouchableOpacity>

            {isDesktop ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                {tabs.map((tab) => {
                  const active = isTabActive(tab.path);
                  return (
                    <TouchableOpacity
                      key={tab.path}
                      onPress={() => router.push(tab.path)}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: radii.md,
                        backgroundColor: active ? colors.surfaceContainerHigh : 'transparent',
                      }}
                    >
                      <Text
                        style={{
                          color: active ? colors.primary : colors.onSurfaceVariant,
                          fontSize: 14,
                          fontWeight: active ? '700' : '500',
                        }}
                      >
                        {tab.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : null}
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TouchableOpacity
              onPress={toggleTheme}
              style={{
                padding: 8,
                borderRadius: radii.md,
                backgroundColor: colors.surfaceContainerLow,
              }}
              accessibilityLabel="Toggle theme"
            >
              <MaterialIcons
                name={mode === 'dark' ? 'light-mode' : 'dark-mode'}
                size={18}
                color={colors.onSurfaceVariant}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={cycleRole}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: radii.full,
                backgroundColor: colors.surfaceContainerLow,
                borderColor: colors.outlineVariant,
                borderWidth: 1,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Text style={{ color: colors.onSurface, fontSize: 12, fontWeight: '600' }}>
                {isDesktop ? `${user?.name || 'Demo'} · Switch Role` : 'Switch'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                logout();
                router.replace('/(auth)/login');
              }}
              style={{
                padding: 8,
                borderRadius: radii.md,
                backgroundColor: colors.surfaceContainerLow,
              }}
              accessibilityLabel="Sign out"
            >
              <MaterialIcons name="logout" size={18} color={colors.error} />
            </TouchableOpacity>
          </View>
        </View>

        {showSubjectFilter && role !== 'admin' ? (
          <View
            style={{
              maxWidth: 1360,
              width: '100%',
              alignSelf: 'center',
              paddingHorizontal: 16,
              paddingBottom: 10,
            }}
          >
            <SubjectFilterBar selected={selectedSubject} onSelect={setSelectedSubject} />
          </View>
        ) : null}
      </View>

      {/* Main Content */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          maxWidth: 1360,
          width: '100%',
          alignSelf: 'center',
          padding: 16,
          paddingBottom: isDesktop ? 40 : 24,
          gap: 16,
        }}
      >
        {liveAlert ? (
          <AlertBanner
            title={liveAlert.title}
            message={liveAlert.message}
            actionLabel="Dismiss"
            onAction={dismissAlert}
          />
        ) : null}
        {children}
      </ScrollView>

      {/* Mobile Bottom Navigation */}
      {!isDesktop ? (
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: colors.surfaceContainerLowest,
            borderTopColor: colors.outlineVariant,
            borderTopWidth: 1,
            paddingVertical: 8,
            paddingHorizontal: 4,
          }}
        >
          {tabs.map((tab) => {
            const active = isTabActive(tab.path);
            return (
              <TouchableOpacity
                key={tab.path}
                onPress={() => router.push(tab.path)}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 3,
                }}
              >
                <MaterialIcons
                  name={tab.icon}
                  size={21}
                  color={active ? colors.primary : colors.onSurfaceVariant}
                />
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 11,
                    fontWeight: active ? '700' : '500',
                    color: active ? colors.primary : colors.onSurfaceVariant,
                  }}
                >
                  {tab.mobileLabel}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}
    </SafeAreaView>
  );
}
