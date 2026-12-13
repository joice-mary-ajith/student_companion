const bcrypt = require('bcryptjs');

const demoHash = bcrypt.hashSync('campus2026', 8);

const users = [
  {
    id: 'stu-1',
    name: 'Aarav Mehta',
    initials: 'AM',
    email: 'aarav.mehta@campus.edu',
    rollNo: 'CS24B104',
    role: 'student',
    passwordHash: demoHash,
  },
  {
    id: 'tch-1',
    name: 'Prof. Nair',
    initials: 'PN',
    email: 'nair.cs@campus.edu',
    rollNo: 'FAC-CS-08',
    role: 'teacher',
    passwordHash: demoHash,
  },
  {
    id: 'adm-1',
    name: 'Campus Admin',
    initials: 'CA',
    email: 'ops.admin@campus.edu',
    rollNo: 'OPS-01',
    role: 'admin',
    passwordHash: demoHash,
  },
];

const lectures = [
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

const broadcasts = [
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

const assignments = [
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

const topics = [
  { id: 'top-1', code: 'CS-302', chapter: 'B+ Tree Indexing & Joins', mastery: 54, nextLevelUnlocked: false },
  { id: 'top-2', code: 'CS-204', chapter: 'Dynamic Programming on Trees', mastery: 61, nextLevelUnlocked: false },
  { id: 'top-3', code: 'MATH-214', chapter: 'Eigenvalues & Diagonalization', mastery: 68, nextLevelUnlocked: false },
  { id: 'top-4', code: 'EC-210', chapter: 'Sequential State Machines', mastery: 86, nextLevelUnlocked: true },
];

const questions = [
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

const attempts = [
  { id: 'att-1', code: 'CS-302', chapter: 'B+ Tree Indexing & Joins', score: 2, total: 4, timestamp: 'Yesterday' },
  { id: 'att-2', code: 'EC-210', chapter: 'Sequential State Machines', score: 4, total: 4, timestamp: '2 days ago' },
];

const doubts = [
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

module.exports = {
  users,
  lectures,
  broadcasts,
  assignments,
  topics,
  questions,
  attempts,
  doubts,
};
