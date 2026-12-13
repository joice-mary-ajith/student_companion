import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from '../../core/AuthContext';
import { apiRequest } from '../../core/api';

const INITIAL_TOPICS = [
  {
    id: 'top-1',
    code: 'CS-302',
    chapter: 'B+ Tree Indexing & Joins',
    mastery: 54,
    nextLevelUnlocked: false,
  },
  {
    id: 'top-2',
    code: 'CS-204',
    chapter: 'Dynamic Programming on Trees',
    mastery: 61,
    nextLevelUnlocked: false,
  },
  {
    id: 'top-3',
    code: 'MATH-214',
    chapter: 'Eigenvalues & Diagonalization',
    mastery: 68,
    nextLevelUnlocked: false,
  },
  {
    id: 'top-4',
    code: 'EC-210',
    chapter: 'Sequential State Machines',
    mastery: 86,
    nextLevelUnlocked: true,
  },
];

const INITIAL_QUESTIONS = [
  {
    id: 'q-1',
    topicId: 'top-1',
    prompt: 'What is the primary advantage of a B+ Tree over a standard B-Tree for range queries?',
    options: [
      'Eliminates tree height balancing',
      'All data pointers reside in linked leaf nodes',
      'Allows duplicate keys in internal nodes',
      'Requires zero disk I/O for inserts',
    ],
    correctIndex: 1,
    explanation: 'Linked leaf nodes let range scans traverse sequentially without revisiting internal nodes.',
  },
  {
    id: 'q-2',
    topicId: 'top-1',
    prompt: 'When a B+ Tree leaf node overflows, what happens to the split key?',
    options: [
      'It is removed from the tree',
      'A copy of the middle key is promoted to the parent',
      'The root is immediately deleted',
      'Only the left sibling is updated',
    ],
    correctIndex: 1,
    explanation: 'Leaf splits copy the separator key up so all search keys remain present in leaves.',
  },
  {
    id: 'q-3',
    topicId: 'top-2',
    prompt: 'In Tree DP, why do we typically compute child subtrees before the parent?',
    options: [
      'To avoid recursion stack frames',
      'Parent state transitions depend on aggregated child DP states',
      'Trees cannot be traversed top-down',
      'It reduces space complexity to O(1)',
    ],
    correctIndex: 1,
    explanation: 'Post-order DFS ensures child subtree solutions are ready when computing the parent.',
  },
  {
    id: 'q-4',
    topicId: 'top-3',
    prompt: 'An n×n matrix is diagonalizable if and only if it has:',
    options: [
      'Zero determinant',
      'n linearly independent eigenvectors',
      'All positive eigenvalues',
      'Symmetric entries only',
    ],
    correctIndex: 1,
    explanation: 'A full basis of n linearly independent eigenvectors is required to form P⁻¹AP = D.',
  },
];

const INITIAL_ATTEMPTS = [
  { id: 'att-1', code: 'CS-302', chapter: 'B+ Tree Indexing & Joins', score: 2, total: 4, timestamp: 'Yesterday' },
  { id: 'att-2', code: 'EC-210', chapter: 'Sequential State Machines', score: 4, total: 4, timestamp: '2 days ago' },
];

const QuizLabContext = createContext(null);

export function QuizLabProvider({ children }) {
  const { token } = useAuth();
  const [topics, setTopics] = useState(INITIAL_TOPICS);
  const [questions, setQuestions] = useState(INITIAL_QUESTIONS);
  const [attempts, setAttempts] = useState(INITIAL_ATTEMPTS);

  useEffect(() => {
    if (!token) return;
    apiRequest('/quizzes', { token })
      .then((d) => {
        if (d.topics) setTopics(d.topics);
        if (d.questions) setQuestions(d.questions);
        if (d.attempts) setAttempts(d.attempts);
      })
      .catch(() => {});
  }, [token]);

  const submitQuizAttempt = async ({ topicId, score, total }) => {
    const target = topics.find((t) => t.id === topicId);
    if (!target || total === 0) return;

    if (token) {
      try {
        const data = await apiRequest('/quizzes/attempt', {
          method: 'POST',
          token,
          body: { topicId, score, total },
        });
        if (data.topic) {
          setTopics((prev) => prev.map((t) => (t.id === topicId ? data.topic : t)));
        }
        if (data.attempt) {
          setAttempts((prev) => [data.attempt, ...prev]);
        }
        return;
      } catch {}
    }

    const pct = Math.round((score / total) * 100);
    setTopics((prev) =>
      prev.map((t) => {
        if (t.id !== topicId) return t;
        const updatedMastery = Math.min(100, Math.round(t.mastery * 0.5 + pct * 0.5));
        return {
          ...t,
          mastery: updatedMastery,
          nextLevelUnlocked: updatedMastery >= 70 || pct >= 70,
        };
      })
    );

    setAttempts((prev) => [
      {
        id: `att-${Date.now()}`,
        code: target.code,
        chapter: target.chapter,
        score,
        total,
        timestamp: 'Just now',
      },
      ...prev,
    ]);
  };

  const addQuestion = async ({ topicId, prompt, options, correctIndex, explanation }) => {
    if (!prompt.trim() || options.some((o) => !o.trim())) return;

    if (token) {
      try {
        const data = await apiRequest('/quizzes/questions', {
          method: 'POST',
          token,
          body: { topicId, prompt, options, correctIndex, explanation },
        });
        if (data.question) {
          setQuestions((prev) => [...prev, data.question]);
          return;
        }
      } catch {}
    }

    setQuestions((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}`,
        topicId,
        prompt: prompt.trim(),
        options: options.map((o) => o.trim()),
        correctIndex,
        explanation: explanation.trim() || 'Added by faculty.',
      },
    ]);
  };

  return (
    <QuizLabContext.Provider
      value={{
        topics,
        questions,
        attempts,
        submitQuizAttempt,
        addQuestion,
      }}
    >
      {children}
    </QuizLabContext.Provider>
  );
}

export function useQuizLab() {
  const ctx = useContext(QuizLabContext);
  if (!ctx) throw new Error('useQuizLab must be used inside QuizLabProvider');
  return ctx;
}
