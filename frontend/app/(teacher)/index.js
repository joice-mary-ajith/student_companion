import React from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/theme/ThemeContext';
import { Card, Badge, Button, SectionHeader } from '../../src/components/UIPrimitives';

export default function TeacherDashboard() {
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <View style={{ gap: 16 }}>
      <SectionHeader
        title="Faculty Overview · Prof. Nair"
        subtitle="Manage your lectures, grade submissions, publish chapter quizzes, and verify doubts"
        rightAction={<Badge label="TEACHER" tone="primary" />}
      />

      <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
        <Card style={{ flex: 1, minWidth: 220, gap: 6 }}>
          <Badge label="CS-302" tone="primary" />
          <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
            Pending Grading
          </Text>
          <Text style={{ color: colors.onSurfaceVariant, fontSize: 13 }}>
            14 assignment submissions awaiting review
          </Text>
          <Button
            label="Open Grading"
            variant="secondary"
            compact
            onPress={() => router.push('/(teacher)/assignments')}
          />
        </Card>

        <Card style={{ flex: 1, minWidth: 220, gap: 6 }}>
          <Badge label="Weak Topic Alert" tone="warning" />
          <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
            B+ Tree Indexing (54% avg)
          </Text>
          <Text style={{ color: colors.onSurfaceVariant, fontSize: 13 }}>
            Publish a remedial drill set for CS-302
          </Text>
          <Button
            label="Quiz Builder"
            variant="terracotta"
            compact
            onPress={() => router.push('/(teacher)/quiz-builder')}
          />
        </Card>

        <Card style={{ flex: 1, minWidth: 220, gap: 6 }}>
          <Badge label="Doubt Queue" tone="error" />
          <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
            3 Escalated Doubts
          </Text>
          <Text style={{ color: colors.onSurfaceVariant, fontSize: 13 }}>
            Students waiting for Faculty/TA verification
          </Text>
          <Button
            label="Answer Doubts"
            variant="primary"
            compact
            onPress={() => router.push('/(teacher)/doubt-board')}
          />
        </Card>
      </View>
    </View>
  );
}
