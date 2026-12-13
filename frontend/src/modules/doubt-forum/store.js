import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from '../../core/AuthContext';
import { apiRequest } from '../../core/api';

const INITIAL_DOUBTS = [
  {
    id: 'dbt-1',
    code: 'CS-204',
    title: 'Why does Dijkstra fail with negative edge weights?',
    body: 'I understand greedy relaxation assumes shortest paths only grow, but can someone show a 3-node counterexample?',
    author: 'Aarav Mehta',
    status: 'ta_verified',
    assignedTa: 'TA Ananya',
    createdAt: '2h ago',
    answers: [
      {
        id: 'ans-1',
        author: 'TA Ananya',
        role: 'teacher',
        verified: true,
        text: 'Consider A->B (weight 4), A->C (weight 5), C->B (weight -3). Dijkstra pops B first with cost 4 and locks it before discovering A->C->B = 2.',
        createdAt: '1h ago',
      },
    ],
  },
  {
    id: 'dbt-2',
    code: 'CS-302',
    title: 'Difference between B+ Tree leaf split and internal split?',
    body: 'When splitting a leaf node, we copy the middle key up. Do we also copy on internal node splits?',
    author: 'Riya Sharma',
    status: 'open',
    assignedTa: null,
    createdAt: '45m ago',
    answers: [
      {
        id: 'ans-2',
        author: 'Kabir Verma',
        role: 'student',
        verified: false,
        text: 'For internal nodes, you push the middle key up (move it, not copy), just like a standard B-Tree.',
        createdAt: '20m ago',
      },
    ],
  },
  {
    id: 'dbt-3',
    code: 'MATH-214',
    title: 'How to check if a 3x3 matrix is defective?',
    body: 'If an eigenvalue has algebraic multiplicity 2, how do I quickly verify geometric multiplicity?',
    author: 'Dev Patel',
    status: 'needs_ta',
    assignedTa: null,
    createdAt: '15m ago',
    answers: [],
  },
];

const DoubtForumContext = createContext(null);

export function DoubtForumProvider({ children }) {
  const { token } = useAuth();
  const [doubts, setDoubts] = useState(INITIAL_DOUBTS);

  useEffect(() => {
    if (!token) return;
    apiRequest('/doubts', { token })
      .then((d) => {
        if (d.doubts) setDoubts(d.doubts);
      })
      .catch(() => {});
  }, [token]);

  const postDoubt = async ({ code, title, body, author = 'Aarav Mehta' }) => {
    if (!title.trim() || !body.trim()) return;

    if (token) {
      try {
        const data = await apiRequest('/doubts', {
          method: 'POST',
          token,
          body: { code, title, body },
        });
        if (data.doubt) {
          setDoubts((prev) => [data.doubt, ...prev]);
          return;
        }
      } catch {}
    }

    setDoubts((prev) => [
      {
        id: `dbt-${Date.now()}`,
        code,
        title: title.trim(),
        body: body.trim(),
        author,
        status: 'open',
        assignedTa: null,
        createdAt: 'Just now',
        answers: [],
      },
      ...prev,
    ]);
  };

  const postAnswer = async ({ doubtId, author, role, text }) => {
    if (!text.trim()) return;

    if (token) {
      try {
        const data = await apiRequest(`/doubts/${doubtId}/answers`, {
          method: 'POST',
          token,
          body: { text },
        });
        if (data.doubt) {
          setDoubts((prev) => prev.map((d) => (d.id === doubtId ? data.doubt : d)));
          return;
        }
      } catch {}
    }

    const isFaculty = role === 'teacher' || role === 'admin';
    setDoubts((prev) =>
      prev.map((d) => {
        if (d.id !== doubtId) return d;
        return {
          ...d,
          status: isFaculty ? 'ta_verified' : d.status,
          answers: [
            ...d.answers,
            {
              id: `ans-${Date.now()}`,
              author: author || (isFaculty ? 'Prof. Nair' : 'Aarav Mehta'),
              role,
              verified: isFaculty,
              text: text.trim(),
              createdAt: 'Just now',
            },
          ],
        };
      })
    );
  };

  const escalateDoubt = async (doubtId) => {
    setDoubts((prev) =>
      prev.map((d) => (d.id === doubtId ? { ...d, status: 'needs_ta' } : d))
    );
    if (token) {
      apiRequest(`/doubts/${doubtId}/escalate`, { method: 'POST', token }).catch(() => {});
    }
  };

  const assignTa = async (doubtId, taName = 'TA Ananya') => {
    setDoubts((prev) =>
      prev.map((d) =>
        d.id === doubtId ? { ...d, assignedTa: taName, status: 'needs_ta' } : d
      )
    );
    if (token) {
      apiRequest(`/doubts/${doubtId}/assign-ta`, {
        method: 'POST',
        token,
        body: { taName },
      }).catch(() => {});
    }
  };

  return (
    <DoubtForumContext.Provider
      value={{ doubts, postDoubt, postAnswer, escalateDoubt, assignTa }}
    >
      {children}
    </DoubtForumContext.Provider>
  );
}

export function useDoubtForum() {
  const ctx = useContext(DoubtForumContext);
  if (!ctx) throw new Error('useDoubtForum must be used inside DoubtForumProvider');
  return ctx;
}
