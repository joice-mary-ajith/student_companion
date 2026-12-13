import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from '../../core/AuthContext';
import { apiRequest } from '../../core/api';

const INITIAL_LECTURES = [
  {
    id: 'lec-1',
    code: 'CS-302',
    title: 'Database Systems · B+ Trees & Indexing',
    day: 'Fri, Nov 13',
    time: '09:30 AM – 10:45 AM',
    room: 'Hall D-305',
    instructor: 'Prof. Nair',
    status: 'Room Changed',
  },
  {
    id: 'lec-2',
    code: 'CS-204',
    title: 'Algorithms · Dynamic Programming on Trees',
    day: 'Fri, Nov 13',
    time: '11:15 AM – 12:30 PM',
    room: 'Lab C-102',
    instructor: 'Dr. Kulkarni',
    status: 'On Time',
  },
  {
    id: 'lec-3',
    code: 'MATH-214',
    title: 'Linear Algebra · Eigenvalues & Diagonalization',
    day: 'Fri, Nov 13',
    time: '02:00 PM – 03:15 PM',
    room: 'Room A-204',
    instructor: 'Prof. Iyer',
    status: 'On Time',
  },
  {
    id: 'lec-4',
    code: 'EC-210',
    title: 'Digital Logic · Sequential State Machines',
    day: 'Fri, Nov 13',
    time: '03:45 PM – 05:00 PM',
    room: 'Hall B-108',
    instructor: 'Dr. Menon',
    status: 'Completed',
  },
];

const INITIAL_BROADCASTS = [
  {
    id: 'br-1',
    code: 'CS-302',
    newRoom: 'Hall D-305',
    reason: 'AV maintenance in LH-101',
    requestedBy: 'Prof. Nair',
    timestamp: '12 mins ago',
    deliveredCount: 128,
    acknowledged: false,
  },
];

const INITIAL_ASSIGNMENTS = [
  {
    id: 'asg-1',
    code: 'CS-302',
    title: 'Query Optimizer Cost Model',
    dueLabel: 'Due in 4h',
    urgency: 'error',
    status: 'pending',
    submissionFile: null,
    scanStatus: 'idle',
    grade: null,
    feedback: '',
  },
  {
    id: 'asg-2',
    code: 'CS-204',
    title: 'DP on Trees Problem Set #4',
    dueLabel: 'Tomorrow, 11:59 PM',
    urgency: 'warning',
    status: 'pending',
    submissionFile: null,
    scanStatus: 'idle',
    grade: null,
    feedback: '',
  },
  {
    id: 'asg-3',
    code: 'MATH-214',
    title: 'Spectral Decomposition Worksheet',
    dueLabel: 'Submitted · Nov 11',
    urgency: 'success',
    status: 'submitted',
    submissionFile: 'spectral_solutions.pdf',
    scanStatus: 'verified',
    grade: null,
    feedback: '',
  },
  {
    id: 'asg-4',
    code: 'EC-210',
    title: 'FSM Verilog Simulation Lab',
    dueLabel: 'Graded · 94/100',
    urgency: 'success',
    status: 'graded',
    submissionFile: 'fsm_lab3.zip',
    scanStatus: 'verified',
    grade: '94/100',
    feedback: 'Clean state minimization and testbench coverage.',
  },
];

const TimetableAssignmentsContext = createContext(null);

