/**
 * SAMPLE DATA — for interface development only.
 *
 * Everything here is invented fixture data used when `VITE_USE_MOCK_API` is
 * true, so the interface can be built before the FastAPI backend exists.
 *
 * - These numbers are NOT a learner's real mastery and are not produced by any
 *   model. The UI labels mock-backed screens so this is never mistaken for real
 *   analytics (Documents/06_AI_Guardrails.docx, Documents/10_Feature_Specs.docx).
 * - Hidden test cases are intentionally absent: the fixtures carry only the
 *   metadata a learner is allowed to see.
 */

import type {
  AnalyticsSummary,
  AuthUser,
  LearningPathDetail,
  LearningPathItem,
  LearningPathItemStatus,
  LearningPathSummary,
  Question,
  Recommendation,
  Skill,
  SkillGraph,
  SkillMastery,
  Submission,
} from '@/types/domain';

/* ------------------------------------------------------------------ */
/* Identity                                                            */
/* ------------------------------------------------------------------ */

export const mockUser: AuthUser = {
  id: '9f1c2a44-0f7e-4a4e-9b3f-1e6b2c7d8a01',
  email: 'alex.rivera@example.com',
  username: 'alexrivera',
  isActive: true,
  createdAt: '2026-09-02T09:12:00Z',
  profile: {
    displayName: 'Alex Rivera',
    experienceLevel: 'some_experience',
    learningGoal: 'Build interview-ready DSA fundamentals',
    preferredLanguage: 'python',
  },
};

/* ------------------------------------------------------------------ */
/* Skill catalogue                                                     */
/* ------------------------------------------------------------------ */

