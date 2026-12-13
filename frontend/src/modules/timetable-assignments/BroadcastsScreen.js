import React, { useState } from 'react';
import { View, Text, TouchableOpacity, useWindowDimensions } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import {
  Card,
  Badge,
  Button,
  InputField,
  SectionHeader,
} from '../../components/UIPrimitives';
import { useTimetableAssignments } from './store';

const COURSE_CODES = ['CS-302', 'CS-204', 'MATH-214', 'EC-210'];

export function BroadcastsScreen() {
  const { colors, radii } = useTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const { broadcasts, broadcastRoomChange } = useTimetableAssignments();

  const [code, setCode] = useState('CS-302');
  const [newRoom, setNewRoom] = useState('');
  const [reason, setReason] = useState('');

  const handleBroadcast = () => {
    if (!newRoom.trim()) return;
    broadcastRoomChange({
      code,
      newRoom,
      reason: reason || 'Campus Operations broadcast',
      requestedBy: 'Campus Admin',
    });
    setNewRoom('');
    setReason('');
  };

  return (
    <View style={{ gap: 16 }}>
      <SectionHeader
        title="Room & Schedule Broadcasts"
        subtitle="Push instant room-change alerts to enrolled students & faculty"
        rightAction={<Badge label="LIVE BROADCAST" tone="secondary" />}
      />

      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 16 }}>
        <Card style={{ flex: 1, gap: 12 }}>
          <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
            Broadcast room or schedule change
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {COURSE_CODES.map((c) => {
              const active = code === c;
              return (
                <TouchableOpacity
                  key={c}
                  onPress={() => setCode(c)}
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
            label="New Room / Location"
            value={newRoom}
            onChangeText={setNewRoom}
            placeholder="e.g., Hall D-305"
          />
          <InputField
            label="Reason"
            value={reason}
            onChangeText={setReason}
            placeholder="e.g., AV maintenance"
          />
          <Button label="Send Broadcast" icon="campaign" onPress={handleBroadcast} />
        </Card>

        <Card style={{ flex: 1.2, gap: 12 }}>
          <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
            Recent schedule broadcasts ({broadcasts.length})
          </Text>
          {broadcasts.map((b) => (
            <Card key={b.id} elevated style={{ padding: 12, gap: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Badge label={b.code} tone="primary" />
                <Badge label="Delivered" tone="success" />
              </View>
              <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '700', marginTop: 4 }}>
                {b.newRoom} · {b.reason}
              </Text>
              <Text style={{ color: colors.onSurfaceVariant, fontSize: 12 }}>
                {b.requestedBy} · {b.deliveredCount} recipients · {b.timestamp}
              </Text>
            </Card>
          ))}
        </Card>
      </View>
    </View>
  );
}
