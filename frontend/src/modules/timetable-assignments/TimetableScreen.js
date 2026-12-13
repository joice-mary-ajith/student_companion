import React, { useState } from 'react';
import { View, Text, Switch, TouchableOpacity, useWindowDimensions } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../core/AuthContext';
import {
  Card,
  Badge,
  Button,
  AlertBanner,
  InputField,
  SectionHeader,
} from '../../components/UIPrimitives';
import { useTimetableAssignments } from './store';

const COURSE_CODES = ['CS-302', 'CS-204', 'MATH-214', 'EC-210'];

export function TimetableScreen({ role = 'student' }) {
  const { colors, radii } = useTheme();
  const { selectedSubject, user } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const {
    lectures,
    broadcasts,
    preferences,
    acknowledgeBroadcast,
    togglePreference,
    broadcastRoomChange,
  } = useTimetableAssignments();

  const [courseCode, setCourseCode] = useState('CS-302');
  const [newRoom, setNewRoom] = useState('');
  const [reason, setReason] = useState('');

  const filteredLectures =
    selectedSubject === 'All Subjects'
      ? lectures
      : lectures.filter((l) => l.code === selectedSubject);

  const unackedBroadcasts = broadcasts.filter((b) => !b.acknowledged);

  const handleTeacherUpdate = () => {
    if (!newRoom.trim()) return;
    broadcastRoomChange({
      code: courseCode,
      newRoom,
      reason: reason || 'Faculty room update',
      requestedBy: user?.name || 'Prof. Nair',
    });
    setNewRoom('');
    setReason('');
  };

  return (
    <View style={{ gap: 16 }}>
      <SectionHeader
        title="Timetable & Room Alerts"
        subtitle="Friday, Nov 13 · Week 10 · Live schedule & instant room-change alerts"
        rightAction={<Badge label={role.toUpperCase()} tone="primary" />}
      />

      {unackedBroadcasts.map((b) => (
        <AlertBanner
          key={b.id}
          title={`Room Changed · ${b.code} → ${b.newRoom}`}
          message={`${b.reason} · Broadcast by ${b.requestedBy} (${b.timestamp})`}
          actionLabel={role === 'student' ? 'Acknowledge' : undefined}
          onAction={() => acknowledgeBroadcast(b.id)}
        />
      ))}

      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 16 }}>
        {/* Left: Daily Lectures */}
        <View style={{ flex: 1.4, gap: 12 }}>
          <Card style={{ gap: 12 }}>
            <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
              Today's Lectures ({filteredLectures.length})
            </Text>
            {filteredLectures.map((lec) => (
              <Card key={lec.id} elevated style={{ padding: 14, gap: 6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Badge label={lec.code} tone="primary" />
                  <Badge
                    label={lec.status}
                    tone={
                      lec.status === 'Room Changed'
                        ? 'warning'
                        : lec.status === 'Completed'
                        ? 'neutral'
                        : 'success'
                    }
                  />
                </View>
                <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700' }}>
                  {lec.title}
                </Text>
                <Text style={{ color: colors.onSurfaceVariant, fontSize: 13 }}>
                  {lec.time} · {lec.room} · {lec.instructor}
                </Text>
              </Card>
            ))}
          </Card>
        </View>

        {/* Right: Teacher Reschedule OR Student Alert Preferences + History */}
        <View style={{ flex: 1, gap: 16 }}>
          {role === 'teacher' ? (
            <Card style={{ gap: 12 }}>
              <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
                Publish Course Room Change
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {COURSE_CODES.map((c) => {
                  const active = courseCode === c;
                  return (
                    <TouchableOpacity
                      key={c}
                      onPress={() => setCourseCode(c)}
                      style={{
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                        borderRadius: radii.full,
                        backgroundColor: active ? colors.primary : colors.surfaceContainerLow,
                      }}
                    >
                      <Text
                        style={{
                          color: active ? colors.onPrimary : colors.onSurfaceVariant,
                          fontSize: 12,
                          fontWeight: '600',
                        }}
                      >
                        {c}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <InputField
                label="New Room / Hall"
                value={newRoom}
                onChangeText={setNewRoom}
                placeholder="e.g., Hall D-305"
              />
              <InputField
                label="Reason"
                value={reason}
                onChangeText={setReason}
                placeholder="e.g., Lab equipment maintenance"
              />
              <Button
                label="Notify Students"
                icon="campaign"
                onPress={handleTeacherUpdate}
              />
            </Card>
          ) : (
            <Card style={{ gap: 12 }}>
              <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
                Alert preferences
              </Text>
              {[
                { key: 'pushRoomChanges', label: 'Instant room-change push alerts' },
                { key: 'emailDigest', label: 'Daily 7:30 AM schedule digest' },
                { key: 'smsUrgent', label: 'SMS fallback during exam week' },
              ].map((pref) => (
                <View
                  key={pref.key}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <Text style={{ color: colors.onSurface, fontSize: 13, flex: 1 }}>
                    {pref.label}
                  </Text>
                  <Switch
                    value={preferences[pref.key]}
                    onValueChange={() => togglePreference(pref.key)}
                    trackColor={{ true: colors.primary, false: colors.outlineVariant }}
                  />
                </View>
              ))}
            </Card>
          )}

          <Card style={{ gap: 10 }}>
            <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
              Room alerts log
            </Text>
            {broadcasts.map((b) => (
              <Card key={b.id} elevated style={{ padding: 12, gap: 4 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Badge label={`${b.code} → ${b.newRoom}`} tone="warning" />
                  <Badge
                    label={b.acknowledged ? 'Acknowledged' : 'Active'}
                    tone={b.acknowledged ? 'success' : 'secondary'}
                  />
                </View>
                <Text style={{ color: colors.onSurfaceVariant, fontSize: 12, marginTop: 4 }}>
                  {b.reason} · {b.timestamp}
                </Text>
              </Card>
            ))}
          </Card>
        </View>
      </View>
    </View>
  );
}
