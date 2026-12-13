const mongoose = require('mongoose');
const { mongoUrl } = require('../config/env');

const TopicSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  code: String,
  chapter: String,
  mastery: Number,
  nextLevelUnlocked: Boolean,
});

const QuestionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  topicId: String,
  prompt: String,
  options: [String],
  correctIndex: Number,
  explanation: String,
});

const AttemptSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  code: String,
  chapter: String,
  score: Number,
  total: Number,
  timestamp: String,
  createdAt: { type: Date, default: Date.now },
});

const AnswerSchema = new mongoose.Schema({
  id: String,
  author: String,
  role: String,
  verified: Boolean,
  text: String,
  createdAt: String,
});

const DoubtSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  code: String,
  title: String,
  body: String,
  author: String,
  status: { type: String, default: 'open' },
  assignedTa: { type: String, default: null },
  createdAt: String,
  answers: [AnswerSchema],
});

const Topic = mongoose.model('Topic', TopicSchema);
const Question = mongoose.model('Question', QuestionSchema);
const Attempt = mongoose.model('Attempt', AttemptSchema);
const Doubt = mongoose.model('Doubt', DoubtSchema);

async function initMongo() {
  await mongoose.connect(mongoUrl);

  if ((await Topic.countDocuments()) === 0) {
    await Topic.insertMany([
      { id: 'top-1', code: 'CS-302', chapter: 'B+ Tree Indexing & Joins', mastery: 54, nextLevelUnlocked: false },
      { id: 'top-2', code: 'CS-204', chapter: 'Dynamic Programming on Trees', mastery: 61, nextLevelUnlocked: false },
      { id: 'top-3', code: 'MATH-214', chapter: 'Eigenvalues & Diagonalization', mastery: 68, nextLevelUnlocked: false },
      { id: 'top-4', code: 'EC-210', chapter: 'Sequential State Machines', mastery: 86, nextLevelUnlocked: true },
    ]);
  }

  if ((await Question.countDocuments()) === 0) {
    await Question.insertMany([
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
    ]);
  }

  if ((await Attempt.countDocuments()) === 0) {
    await Attempt.insertMany([
      { id: 'att-1', code: 'CS-302', chapter: 'B+ Tree Indexing & Joins', score: 2, total: 4, timestamp: 'Yesterday' },
      { id: 'att-2', code: 'EC-210', chapter: 'Sequential State Machines', score: 4, total: 4, timestamp: '2 days ago' },
    ]);
  }

  if ((await Doubt.countDocuments()) === 0) {
    await Doubt.insertMany([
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
    ]);
  }
}

module.exports = { mongoose, Topic, Question, Attempt, Doubt, initMongo };
