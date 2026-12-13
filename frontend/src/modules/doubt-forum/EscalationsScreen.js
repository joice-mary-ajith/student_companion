import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Card, Badge, Button, SectionHeader } from '../../components/UIPrimitives';
import { useDoubtForum } from './store';

export function EscalationsScreen() {
  const { colors } = useTheme();
  const { doubts, assignTa } = useDoubtForum();

  const escalated = doubts.filter((d) => d.status !== 'ta_verified');

  return (
    <View style={{ gap: 16 }}>
      <SectionHeader
        title="TA Escalations"
        subtitle="Assign teaching assistants to unanswered or escalated student doubts"
        rightAction={<Badge label={`${escalated.length} Pending`} tone="warning" />}
      />

      <View style={{ gap: 12 }}>
        {escalated.map((d) => (
          <Card key={d.id} style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Badge label={d.code} tone="primary" />
                <Badge label={d.status === 'needs_ta' ? 'Needs TA' : 'Open'} tone="warning" />
              </View>
              {d.assignedTa ? <Badge label={`Assigned: ${d.assignedTa}`} tone="success" /> : null}
            </View>
            <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
              {d.title}
            </Text>
            <Text style={{ color: colors.onSurfaceVariant, fontSize: 13 }}>
              Asked by {d.author} · {d.createdAt}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
              <Button
                label="Assign TA Ananya"
                variant="secondary"
                compact
                onPress={() => assignTa(d.id, 'TA Ananya')}
              />
              <Button
                label="Assign TA Rohan"
                variant="ghost"
                compact
                onPress={() => assignTa(d.id, 'TA Rohan')}
              />
            </View>
          </Card>
        ))}
      </View>
    </View>
  );
}
