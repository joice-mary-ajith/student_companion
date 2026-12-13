import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuth } from '../../src/core/AuthContext';
import { Card, Button, InputField, Badge } from '../../src/components/UIPrimitives';

export default function LoginScreen() {
  const { colors, radii, mode, toggleTheme } = useTheme();
  const { loginAsRole, registerAccount } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState('signin'); // 'signin' | 'register'
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('aarav.mehta@campus.edu');
  const [fullName, setFullName] = useState('Aarav Mehta');
  const [rollNo, setRollNo] = useState('CS24B104');
  const [password, setPassword] = useState('campus2026');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async () => {
    if (tab === 'register') {
      await registerAccount({ name: fullName, email, rollNo, role, password });
    } else {
      await loginAsRole(role, { email, password });
    }
    router.replace(`/(${role})`);
  };

  const quickEnter = async (targetRole) => {
    await loginAsRole(targetRole);
    router.replace(`/(${targetRole})`);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
        }}
      >
        <View style={{ width: '100%', maxWidth: 460, gap: 18 }}>
          {/* Brand Header */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: radii.md,
                  backgroundColor: colors.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <MaterialIcons name="school" size={22} color={colors.onPrimary} />
              </View>
              <View>
                <Text style={{ color: colors.onSurface, fontSize: 22, fontWeight: '700' }}>
                  CampusPulse
                </Text>
                <Text style={{ color: colors.onSurfaceVariant, fontSize: 12 }}>
                  Timetable · Assignments · Quiz Lab · Doubt Board
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={toggleTheme}
              style={{
                padding: 8,
                borderRadius: radii.md,
                backgroundColor: colors.surfaceContainerLow,
              }}
            >
              <MaterialIcons
                name={mode === 'dark' ? 'light-mode' : 'dark-mode'}
                size={20}
                color={colors.onSurfaceVariant}
              />
            </TouchableOpacity>
          </View>

          <Card style={{ gap: 16 }}>
            {/* Sign in / Create account Tabs */}
            <View
              style={{
                flexDirection: 'row',
                backgroundColor: colors.surfaceContainerLow,
                borderRadius: radii.md,
                padding: 4,
              }}
            >
              {[
                { id: 'signin', label: 'Sign in' },
                { id: 'register', label: 'Create account' },
              ].map((item) => {
                const active = tab === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => setTab(item.id)}
                    style={{
                      flex: 1,
                      paddingVertical: 9,
                      borderRadius: radii.sm,
                      backgroundColor: active ? colors.surfaceContainerLowest : 'transparent',
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: active ? colors.primary : colors.onSurfaceVariant,
                        fontWeight: active ? '700' : '500',
                        fontSize: 13,
                      }}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Role Selector */}
            <View style={{ gap: 6 }}>
              <Text style={{ color: colors.onSurface, fontSize: 13, fontWeight: '600' }}>
                Select Role
              </Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {['student', 'teacher', 'admin'].map((r) => {
                  const active = role === r;
                  return (
                    <TouchableOpacity
                      key={r}
                      onPress={() => setRole(r)}
                      style={{
                        flex: 1,
                        paddingVertical: 8,
                        borderRadius: radii.md,
                        borderWidth: 1,
                        borderColor: active ? colors.primary : colors.outlineVariant,
                        backgroundColor: active
                          ? colors.primaryContainer
                          : colors.surfaceContainerLow,
                        alignItems: 'center',
                      }}
                    >
                      <Text
                        style={{
                          color: active ? colors.onPrimaryContainer : colors.onSurfaceVariant,
                          fontSize: 12,
                          fontWeight: '700',
                          textTransform: 'capitalize',
                        }}
                      >
                        {r}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {tab === 'register' ? (
              <>
                <InputField
                  label="Full Name"
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Aarav Mehta"
                />
                <InputField
                  label="Roll / Faculty ID"
                  value={rollNo}
                  onChangeText={setRollNo}
                  placeholder="CS24B104"
                />
              </>
            ) : null}

            <InputField
              label="Campus Email"
              value={email}
              onChangeText={setEmail}
              placeholder="you@campus.edu"
            />

            <InputField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Minimum 8 characters"
              secureTextEntry={!showPassword}
              rightIcon={showPassword ? 'visibility-off' : 'visibility'}
              onRightIconPress={() => setShowPassword((prev) => !prev)}
            />

            <Button
              label={tab === 'signin' ? 'Sign in to CampusPulse' : 'Create account'}
              onPress={handleSubmit}
              icon="arrow-forward"
            />
          </Card>

          {/* Quick Demo Switcher */}
          <Card elevated style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.onSurface, fontSize: 13, fontWeight: '700' }}>
                Quick Demo Preview
              </Text>
              <Badge label="Phase 1 Shell" tone="secondary" />
            </View>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <Button
                label="Student View"
                onPress={() => quickEnter('student')}
                variant="secondary"
                compact
                style={{ flex: 1 }}
              />
              <Button
                label="Teacher View"
                onPress={() => quickEnter('teacher')}
                variant="secondary"
                compact
                style={{ flex: 1 }}
              />
              <Button
                label="Admin Console"
                onPress={() => quickEnter('admin')}
                variant="secondary"
                compact
                style={{ flex: 1 }}
              />
            </View>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