export const mockSkills: Skill[] = [
  {
    id: 'programming-fundamentals',
    slug: 'programming-fundamentals',
    name: 'Programming Fundamentals',
    description: 'Program structure, syntax, compiling and running code, and how a program executes.',
    category: 'Foundations',
    difficultyLevel: 'beginner',
    prerequisiteIds: [],
  },
  {
    id: 'variables-and-types',
    slug: 'variables-and-types',
    name: 'Variables and Types',
    description: 'Values, types, scope, mutability, and the difference between value and reference semantics.',
    category: 'Foundations',
    difficultyLevel: 'beginner',
    prerequisiteIds: ['programming-fundamentals'],
  },
  {
    id: 'control-flow',
    slug: 'control-flow',
    name: 'Control Flow',
    description: 'Conditionals, loops, early exit, and reasoning about which branch a program takes.',
    category: 'Foundations',
    difficultyLevel: 'beginner',
    prerequisiteIds: ['variables-and-types'],
  },
  {
    id: 'functions',
    slug: 'functions',
    name: 'Functions and Parameters',
    description: 'Decomposition, parameters, return values, and reasoning about call stacks.',
    category: 'Foundations',
    difficultyLevel: 'beginner',
    prerequisiteIds: ['control-flow'],
  },
  {
    id: 'complexity-analysis',
    slug: 'complexity-analysis',
    name: 'Complexity Analysis',
    description: 'Counting operations, asymptotic growth, and comparing approaches by cost rather than habit.',
    category: 'Foundations',
    difficultyLevel: 'intermediate',
    prerequisiteIds: ['functions'],
  },
  {
    id: 'arrays',
    slug: 'arrays',
    name: 'Arrays',
    description: 'Contiguous storage, indexing, traversal, in-place updates, and two-pointer patterns.',
    category: 'Linear Structures',
    difficultyLevel: 'beginner',
    prerequisiteIds: ['control-flow'],
  },
  {
    id: 'strings',
    slug: 'strings',
    name: 'Strings',
    description: 'Character sequences, immutability, encoding, and common string manipulation patterns.',
    category: 'Linear Structures',
    difficultyLevel: 'beginner',
    prerequisiteIds: ['arrays'],
  },
  {
    id: 'hashing',
    slug: 'hashing',
    name: 'Hash Maps and Sets',
    description: 'Key-value lookup, collision handling at a high level, and trading memory for time.',
    category: 'Linear Structures',
    difficultyLevel: 'intermediate',
    prerequisiteIds: ['arrays'],
  },
  {
    id: 'linked-lists',
    slug: 'linked-lists',
    name: 'Linked Lists',
    description: 'Node-based storage, pointer manipulation, and why insertion cost differs from arrays.',
    category: 'Linear Structures',
    difficultyLevel: 'intermediate',
    prerequisiteIds: ['arrays'],
  },
  {
    id: 'stacks',
    slug: 'stacks',
    name: 'Stacks',
    description: 'Last-in-first-out behaviour, balanced-symbol problems, and call-stack intuition.',
    category: 'Linear Structures',
    difficultyLevel: 'intermediate',
    prerequisiteIds: ['arrays', 'linked-lists'],
  },
  {
    id: 'queues',
    slug: 'queues',
    name: 'Queues and Deques',
    description: 'First-in-first-out behaviour, circular buffers, and the basis for breadth-first search.',
    category: 'Linear Structures',
    difficultyLevel: 'intermediate',
    prerequisiteIds: ['linked-lists'],
  },
  {
    id: 'recursion',
    slug: 'recursion',
    name: 'Recursion',
    description: 'Base cases, recursive cases, recursion depth, and translating loops into recursion.',
    category: 'Problem Solving',
    difficultyLevel: 'intermediate',
    prerequisiteIds: ['functions'],
  },
  {
    id: 'sorting',
    slug: 'sorting',
    name: 'Sorting',
    description: 'Comparison sorting, stability, and choosing a sort based on constraints.',
    category: 'Algorithms',
    difficultyLevel: 'intermediate',
    prerequisiteIds: ['arrays', 'complexity-analysis'],
  },
  {
    id: 'binary-search',
    slug: 'binary-search',
    name: 'Binary Search',
    description: 'Monotonic predicates, search-space halving, and the boundary bugs that follow.',
    category: 'Algorithms',
    difficultyLevel: 'intermediate',
    prerequisiteIds: ['arrays', 'complexity-analysis'],
  },
  {
    id: 'trees',
    slug: 'trees',
    name: 'Trees',
    description: 'Hierarchical structure, traversal orders, and recursive structural reasoning.',
    category: 'Non-linear Structures',
    difficultyLevel: 'advanced',
    prerequisiteIds: ['recursion', 'queues'],
  },
  {
    id: 'bst',
    slug: 'bst',
    name: 'Binary Search Trees',
    description: 'Ordered trees, search invariants, and the cost of an unbalanced tree.',
    category: 'Non-linear Structures',
    difficultyLevel: 'advanced',
    prerequisiteIds: ['trees', 'binary-search'],
  },
  {
    id: 'heaps',
    slug: 'heaps',
    name: 'Heaps and Priority Queues',
    description: 'Partial ordering, top-k problems, and heap-backed scheduling.',
    category: 'Non-linear Structures',
    difficultyLevel: 'advanced',
    prerequisiteIds: ['trees'],
  },
  {
    id: 'graphs',
    slug: 'graphs',
    name: 'Graphs',
    description: 'Vertices, edges, directed and weighted graphs, and adjacency representations.',
    category: 'Non-linear Structures',
    difficultyLevel: 'advanced',
    prerequisiteIds: ['hashing', 'queues'],
  },
  {
    id: 'bfs-dfs',
    slug: 'bfs-dfs',
    name: 'Graph Traversal',
    description: 'Breadth-first and depth-first search, visited sets, and reachability reasoning.',
    category: 'Algorithms',
    difficultyLevel: 'advanced',
    prerequisiteIds: ['graphs', 'recursion'],
  },
  {
    id: 'greedy',
    slug: 'greedy',
    name: 'Greedy Algorithms',
    description: 'Local choices that stay optimal, exchange arguments, and when greediness fails.',
    category: 'Algorithms',
    difficultyLevel: 'advanced',
    prerequisiteIds: ['sorting'],
  },
  {
    id: 'dynamic-programming',
    slug: 'dynamic-programming',
    name: 'Dynamic Programming',
    description: 'Overlapping subproblems, memoisation, tabulation, and state design.',
    category: 'Algorithms',
    difficultyLevel: 'advanced',
    prerequisiteIds: ['recursion', 'complexity-analysis'],
  },
  {
    id: 'backtracking',
    slug: 'backtracking',
    name: 'Backtracking',
    description: 'Systematic search with undo, pruning, and constraint propagation.',
    category: 'Problem Solving',
    difficultyLevel: 'advanced',
    prerequisiteIds: ['recursion', 'trees'],
  },
];

function skillById(id: string): Skill {
  const skill = mockSkills.find((candidate) => candidate.id === id);
  if (!skill) throw new Error(`Mock fixture error: unknown skill "${id}"`);
  return skill;
}