export function TimetableAssignmentsProvider({ children }) {
  const { token } = useAuth();
  const [lectures, setLectures] = useState(INITIAL_LECTURES);
  const [broadcasts, setBroadcasts] = useState(INITIAL_BROADCASTS);
  const [assignments, setAssignments] = useState(INITIAL_ASSIGNMENTS);
  const [preferences, setPreferences] = useState({
    pushRoomChanges: true,
    emailDigest: true,
    smsUrgent: false,
  });

  useEffect(() => {
    if (!token) return;
    apiRequest('/timetable', { token })
      .then((d) => {
        if (d.lectures) setLectures(d.lectures);
        if (d.broadcasts) setBroadcasts(d.broadcasts);
      })
      .catch(() => {});
    apiRequest('/assignments', { token })
      .then((d) => {
        if (d.assignments) setAssignments(d.assignments);
      })
      .catch(() => {});
  }, [token]);

  const acknowledgeBroadcast = async (id) => {
    setBroadcasts((prev) =>
      prev.map((b) => (b.id === id ? { ...b, acknowledged: true } : b))
    );
    if (token) {
      apiRequest(`/timetable/broadcasts/${id}/ack`, { method: 'POST', token }).catch(() => {});
    }
  };

  const togglePreference = (key) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const broadcastRoomChange = async ({ code, newRoom, reason, requestedBy = 'Campus Admin' }) => {
    const cleanRoom = newRoom.trim();
    const cleanReason = reason.trim() || 'Schedule update';
    if (!cleanRoom) return;

    if (token) {
      try {
        const data = await apiRequest('/timetable/broadcast', {
          method: 'POST',
          token,
          body: { code, newRoom: cleanRoom, reason: cleanReason },
        });
        if (data.broadcast) setBroadcasts((prev) => [data.broadcast, ...prev]);
        if (data.lectures) setLectures(data.lectures);
        return;
      } catch {}
    }

    const newBroadcast = {
      id: `br-${Date.now()}`,
      code,
      newRoom: cleanRoom,
      reason: cleanReason,
      requestedBy,
      timestamp: 'Just now',
      deliveredCount: 142,
      acknowledged: false,
    };

    setBroadcasts((prev) => [newBroadcast, ...prev]);
    setLectures((prev) =>
      prev.map((lec) =>
        lec.code === code
          ? { ...lec, room: cleanRoom, status: 'Room Changed' }
          : lec
      )
    );
  };

  const addAssignment = async ({ code, title, dueLabel }) => {
    if (!title.trim()) return;
    if (token) {
      try {
        const data = await apiRequest('/assignments', {
          method: 'POST',
          token,
          body: { code, title, dueLabel },
        });
        if (data.assignment) {
          setAssignments((prev) => [data.assignment, ...prev]);
          return;
        }
      } catch {}
    }

    setAssignments((prev) => [
      {
        id: `asg-${Date.now()}`,
        code,
        title: title.trim(),
        dueLabel: dueLabel.trim() || 'Next Monday, 11:59 PM',
        urgency: 'warning',
        status: 'pending',
        submissionFile: null,
        scanStatus: 'idle',
        grade: null,
        feedback: '',
      },
      ...prev,
    ]);
  };

  const submitAssignmentWithScan = async (id, fileName) => {
    setAssignments((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, submissionFile: fileName, scanStatus: 'scanning' }
          : a
      )
    );

    if (token) {
      try {
        const data = await apiRequest(`/assignments/${id}/submit`, {
          method: 'POST',
          token,
          body: { fileName, sizeBytes: 2048 },
        });
        if (data.assignment) {
          setAssignments((prev) =>
            prev.map((a) => (a.id === id ? data.assignment : a))
          );
          return;
        }
      } catch (err) {
        if (err.status === 422) {
          setAssignments((prev) =>
            prev.map((a) =>
              a.id === id ? { ...a, scanStatus: 'blocked', urgency: 'error' } : a
            )
          );
          return;
        }
      }
    }

    const blocked = /\.(exe|bat|sh|js)$/i.test(fileName);
    setTimeout(() => {
      setAssignments((prev) =>
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                scanStatus: blocked ? 'blocked' : 'verified',
                status: blocked ? a.status : 'submitted',
                dueLabel: blocked ? a.dueLabel : 'Submitted · Just now',
                urgency: blocked ? 'error' : 'success',
              }
            : a
        )
      );
    }, 550);
  };

  const gradeSubmission = async (id, grade, feedback) => {
    if (!grade.trim()) return;
    if (token) {
      try {
        const data = await apiRequest(`/assignments/${id}/grade`, {
          method: 'POST',
          token,
          body: { grade, feedback },
        });
        if (data.assignment) {
          setAssignments((prev) =>
            prev.map((a) => (a.id === id ? data.assignment : a))
          );
          return;
        }
      } catch {}
    }

    setAssignments((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              status: 'graded',
              grade: grade.trim(),
              feedback: feedback.trim() || 'Reviewed by faculty.',
              dueLabel: `Graded · ${grade.trim()}`,
              urgency: 'success',
            }
          : a
      )
    );
  };

  return (
    <TimetableAssignmentsContext.Provider
      value={{
        lectures,
        broadcasts,
        assignments,
        preferences,
        acknowledgeBroadcast,
        togglePreference,
        broadcastRoomChange,
        addAssignment,
        submitAssignmentWithScan,
        gradeSubmission,
      }}
    >
      {children}
    </TimetableAssignmentsContext.Provider>
  );
}

export function useTimetableAssignments() {
  const ctx = useContext(TimetableAssignmentsContext);
  if (!ctx) {
    throw new Error('useTimetableAssignments must be used inside TimetableAssignmentsProvider');
  }
  return ctx;
}
