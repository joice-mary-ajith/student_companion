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
import { useQuizLab } from './store';

export function QuizLabScreen({ role = 'student' }) {
  const { colors, radii } = useTheme();
  const { selectedSubject } = useAuth();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const { topics, questions, attempts, submitQuizAttempt, addQuestion } = useQuizLab();

  // Student quiz runner state
  const [activeTopicId, setActiveTopicId] = useState('top-1');
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Teacher builder state
  const [builderTopicId, setBuilderTopicId] = useState('top-1');
  const [prompt, setPrompt] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [correctIdx, setCorrectIdx] = useState(0);

  const filteredTopics = (
    selectedSubject === 'All Subjects'
      ? topics
      : topics.filter((t) => t.code === selectedSubject)
  ).slice().sort((a, b) => a.mastery - b.mastery);

  const activeTopic = topics.find((t) => t.id === activeTopicId) || topics[0];
  const topicQuestions = questions.filter((q) => q.topicId === activeTopic?.id);
  const currentQ = topicQuestions[qIndex];

  const startDrill = (topicId) => {
    setActiveTopicId(topicId);
    setQIndex(0);
    setSelectedOpt(null);
    setScore(0);
    setFinished(false);
  };

  const handleSelectOption = (idx) => {
    if (selectedOpt !== null || !currentQ) return;
    setSelectedOpt(idx);
    if (idx === currentQ.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (qIndex + 1 < topicQuestions.length) {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
    } else {
      setFinished(true);
      submitQuizAttempt({
        topicId: activeTopic.id,
        score,
        total: topicQuestions.length,
      });
    }
  };

  const handleAddQuestion = () => {
    if (!prompt.trim() || !optA.trim() || !optB.trim() || !optC.trim()) return;
    addQuestion({
      topicId: builderTopicId,
      prompt,
      options: [optA, optB, optC],
      correctIndex: correctIdx,
      explanation: 'Published by faculty.',
    });
    setPrompt('');
    setOptA('');
    setOptB('');
    setOptC('');
  };

  return (
    <View style={{ gap: 16 }}>
      <SectionHeader
        title={role === 'teacher' ? 'Quiz Builder & Class Mastery' : 'Quiz Lab · Topic Mastery'}
        subtitle={
          role === 'teacher'
            ? 'Author chapter MCQs and monitor weak-topic mastery across your courses'
            : 'Adaptive practice drills prioritized by your lowest chapter scores'
        }
        rightAction={
          <Badge
            label={role === 'teacher' ? `${questions.length} Questions` : `Score: ${score}`}
            tone="secondary"
          />
        }
      />

      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 16 }}>
        {/* Left Column: Student Drill Runner OR Teacher Question Builder */}
        <View style={{ flex: 1.3, gap: 16 }}>
          {role === 'student' ? (
            <Card style={{ gap: 12 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Badge label="Weak Topic Drill" tone="secondary" />
                <Text style={{ color: colors.onSurfaceVariant, fontSize: 12, fontWeight: '600' }}>
                  {activeTopic?.code} · {activeTopic?.chapter}
                </Text>
              </View>

              {topicQuestions.length === 0 ? (
                <Text style={{ color: colors.onSurfaceVariant, fontSize: 14 }}>
                  No questions yet for this chapter.
                </Text>
              ) : finished ? (
                <Card elevated style={{ gap: 10 }}>
                  <Badge
                    label={score / topicQuestions.length >= 0.7 ? 'Next Level Unlocked!' : 'Keep Practicing'}
                    tone={score / topicQuestions.length >= 0.7 ? 'success' : 'warning'}
                  />
                  <Text style={{ color: colors.onSurface, fontSize: 18, fontWeight: '700' }}>
                    Drill Complete: {score} / {topicQuestions.length}
                  </Text>
                  <Text style={{ color: colors.onSurfaceVariant, fontSize: 13 }}>
                    Your chapter mastery and revision queue have been updated.
                  </Text>
                  <Button
                    label="Retry Drill"
                    icon="refresh"
                    compact
                    onPress={() => startDrill(activeTopic.id)}
                  />
                </Card>
              ) : (
                <View style={{ gap: 10 }}>
                  <Text style={{ color: colors.onSurfaceVariant, fontSize: 12 }}>
                    Question {qIndex + 1} of {topicQuestions.length}
                  </Text>
                  <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
                    {currentQ.prompt}
                  </Text>
                  <View style={{ gap: 8 }}>
                    {currentQ.options.map((opt, idx) => {
                      const isPicked = selectedOpt === idx;
                      const isCorrect = idx === currentQ.correctIndex;
                      let bg = colors.surfaceContainerLow;
                      let border = colors.outlineVariant;
                      if (selectedOpt !== null) {
                        if (isCorrect) {
                          bg = colors.successContainer;
                          border = colors.success;
                        } else if (isPicked) {
                          bg = colors.errorContainer;
                          border = colors.error;
                        }
                      }
                      return (
                        <TouchableOpacity
                          key={idx}
                          onPress={() => handleSelectOption(idx)}
                          style={{
                            padding: 12,
                            borderRadius: radii.md,
                            backgroundColor: bg,
                            borderColor: border,
                            borderWidth: 1,
                          }}
                        >
                          <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '500' }}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {selectedOpt !== null ? (
                    <Card elevated style={{ gap: 8 }}>
                      <Text style={{ color: colors.onSurface, fontSize: 13 }}>
                        {currentQ.explanation}
                      </Text>
                      <Button
                        label={qIndex + 1 < topicQuestions.length ? 'Next Question' : 'Finish Drill'}
                        icon="arrow-forward"
                        compact
                        onPress={handleNext}
                      />
                    </Card>
                  ) : null}
                </View>
              )}
            </Card>
          ) : (
            <Card style={{ gap: 12 }}>
              <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
                Add Chapter Question
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {topics.map((t) => {
                  const active = builderTopicId === t.id;
                  return (
                    <TouchableOpacity
                      key={t.id}
                      onPress={() => setBuilderTopicId(t.id)}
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
                        {t.code}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <InputField
                label="Question Prompt"
                value={prompt}
                onChangeText={setPrompt}
                placeholder="Enter conceptual or problem-solving question..."
                multiline
              />
              <InputField label="Option A" value={optA} onChangeText={setOptA} placeholder="First option" />
              <InputField label="Option B" value={optB} onChangeText={setOptB} placeholder="Second option" />
              <InputField label="Option C" value={optC} onChangeText={setOptC} placeholder="Third option" />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ color: colors.onSurface, fontSize: 12, fontWeight: '600' }}>
                  Correct Option:
                </Text>
                {[0, 1, 2].map((idx) => (
                  <TouchableOpacity
                    key={idx}
                    onPress={() => setCorrectIdx(idx)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: radii.md,
                      backgroundColor:
                        correctIdx === idx ? colors.primary : colors.surfaceContainerLow,
                    }}
                  >
                    <Text
                      style={{
                        color: correctIdx === idx ? colors.onPrimary : colors.onSurface,
                        fontWeight: '700',
                      }}
                    >
                      {['A', 'B', 'C'][idx]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Button label="Publish Question" icon="add" onPress={handleAddQuestion} />
            </Card>
          )}
        </View>

        {/* Right Column: Chapter Mastery & Recent Attempts */}
        <View style={{ flex: 1, gap: 16 }}>
          <Card style={{ gap: 12 }}>
            <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
              Chapter mastery by subject
            </Text>
            {filteredTopics.map((t) => (
              <Card key={t.id} elevated style={{ padding: 12, gap: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Badge label={t.code} tone="primary" />
                  <Badge
                    label={t.nextLevelUnlocked ? 'Unlocked' : 'Revision Queue'}
                    tone={t.nextLevelUnlocked ? 'success' : 'warning'}
                  />
                </View>
                <Text style={{ color: colors.onSurface, fontSize: 14, fontWeight: '700' }}>
                  {t.chapter}
                </Text>
                <View
                  style={{
                    height: 8,
                    borderRadius: radii.full,
                    backgroundColor: colors.surfaceContainerHighest,
                    overflow: 'hidden',
                  }}
                >
                  <View
                    style={{
                      width: `${t.mastery}%`,
                      height: '100%',
                      backgroundColor: t.mastery < 70 ? colors.secondary : colors.success,
                    }}
                  />
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ color: colors.onSurfaceVariant, fontSize: 12 }}>
                    Mastery: {t.mastery}%
                  </Text>
                  {role === 'student' ? (
                    <Button
                      label="Start Drill"
                      variant="terracotta"
                      compact
                      onPress={() => startDrill(t.id)}
                    />
                  ) : null}
                </View>
              </Card>
            ))}
          </Card>

          <Card style={{ gap: 10 }}>
            <Text style={{ color: colors.onSurface, fontSize: 16, fontWeight: '700' }}>
              Recent attempts
            </Text>
            {attempts.map((a) => (
              <Card key={a.id} elevated style={{ padding: 10, gap: 2 }}>
                <Text style={{ color: colors.onSurface, fontSize: 13, fontWeight: '700' }}>
                  {a.code} · {a.chapter}
                </Text>
                <Text style={{ color: colors.onSurfaceVariant, fontSize: 12 }}>
                  Score: {a.score}/{a.total} · {a.timestamp}
                </Text>
              </Card>
            ))}
          </Card>
        </View>
      </View>
    </View>
  );
}