export const mockSkillGraph: SkillGraph = {
  nodes: mockSkills.map((skill) => ({
    id: skill.id,
    slug: skill.slug,
    name: skill.name,
    category: skill.category,
    difficultyLevel: skill.difficultyLevel,
  })),
  edges: mockSkills.flatMap((skill) =>
    skill.prerequisiteIds.map((prerequisiteId) => ({
      id: `${prerequisiteId}->${skill.id}`,
      source: prerequisiteId,
      target: skill.id,
      relationshipType: 'requires' as const,
    })),
  ),
};

/* ------------------------------------------------------------------ */
/* Mastery (fixture values, not model output)                           */
/* ------------------------------------------------------------------ */

type MasterySeed = [probability: number, confidence: number, evidence: number];

const masterySeeds: Record<string, MasterySeed> = {
  'programming-fundamentals': [0.92, 0.88, 24],
  'variables-and-types': [0.88, 0.84, 21],
  'control-flow': [0.81, 0.79, 18],
  functions: [0.74, 0.72, 15],
  'complexity-analysis': [0.52, 0.55, 8],
  arrays: [0.79, 0.8, 22],
  strings: [0.71, 0.7, 14],
  hashing: [0.63, 0.6, 9],
  'linked-lists': [0.58, 0.57, 7],
  stacks: [0.41, 0.48, 5],
  queues: [0.36, 0.42, 4],
  recursion: [0.44, 0.5, 6],
  sorting: [0.67, 0.64, 11],
  'binary-search': [0.55, 0.58, 6],
  trees: [0.28, 0.38, 3],
  bst: [0.2, 0.3, 2],
  heaps: [0.12, 0.22, 1],
  graphs: [0.18, 0.26, 2],
  'bfs-dfs': [0.1, 0.18, 1],
  greedy: [0, 0.1, 0],
  'dynamic-programming': [0, 0.1, 0],
  backtracking: [0, 0.1, 0],
};

export const mockMastery: SkillMastery[] = mockSkills.map((skill) => {
  const [probability, confidence, evidence] = masterySeeds[skill.id] ?? [0, 0.1, 0];
  return {
    skillId: skill.id,
    skillName: skill.name,
    skillSlug: skill.slug,
    category: skill.category,
    masteryProbability: probability,
    confidence,
    evidenceCount: evidence,
    modelVersion: 'bkt-0.1.0-demo',
    updatedAt: '2026-11-27T18:40:00Z',
  };
});

/* ------------------------------------------------------------------ */
/* Learning paths                                                      */
/* ------------------------------------------------------------------ */

function buildItems(
  pathId: string,
  skillIds: string[],
  completedCount: number,
  lockedSkillIds: string[] = [],
): LearningPathItem[] {
  return skillIds.map((skillId, index) => {
    let status: LearningPathItemStatus = 'available';
    // Locked is decided by prerequisite evidence in the backend; the fixtures
    // mark items whose prerequisites are still weak so the locked state is
    // visible in the interface.
    if (lockedSkillIds.includes(skillId)) status = 'locked';
    else if (index < completedCount) status = 'completed';
    else if (index === completedCount) status = 'in_progress';

    return {
      id: `${pathId}-item-${index + 1}`,
      pathId,
      skillId,
      position: index + 1,
      isRequired: true,
      status,
      skill: skillById(skillId),
    };
  });
}

const pythonFoundationsSkills = [
  'programming-fundamentals',
  'variables-and-types',
  'control-flow',
  'functions',
  'arrays',
  'strings',
];

const dsaCoreSkills = [
  'arrays',
  'strings',
  'hashing',
  'linked-lists',
  'stacks',
  'queues',
  'recursion',
  'sorting',
  'binary-search',
  'trees',
];

const graphAlgorithmsSkills = ['graphs', 'bfs-dfs', 'backtracking'];

