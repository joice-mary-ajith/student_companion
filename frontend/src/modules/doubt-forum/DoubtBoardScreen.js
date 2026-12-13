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
import { useDoubtForum } from './store';

const COURSE_CODES = ['CS-302', 'CS-204', 'MATH-214', 'EC-210'];

export function DoubtBoardScreen({ role = 'student' }) {
  const { colors, radii } = useTheme();
  const { selectedSubject, user } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const { doubts, postDoubt, postAnswer, escalateDoubt } = useDoubtForum();

  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(doubts[0]?.id || null);
  const [replyText, setReplyText] = useState('');

  // New doubt form
  const [newCode, setNewCode] = useState('CS-302');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');

  const filtered = doubts.filter((d) => {
    const matchSubject = selectedSubject === 'All Subjects' || d.code === selectedSubject;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      d.title.toLowerCase().includes(q) ||
      d.body.toLowerCase().includes(q) ||
      d.code.toLowerCase().includes(q);
    return matchSubject && matchQuery;
  });

  const activeDoubt =
    filtered.find((d) => d.id === selectedId) || filtered[0] || null;

  const handlePostDoubt = () => {
    if (!newTitle.trim() || !newBody.trim()) return;
    postDoubt({
      code: newCode,
      title: newTitle,
      body: newBody,
      author: user?.name || 'Aarav Mehta',
    });
    setNewTitle('');
    setNewBody('');
  };

  const handleReply = () => {
    if (!activeDoubt || !replyText.trim()) return;
    postAnswer({
      doubtId: activeDoubt.id,
      author: user?.name || (role === 'teacher' ? 'Prof. Nair' : 'Aarav Mehta'),
      role,
      text: replyText,
    });
    setReplyText('');
  };

  const statusBadge = (status) => {
    if (status === 'ta_verified') return { label: 'TA Verified', tone: 'success' };
    if (status === 'needs_ta') return { label: 'Needs TA', tone: 'warning' };
    return { label: 'Open', tone: 'neutral' };
  };

  return (
    <View style={{ gap: 16 }}>
      <SectionHeader
        title="Peer & TA Doubt Board"
        subtitle="Ask subject-tagged homework questions, share peer hints, or get Faculty/TA verification"
        rightAction={<Badge label={`${filtered.length} Threads`} tone="primary" />}
      />

      <InputField
        value={query}
        onChangeText={setQuery}
        placeholder="Search doubts by topic or keyword..."
        rightIcon="search"
      />

      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 16 }}>
        {/* Left: Thread List */}
        <View style={{ flex: 1, gap: 10 }}>
          {filtered.map((d) => {
            const isSelected = activeDoubt?.id === d.id;
            const badge = statusBadge(d.status);
            return (
              <TouchableOpacity
                key={d.id}
                onPress={() => setSelectedId(d.id)}
                activeOpacity={0.85}
              >
                <Card
                  elevated={!isSelected}
                  style={{
                    borderColor: isSelected ? colors.primary : colors.outlineVariant,
                    borderWidth: isSelected ? 2 : 1,
                    gap: 6,
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Badge label={d.code} tone="primary" />
                    <Badge label={badge.label} tone={badge.tone} />
                  </View>
                  <Text style={{ color: colors.onSurface, fontSize: 15, fontWeight: '700' }}>
                    {d.title}
                  </Text>
                  <Text style={{ color: colors.onSurfaceVariant, fontSize: 12 }}>
                    {d.author} · {d.answers.length} answers · {d.createdAt}
                  </Text>
                </Card>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Right: Active Thread + Post Doubt Form */}
        <View style={{ flex: 1.3, gap: 16 }}>
          {activeDoubt ? (
            <Card style={{ gap: 12 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Badge label={activeDoubt.code} tone="primary" />
                  <Badge
                    label={statusBadge(activeDoubt.status).label}
                    tone={statusBadge(activeDoubt.status).tone}
                  />
                  {activeDoubt.assignedTa ? (
                    <Badge label={activeDoubt.assignedTa} tone="secondary" />
                  ) : null}
                </View>
                {role === 'student' && activeDoubt.status === 'open' ? (
                  <Button
                    label="Escalate to TA"
                    variant="ghost"
                    compact
                    onPress={() => escalateDoubt(activeDoubt.id)}
                  />
                ) : null}
              </View>

              <Text style={{ color: colors.onSurface, fontSize: 18, fontWeight: '700' }}>
                {activeDoubt.title}
              </Text>
              <Text style={{ color: colors.onSurfaceVariant, fontSize: 14 }}>
                {activeDoubt.body}
              </Text>

              <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '700', marginTop: 6 }}>
                Answers & discussion ({activeDoubt.answers.length})
              </Text>
              {activeDoubt.answers.length === 0 ? (
                <Text style={{ color: colors.onSurfaceVariant, fontSize: 13 }}>
                  No answers yet. Be the first to help!
                </Text>
              ) : (
                activeDoubt.answers.map((ans) => (
                  <Card key={ans.id} elevated style={{ padding: 12, gap: 6 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={{ color: colors.onSurface, fontSize: 13, fontWeight: '700' }}>
                        {ans.author}
                      </Text>
                      {ans.verified ? (
                        <Badge label="Faculty / TA Verified" tone="success" />
                      ) : (
                        <Badge label="Peer Answer" tone="neutral" />
                      )}
                    </View>
                    <Text style={{ color: colors.onSurface, fontSize: 13 }}>{ans.text}</Text>
                  </Card>
                ))
              )}

              <InputField
                value={replyText}
                onChangeText={setReplyText}
                placeholder="Share a hint, counterexample, or step-by-step explanation..."
                multiline
              />
              <Button
                label={role === 'teacher' ? 'Post Verified Answer' : 'Post Reply'}
                icon="send"
                onPress={handleReply}
              />
            </Card>
          ) : null}

          {role === 'student' ? (
            <Card style={{ gap: 12 }}>
              <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
                Post a homework doubt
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
                label="Summary"
                value={newTitle}
                onChangeText={setNewTitle}
                placeholder="Short summary of your doubt"
              />
              {(() => {
                const words = newTitle
                  .toLowerCase()
                  .split(/\W+/)
                  .filter((w) => w.length >= 3 && !['the', 'and', 'for', 'with', 'how', 'why', 'what', 'does'].includes(w));
                if (words.length === 0) return null;
                const matches = doubts
                  .filter((d) => {
                    const text = `${d.title} ${d.body}`.toLowerCase();
                    return words.some((w) => text.includes(w));
                  })
                  .slice(0, 3);
                if (matches.length === 0) return null;
                return (
                  <Card elevated style={{ padding: 10, gap: 6, borderColor: colors.warning }}>
                    <Text style={{ color: colors.warning, fontSize: 12, fontWeight: '700' }}>
                      Similar doubts already posted — click to view before submitting:
                    </Text>
                    {matches.map((m) => (
                      <TouchableOpacity
                        key={m.id}
                        onPress={() => setSelectedId(m.id)}
                        style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}
                      >
                        <Text numberOfLines={1} style={{ color: colors.primary, fontSize: 12, fontWeight: '600', flex: 1 }}>
                          • [{m.code}] {m.title}
                        </Text>
                        <Badge label={m.status === 'ta_verified' ? 'TA Verified' : `${m.answers.length} ans`} tone={m.status === 'ta_verified' ? 'success' : 'neutral'} />
                      </TouchableOpacity>
                    ))}
                  </Card>
                );
              })()}
              <InputField
                label="Details"
                value={newBody}
                onChangeText={setNewBody}
                placeholder="Describe what you tried and where you got stuck..."
                multiline
              />
              <Button label="Submit Doubt" icon="add" onPress={handlePostDoubt} />
            </Card>
          ) : null}
        </View>
      </View>
    </View>
  );
}
