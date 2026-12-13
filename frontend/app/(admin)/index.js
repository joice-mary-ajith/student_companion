import React from 'react';
import { View, Text, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/theme/ThemeContext';
import { Card, Badge, Button, SectionHeader } from '../../src/components/UIPrimitives';

export default function AdminOperationsDashboard() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const router = useRouter();

  return (
    <View style={{ gap: 16 }}>
      <SectionHeader
        title="Campus Operations & Alerts"
        subtitle="Broadcast room changes, assign TAs to escalated doubts, and monitor exam-week pulse"
        rightAction={<Badge label="ADMIN" tone="secondary" />}
      />

      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 16 }}>
        <View style={{ flex: 1.2, gap: 16 }}>
          <Card style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
                Recent schedule broadcasts
              </Text>
              <Button
                label="New Broadcast"
                icon="campaign"
                compact
                onPress={() => router.push('/(admin)/broadcasts')}
              />
            </View>
            <Card elevated style={{ padding: 12, gap: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Badge label="CS-302" tone="primary" />
                <Badge label="Delivered" tone="success" />
              </View>
              <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '700', marginTop: 4 }}>
                Hall D-305 · AV maintenance
              </Text>
              <Text style={{ color: colors.onSurfaceVariant, fontSize: 12 }}>
                Requested by Prof. Nair · 128 students notified
              </Text>
            </Card>
          </Card>

          <Card style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
                TA escalations
              </Text>
              <Button
                label="Manage"
                variant="ghost"
                compact
                onPress={() => router.push('/(admin)/escalations')}
              />
            </View>
            <Card elevated style={{ padding: 12, gap: 6 }}>
              <Badge label="Needs TA" tone="warning" />
              <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '600' }}>
                How to check if a 3x3 matrix is defective? (MATH-214)
              </Text>
              <Button
                label="Assign TA Ananya"
                variant="secondary"
                compact
                onPress={() => router.push('/(admin)/escalations')}
              />
            </Card>
          </Card>
        </View>

        <View style={{ flex: 1, gap: 16 }}>
          <Card style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
                Exam-week pulse
              </Text>
              <Button
                label="Metrics"
                variant="ghost"
                compact
                onPress={() => router.push('/(admin)/pulse')}
              />
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Card elevated style={{ flex: 1, padding: 12 }}>
                <Text style={{ color: colors.onSurfaceVariant, fontSize: 11, fontWeight: '600' }}>
                  ACTIVE STUDENTS
                </Text>
                <Text style={{ color: colors.primary, fontSize: 22, fontWeight: '700', marginTop: 4 }}>
                  1,248
                </Text>
              </Card>
              <Card elevated style={{ flex: 1, padding: 12 }}>
                <Text style={{ color: colors.onSurfaceVariant, fontSize: 11, fontWeight: '600' }}>
                  ALERT LATENCY
                </Text>
                <Text style={{ color: colors.success, fontSize: 22, fontWeight: '700', marginTop: 4 }}>
                  42 ms
                </Text>
              </Card>
            </View>
          </Card>
        </View>
      </View>
    </View>
  );
}