export const mockLearningPathDetails: LearningPathDetail[] = [
  {
    id: 'path-python-foundations',
    title: 'Python Foundations',
    description:
      'Build a reliable base in Python: how programs execute, how data is represented, and how to structure logic before touching data structures.',
    domain: 'Programming Fundamentals',
    difficultyLevel: 'beginner',
    isPublished: true,
    skillCount: pythonFoundationsSkills.length,
    estimatedHours: 5,
    progress: 4 / pythonFoundationsSkills.length,
    items: buildItems('path-python-foundations', pythonFoundationsSkills, 4),
  },
  {
    id: 'path-dsa-core',
    title: 'DSA Core: Arrays to Trees',
    description:
      'The prerequisite spine of the skill graph — linear structures, recursion, sorting, and search, ending at tree traversal.',
    domain: 'Data Structures and Algorithms',
    difficultyLevel: 'intermediate',
    isPublished: true,
    skillCount: dsaCoreSkills.length,
    estimatedHours: 12,
    progress: 3 / dsaCoreSkills.length,
    // Trees needs recursion and queues to be secure; the fixture keeps it locked.
    items: buildItems('path-dsa-core', dsaCoreSkills, 3, ['trees']),
  },
  {
    id: 'path-graph-algorithms',
    title: 'Graph Algorithms',
    description:
      'Reachability, traversal order, and systematic search. Locked until the queue and recursion prerequisites are secure.',
    domain: 'Data Structures and Algorithms',
    difficultyLevel: 'advanced',
    isPublished: true,
    skillCount: graphAlgorithmsSkills.length,
    estimatedHours: 4,
    progress: 0,
    // Backtracking depends on trees, which is locked in DSA Core.
    items: buildItems('path-graph-algorithms', graphAlgorithmsSkills, 0, ['backtracking']),
  },
];

export const mockLearningPaths: LearningPathSummary[] = mockLearningPathDetails.map(
  ({ items: _items, ...summary }) => summary,
);

/* ------------------------------------------------------------------ */
/* Questions                                                           */
/* ------------------------------------------------------------------ */

export const mockQuestions: Question[] = [
  {
    id: 'q-two-sum',
    slug: 'two-sum',
    title: 'Two Sum',
    statement:
      'Given an array of integers and a target value, return the indices of the two numbers that add up to the target.\n\nEach input has exactly one solution, and you may not use the same element twice. Return the indices in any order.',
    difficulty: 'easy',
    supportedLanguages: ['cpp', 'java', 'python'],
    starterCode: {
      cpp: '#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your solution here\n        return {};\n    }\n};',
      java: 'class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution here\n        return new int[] {};\n    }\n}',
      python: 'class Solution:\n    def two_sum(self, nums: list[int], target: int) -> list[int]:\n        # Write your solution here\n        return []',
    },
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      'Exactly one valid answer exists',
    ],
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9.' },
      { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]' },
    ],
    isPublished: true,
    skillIds: ['arrays', 'hashing'],
    topic: 'Arrays',
  },
  {
    id: 'q-valid-parentheses',
    slug: 'valid-parentheses',
    title: 'Valid Parentheses',
    statement:
      'Given a string containing only the characters ( ) { } [ ], determine whether the brackets are correctly opened and closed in the right order.\n\nEvery opening bracket must be closed by the same type of bracket, in the correct order.',
    difficulty: 'easy',
    supportedLanguages: ['cpp', 'java', 'python'],
    starterCode: {
      cpp: '#include <string>\nusing namespace std;\n\nclass Solution {\npublic:\n    bool isValid(string s) {\n        // Write your solution here\n        return false;\n    }\n};',
      java: 'class Solution {\n    public boolean isValid(String s) {\n        // Write your solution here\n        return false;\n    }\n}',
      python: 'class Solution:\n    def is_valid(self, s: str) -> bool:\n        # Write your solution here\n        return False',
    },
    constraints: ['1 <= s.length <= 10^4', 's consists only of bracket characters'],
    examples: [
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' },
      { input: 's = "([)]"', output: 'false' },
    ],
    isPublished: true,
    skillIds: ['stacks', 'strings'],
    topic: 'Stacks',
  },
  {
    id: 'q-merge-intervals',
    slug: 'merge-intervals',
    title: 'Merge Intervals',
    statement:
      'Given a collection of intervals, merge every pair that overlaps and return the resulting set of non-overlapping intervals.\n\nThe result must cover exactly the same ranges as the input.',
    difficulty: 'medium',
    supportedLanguages: ['cpp', 'java', 'python'],
    starterCode: {
      cpp: '#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<vector<int>> merge(vector<vector<int>>& intervals) {\n        // Write your solution here\n        return {};\n    }\n};',
      java: 'import java.util.*;\n\nclass Solution {\n    public int[][] merge(int[][] intervals) {\n        // Write your solution here\n        return new int[][] {};\n    }\n}',
      python: 'class Solution:\n    def merge(self, intervals: list[list[int]]) -> list[list[int]]:\n        # Write your solution here\n        return []',
    },
    constraints: ['1 <= intervals.length <= 10^4', 'intervals[i].length == 2', 'start <= end for every interval'],
    examples: [
      { input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]' },
      { input: 'intervals = [[1,4],[4,5]]', output: '[[1,5]]', explanation: 'Touching intervals are merged.' },
    ],
    isPublished: true,
    skillIds: ['sorting', 'arrays'],
    topic: 'Sorting',
  },
  {
    id: 'q-course-schedule',
    slug: 'course-schedule',
    title: 'Course Schedule',
    statement:
      'You are given a number of courses and a list of prerequisite pairs where pair [a, b] means course b must be taken before course a.\n\nDetermine whether it is possible to finish every course. Return false if the prerequisites form a cycle.',
    difficulty: 'hard',
    supportedLanguages: ['cpp', 'java', 'python'],
    starterCode: {
      cpp: '#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {\n        // Write your solution here\n        return false;\n    }\n};',
      java: 'import java.util.*;\n\nclass Solution {\n    public boolean canFinish(int numCourses, int[][] prerequisites) {\n        // Write your solution here\n        return false;\n    }\n}',
      python: 'class Solution:\n    def can_finish(self, num_courses: int, prerequisites: list[list[int]]) -> bool:\n        # Write your solution here\n        return False',
    },
    constraints: ['1 <= numCourses <= 2000', '0 <= prerequisites.length <= 5000', 'Prerequisite pairs are unique'],
    examples: [
      { input: 'numCourses = 2, prerequisites = [[1,0]]', output: 'true' },
      { input: 'numCourses = 2, prerequisites = [[1,0],[0,1]]', output: 'false', explanation: 'The two courses depend on each other.' },
    ],
    isPublished: true,
    skillIds: ['graphs', 'bfs-dfs'],
    topic: 'Graphs',
  },
];

