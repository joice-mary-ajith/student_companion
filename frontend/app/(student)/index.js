import React, { useState } from 'react';
import { View, Text, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/theme/ThemeContext';
import { useAuth } from '../../src/core/AuthContext';
import {
  Card,
  Badge,
  Button,
  AlertBanner,
  SectionHeader,
} from '../../src/components/UIPrimitives';

const TODAY_LECTURES = [
  { id: '1', code: 'CS-302', title: 'Database Systems · B+ Trees', time: '09:30 AM', room: 'Hall D-305 (Moved)', status: 'Room Changed' },
  { id: '2', code: 'CS-204', title: 'Algorithms · Dynamic Programming', time: '11:15 AM', room: 'Lab C-102', status: 'On Time' },
  { id: '3', code: 'MATH-214', title: 'Linear Algebra · Eigenvalues', time: '02:00 PM', room: 'Room A-204', status: 'On Time' },
];

const WEAK_TOPICS = [
  { id: 'w1', code: 'CS-302', topic: 'B+ Tree Indexing & Joins', score: '54%', action: 'Drill' },
  { id: 'w2', code: 'CS-204', topic: 'Dynamic Programming on Trees', score: '61%', action: 'Drill' },
  { id: 'w3', code: 'MATH-214', topic: 'Eigenvalues & Diagonalization', score: '68%', action: 'Drill' },
];

export default function StudentDashboard() {
  const { colors } = useTheme();
  const { selectedSubject } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const router = useRouter();
  const [ackAlert, setAckAlert] = useState(false);

  const filterBySubject = (items) =>
    selectedSubject === 'All Subjects'
      ? items
      : items.filter((item) => item.code === selectedSubject);

  return (
    <View style={{ gap: 16 }}>
      <SectionHeader
        title="Friday, Nov 13 · Week 10"
        subtitle="Your unified schedule, weak-topic drills, deadlines, and doubt board"
        rightAction={
          <Button
            label="Ask a doubt"
            icon="add"
            compact
            onPress={() => router.push('/(student)/doubt-board')}
          />
        }
      />

      {!ackAlert ? (
        <AlertBanner
          title="Room Changed · CS-302 Database Systems"
          message="Moved from LH-101 to Hall D-305 due to AV maintenance (09:30 AM)."
          actionLabel="Acknowledge"
          onAction={() => setAckAlert(true)}
        />
      ) : null}

      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 16 }}>
        {/* Left Column */}
        <View style={{ flex: 1.3, gap: 16 }}>
          <Card style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
                Today's lectures
              </Text>
              <Button
                label="See all"
                variant="ghost"
                compact
                onPress={() => router.push('/(student)/timetable')}
              />
            </View>
            {filterBySubject(TODAY_LECTURES).map((lec) => (
              <Card key={lec.id} elevated style={{ padding: 12, gap: 6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Badge label={lec.code} tone="primary" />
                  <Badge
                    label={lec.status}
                    tone={lec.status === 'Room Changed' ? 'warning' : 'success'}
                  />
                </View>
                <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '700' }}>
                  {lec.title}
                </Text>
                <Text style={{ color: colors.onSurfaceVariant, fontSize: 12 }}>
                  {lec.time} · {lec.room}
                </Text>
              </Card>
            ))}
          </Card>

          <Card style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
                Weak-topic practice builder
              </Text>
              <Button
                label="Quiz Lab"
                variant="ghost"
                compact
                onPress={() => router.push('/(student)/quiz-lab')}
              />
            </View>
            {filterBySubject(WEAK_TOPICS).map((item) => (
              <Card
                key={item.id}
                elevated
                style={{
                  padding: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    <Badge label={item.code} tone="neutral" />
                    <Text style={{ color: colors.secondary, fontSize: 12, fontWeight: '700' }}>
                      Mastery {item.score}
                    </Text>
                  </View>
                  <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '600' }}>
                    {item.topic}
                  </Text>
                </View>
                <Button
                  label={item.action}
                  variant="terracotta"
                  compact
                  onPress={() => router.push('/(student)/quiz-lab')}
                />
              </Card>
            ))}
          </Card>
        </View>

        {/* Right Column */}
        <View style={{ flex: 1, gap: 16 }}>
          <Card style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
                Deadlines
              </Text>
              <Button
                label="Planner"
                variant="ghost"
                compact
                onPress={() => router.push('/(student)/assignments')}
              />
            </View>
            <Card elevated style={{ padding: 12, gap: 4 }}>
              <Badge label="Due in 4h" tone="error" />
              <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '700', marginTop: 4 }}>
                Query Optimizer Cost Model
              </Text>
              <Text style={{ color: colors.onSurfaceVariant, fontSize: 12 }}>
                CS-302 · PDF + SQL script upload
              </Text>
            </Card>
            <Card elevated style={{ padding: 12, gap: 4 }}>
              <Badge label="Tomorrow, 11:59 PM" tone="warning" />
              <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '700', marginTop: 4 }}>
                DP on Trees Problem Set #4
              </Text>
              <Text style={{ color: colors.onSurfaceVariant, fontSize: 12 }}>
                CS-204 · 3 problems remaining
              </Text>
            </Card>
          </Card>

          <Card style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
                Doubt forum
              </Text>
              <Button
                label="Open board"
                variant="ghost"
                compact
                onPress={() => router.push('/(student)/doubt-board')}
              />
            </View>
            <Card elevated style={{ padding: 12, gap: 4 }}>
              <Badge label="TA Verified" tone="success" />
              <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '600', marginTop: 4 }}>
                Why does Dijkstra fail with negative edge weights?
              </Text>
              <Text style={{ color: colors.onSurfaceVariant, fontSize: 12 }}>
                CS-204 · 4 answers · Answered by TA Ananya
              </Text>
            </Card>
            <Card elevated style={{ padding: 12, gap: 4 }}>
              <Badge label="Open" tone="neutral" />
              <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '600', marginTop: 4 }}>
                Difference between B+ Tree leaf split and internal split?
              </Text>
              <Text style={{ color: colors.onSurfaceVariant, fontSize: 12 }}>
                CS-302 · 2 answers
              </Text>
            </Card>
          </Card>
        </View>
      </View>
    </View>
  );
}
