import React, { useState } from 'react';
import { View, Text, TouchableOpacity, useWindowDimensions } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useAuth } from '../../core/AuthContext';
import {
  Card,
  Badge,
  Button,
  InputField,
  SectionHeader,
} from '../../components/UIPrimitives';
import { useTimetableAssignments } from './store';

const COURSE_CODES = ['CS-302', 'CS-204', 'MATH-214', 'EC-210'];

export function AssignmentsScreen({ role = 'student' }) {
  const { colors, radii } = useTheme();
  const { selectedSubject } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const {
    assignments,
    addAssignment,
    submitAssignmentWithScan,
    gradeSubmission,
  } = useTimetableAssignments();

  const [newCode, setNewCode] = useState('CS-302');
  const [newTitle, setNewTitle] = useState('');
  const [newDue, setNewDue] = useState('');
  const [gradeInputs, setGradeInputs] = useState({});

  const filtered =
    selectedSubject === 'All Subjects'
      ? assignments
      : assignments.filter((a) => a.code === selectedSubject);

  const completedCount = assignments.filter((a) => a.status !== 'pending').length;
  const progressPct = Math.round((completedCount / Math.max(assignments.length, 1)) * 100);

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    addAssignment({ code: newCode, title: newTitle, dueLabel: newDue });
    setNewTitle('');
    setNewDue('');
  };

  return (
    <View style={{ gap: 16 }}>
      <SectionHeader
        title={role === 'teacher' ? 'Assignments & Grading' : 'Assignment Planner'}
        subtitle={
          role === 'teacher'
            ? 'Publish coursework and grade student submissions'
            : 'Track active coursework, Week 10 progress, and upload security scans'
        }
        rightAction={<Badge label={`${completedCount}/${assignments.length} Done`} tone="success" />}
      />

      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 16 }}>
        {/* Left: Active Coursework */}
        <View style={{ flex: 1.4, gap: 12 }}>
          <Card style={{ gap: 12 }}>
            <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
              Active coursework ({filtered.length})
            </Text>
            {filtered.map((item) => (
              <Card key={item.id} elevated style={{ padding: 14, gap: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Badge label={item.code} tone="primary" />
                  <Badge label={item.dueLabel} tone={item.urgency} />
                </View>

                <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700' }}>
                  {item.title}
                </Text>

                {item.submissionFile ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <Text style={{ color: colors.onSurfaceVariant, fontSize: 12 }}>
                      File: {item.submissionFile}
                    </Text>
                    <Badge
                      label={
                        item.scanStatus === 'scanning'
                          ? 'Security Scanning...'
                          : item.scanStatus === 'blocked'
                          ? 'Blocked (Unsafe File)'
                          : 'Scan Verified'
                      }
                      tone={
                        item.scanStatus === 'scanning'
                          ? 'warning'
                          : item.scanStatus === 'blocked'
                          ? 'error'
                          : 'success'
                      }
                    />
                  </View>
                ) : null}

                {item.feedback ? (
                  <Text style={{ color: colors.onSurfaceVariant, fontSize: 12 }}>
                    Faculty feedback: {item.feedback}
                  </Text>
                ) : null}

                {role === 'student' && item.status === 'pending' ? (
                  <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                    <Button
                      label="Upload PDF (Safe)"
                      icon="upload-file"
                      variant="primary"
                      compact
                      onPress={() =>
                        submitAssignmentWithScan(item.id, `${item.code.toLowerCase()}_solution.pdf`)
                      }
                    />
                    <Button
                      label="Test Unsafe .exe"
                      icon="security"
                      variant="ghost"
                      compact
                      onPress={() => submitAssignmentWithScan(item.id, 'payload.exe')}
                    />
                  </View>
                ) : null}

                {role === 'teacher' && item.status === 'submitted' ? (
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 4 }}>
                    <View style={{ flex: 1 }}>
                      <InputField
                        value={gradeInputs[item.id] || ''}
                        onChangeText={(txt) =>
                          setGradeInputs((prev) => ({ ...prev, [item.id]: txt }))
                        }
                        placeholder="Score e.g. 92/100"
                      />
                    </View>
                    <Button
                      label="Grade"
                      icon="check"
                      compact
                      onPress={() =>
                        gradeSubmission(
                          item.id,
                          gradeInputs[item.id] || '92/100',
                          'Well-structured solution.'
                        )
                      }
                    />
                  </View>
                ) : null}
              </Card>
            ))}
          </Card>
        </View>

        {/* Right: Progress + Add Assignment Form */}
        <View style={{ flex: 1, gap: 16 }}>
          <Card style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
                Week 10 progress
              </Text>
              <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '700' }}>
                {progressPct}%
              </Text>
            </View>
            <View
              style={{
                height: 10,
                borderRadius: radii.full,
                backgroundColor: colors.surfaceContainerHigh,
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  width: `${progressPct}%`,
                  height: '100%',
                  backgroundColor: colors.primary,
                }}
              />
            </View>
            <Text style={{ color: colors.onSurfaceVariant, fontSize: 12 }}>
              {completedCount} of {assignments.length} tasks submitted or graded
            </Text>
          </Card>

          <Card style={{ gap: 12 }}>
            <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
              {role === 'teacher' ? 'Publish assignment' : 'Add personal task'}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {COURSE_CODES.map((c) => {
                const active = newCode === c;
                return (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setNewCode(c)}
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
              label="Assignment Title"
              value={newTitle}
              onChangeText={setNewTitle}
              placeholder="e.g., Query Optimizer Cost Model"
            />
            <InputField
              label="Due Date"
              value={newDue}
              onChangeText={setNewDue}
              placeholder="e.g., Mon, 11:59 PM"
            />
            <Button
              label={role === 'teacher' ? 'Publish to Course' : 'Add Assignment'}
              icon="add"
              onPress={handleCreate}
            />
          </Card>
        </View>
      </View>
    </View>
  );
}