/* ------------------------------------------------------------------ */
/* Submission history                                                  */
/* ------------------------------------------------------------------ */

export const mockSubmissions: Submission[] = [
  {
    id: 'sub-1042',
    questionId: 'q-two-sum',
    questionTitle: 'Two Sum',
    language: 'python',
    status: 'passed',
    submittedAt: '2026-11-27T18:22:00Z',
    executionTimeMs: 48,
    result: {
      passedCount: 12,
      totalCount: 12,
      verdictMessage: 'All tests passed.',
      output: { stdout: '', stderr: '' },
      tests: [
        { testCaseId: 'tc-1', isHidden: false, passed: true, executionTimeMs: 41 },
        { testCaseId: 'tc-2', isHidden: false, passed: true, executionTimeMs: 44 },
        { testCaseId: 'tc-3', isHidden: true, passed: true, executionTimeMs: 48 },
      ],
    },
  },
  {
    id: 'sub-1041',
    questionId: 'q-valid-parentheses',
    questionTitle: 'Valid Parentheses',
    language: 'python',
    status: 'failed',
    submittedAt: '2026-11-26T20:05:00Z',
    executionTimeMs: 36,
    result: {
      passedCount: 7,
      totalCount: 10,
      verdictMessage: '3 tests failed. Check how you handle nested brackets.',
      output: { stdout: '', stderr: '' },
      tests: [
        { testCaseId: 'tc-1', isHidden: false, passed: true, executionTimeMs: 30 },
        { testCaseId: 'tc-2', isHidden: true, passed: false, executionTimeMs: 36, errorType: 'assertion_failed', safeMessage: 'Expected true, received false.' },
      ],
    },
  },
  {
    id: 'sub-1038',
    questionId: 'q-merge-intervals',
    questionTitle: 'Merge Intervals',
    language: 'java',
    status: 'error',
    submittedAt: '2026-11-24T16:47:00Z',
    executionTimeMs: 12,
    result: {
      passedCount: 0,
      totalCount: 9,
      verdictMessage: 'Compilation failed.',
      output: { stdout: '', stderr: 'Solution.java:12: error: \';\' expected\n        return new int[][] {}\n                            ^' },
      tests: [],
    },
  },
  {
    id: 'sub-1035',
    questionId: 'q-two-sum',
    questionTitle: 'Two Sum',
    language: 'cpp',
    status: 'timeout',
    submittedAt: '2026-11-23T11:30:00Z',
    executionTimeMs: 2000,
    result: {
      passedCount: 4,
      totalCount: 12,
      verdictMessage: 'Execution exceeded the 2000 ms limit.',
      output: { stdout: '', stderr: 'Process terminated after 2000 ms (timeout).' },
      tests: [],
    },
  },
];

/* ------------------------------------------------------------------ */
/* Recommendations                                                     */
/* ------------------------------------------------------------------ */

export const mockRecommendations: Recommendation[] = [
  {
    id: 'rec-01',
    skillId: 'stacks',
    skillName: 'Stacks',
    skillSlug: 'stacks',
    questionId: 'q-valid-parentheses',
    questionTitle: 'Valid Parentheses',
    reasonCode: 'prerequisite_gap',
    reasonText:
      'Stacks is a prerequisite for Queues and Graph Traversal, where your mastery is still low. Practising it now prevents the gap from blocking both.',
    score: 0.93,
    status: 'pending',
    createdAt: '2026-11-28T09:00:00Z',
  },
  {
    id: 'rec-02',
    skillId: 'hashing',
    skillName: 'Hash Maps and Sets',
    skillSlug: 'hashing',
    questionId: 'q-two-sum',
    questionTitle: 'Two Sum',
    reasonCode: 'reinforce_weak_skill',
    reasonText:
      'Your last three hashing submissions needed a second attempt. A short reinforcement set is likely to stabilise this concept.',
    score: 0.88,
    status: 'pending',
    createdAt: '2026-11-27T18:45:00Z',
  },
  {
    id: 'rec-03',
    skillId: 'queues',
    skillName: 'Queues and Deques',
    skillSlug: 'queues',
    reasonCode: 'next_in_path',
    reasonText: 'Next in DSA Core: Arrays to Trees. Both prerequisites are already above the mastery threshold.',
    score: 0.81,
    status: 'pending',
    createdAt: '2026-11-26T10:15:00Z',
  },
  {
    id: 'rec-04',
    skillId: 'recursion',
    skillName: 'Recursion',
    skillSlug: 'recursion',
    reasonCode: 'spaced_review',
    reasonText:
      'Recursion was practised nine days ago and its estimate has drifted down. A short review would refresh it before Trees.',
    score: 0.74,
    status: 'accepted',
    createdAt: '2026-11-22T14:20:00Z',
  },
];

/* ------------------------------------------------------------------ */
/* Analytics                                                           */
/* ------------------------------------------------------------------ */

export const mockAnalytics: AnalyticsSummary = {
  totals: {
    problemsAttempted: 42,
    problemsSolved: 27,
    submissions: 96,
    skillsTracked: 19,
    skillsMastered: 3,
    currentStreakDays: 6,
    studyMinutes: 980,
  },
  masteryGoal: 0.8,
  learningTime: [
    { label: 'W1', minutes: 95 },
    { label: 'W2', minutes: 120 },
    { label: 'W3', minutes: 80 },
    { label: 'W4', minutes: 140 },
    { label: 'W5', minutes: 160 },
    { label: 'W6', minutes: 150 },
    { label: 'W7', minutes: 135 },
    { label: 'W8', minutes: 100 },
  ],
  masteryTrend: [
    { label: 'W1', masteryProbability: 0.31, confidence: 0.28 },
    { label: 'W2', masteryProbability: 0.34, confidence: 0.33 },
    { label: 'W3', masteryProbability: 0.38, confidence: 0.38 },
    { label: 'W4', masteryProbability: 0.41, confidence: 0.44 },
    { label: 'W5', masteryProbability: 0.46, confidence: 0.5 },
    { label: 'W6', masteryProbability: 0.5, confidence: 0.55 },
    { label: 'W7', masteryProbability: 0.54, confidence: 0.6 },
    { label: 'W8', masteryProbability: 0.58, confidence: 0.66 },
  ],
  practiceActivity: [
    { label: 'Nov 18', submissions: 4, passed: 2 },
    { label: 'Nov 19', submissions: 6, passed: 4 },
    { label: 'Nov 20', submissions: 2, passed: 1 },
    { label: 'Nov 21', submissions: 0, passed: 0 },
    { label: 'Nov 22', submissions: 7, passed: 5 },
    { label: 'Nov 23', submissions: 3, passed: 1 },
    { label: 'Nov 24', submissions: 5, passed: 3 },
    { label: 'Nov 25', submissions: 1, passed: 1 },
    { label: 'Nov 26', submissions: 8, passed: 5 },
    { label: 'Nov 27', submissions: 6, passed: 4 },
    { label: 'Nov 28', submissions: 4, passed: 3 },
    { label: 'Nov 29', submissions: 2, passed: 2 },
  ],
  skillBreakdown: mockMastery,
};
