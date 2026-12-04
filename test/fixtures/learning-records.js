export const course = {
  kind: 'course',
  loId: 'course:demo-v2-web-react-components',
  title: 'Demo: React Component Composition',
  description: 'Compose reusable React interfaces with props and clear ownership of rendering responsibilities. Work through a hands-on fictional case and review the result against explicit acceptance criteria.',
  category: 'Technology',
  difficulty: 'Intermediate',
  durationMinutes: 90,
  deliveryFormat: 'On-Demand',
  state: 'STARTED',
  progressPercent: 45,
};
export const program = {
  kind: 'learningProgram',
  loId: 'learningProgram:demo-v2-web',
  title: 'Demo Program: JavaScript and React Interface Engineering',
  durationMinutes: 510,
  category: 'Technology',
};
const records = {
  'learning-spotlight': [{ ...course, action: { href: '#preview-target', label: 'View learning (preview only)' } }],
  'learning-stats': [
    { metric: 'enrolled-courses', label: 'Enrolled courses (not started)', value: 2 },
    { metric: 'started-courses', label: 'Started courses', value: 2 },
    { metric: 'completed-courses', label: 'Completed courses', value: 4 },
    { metric: 'active-programs', label: 'Active learning programs', value: null },
    { metric: 'completed-programs', label: 'Completed learning programs', value: 0 },
    {
      metric: 'recorded-learning-hours', label: 'Recorded learning hours', value: 5.83, supporting: 'Seeded recorded sessions',
    },
    { metric: 'assessed-skills', label: 'Assessed skills', value: 1 },
  ],
  'continue-learning': [
    { ...course, action: { href: '#preview-target', label: 'Resume (preview only)' } },
    {
      loId: 'course:17048545', title: 'VILT A1 - Build Content Fragments', state: 'STARTED', progressPercent: 40,
    },
  ],
  'recommended-learning': [
    { ...course, reason: 'Explicit contract-test selection, not a learner recommendation.', skills: ['Web application engineering', 'React components'] },
    { ...program, action: { href: '#preview-target', label: 'View details (preview only)' } },
  ],
  'learning-path': [
    {
      ...program, kind: 'summary', state: 'STARTED', progressPercent: 57.5,
    },
    {
      kind: 'course', loId: 'course:demo-v2-web-js-basics', title: 'Demo: JavaScript Values and Control Flow', state: 'COMPLETED', progressPercent: 100,
    },
    {
      kind: 'course', loId: 'course:demo-v2-web-js-functions', title: 'Demo: JavaScript Functions and Module Boundaries', state: 'COMPLETED', progressPercent: 100,
    },
    {
      kind: 'course', loId: 'course:demo-v2-web-dom-events', title: 'Demo: DOM Events and Interface State', state: 'COMPLETED', progressPercent: 100,
    },
    { ...course },
    {
      kind: 'course', loId: 'course:demo-v2-web-react-state', title: 'Demo: React State and Effect Lifecycles', state: 'ENROLLED', progressPercent: 0,
    },
    {
      kind: 'course', loId: 'course:demo-v2-web-web-testing', title: 'Demo: Testing Interactive Web Behavior', state: 'ENROLLED', progressPercent: 0,
    },
  ],
  'skills-development': [
    {
      skill: 'React components', evidence: ['GOAL', 'ASSESSMENT'], score: 78, scoreScale: 100, assessedAt: '2026-10-17T18:00:00.000Z', practiceLabel: 'Applied practice', provenance: 'synthetic-demo',
    },
    { skill: 'AEM', evidence: ['GOAL', 'PROFILE_DECLARATION', 'INTEREST'] },
    { skill: 'Adobe Experience Platform', evidence: ['GOAL'] },
  ],
  'explore-categories': [
    { category: 'Technology', courseCount: 70 },
    { category: 'Business', courseCount: 42 },
    { category: 'Leadership', courseCount: 33 },
    { category: 'Data & AI', courseCount: 52 },
    { category: 'Design & UX', courseCount: 28 },
    { category: 'Marketing', courseCount: 28 },
    { category: 'Project Management', courseCount: 28 },
  ],
  achievements: [
    {
      title: 'Demo award: Workfront completion',
      description: 'A separately seeded fictional award backed by the preserved Workfront completion and new synthetic timeline evidence.',
      type: 'COURSE_COMPLETION',
      loId: 'course:16059668',
      relatedLearning: 'Adobe Workfront Part 2 - 09OD',
      state: 'COMPLETED',
      awardedAt: '2026-09-12T16:00:00.000Z',
      certificateStatus: 'UNAVAILABLE',
      provenance: 'synthetic-demo',
    },
    {
      title: 'Demo award: Python analysis sequence',
      description: 'An explicit fictional program-completion award supported by all six required course completions, not an external certification.',
      type: 'PROGRAM_COMPLETION',
      loId: 'learningProgram:demo-v2-python-statistics',
      relatedLearning: 'Demo Program: Python Analysis and Statistical Reasoning',
      state: 'COMPLETED',
      awardedAt: '2026-10-22T16:00:00.000Z',
      certificateStatus: 'SYNTHETIC_COMPLETION_RECORD',
      certificateId: 'certificate:DEMO_USER_004:python-sequence',
      provenance: 'synthetic-demo',
    },
  ],
};

export function validRecords(name) {
  return structuredClone(records[name]);
}

export function minimalRecords(name) {
  const item = validRecords(name)[0];
  const required = {
    'learning-spotlight': ['kind', 'loId', 'title'],
    'learning-stats': ['metric', 'label'],
    'continue-learning': ['loId', 'title', 'state', 'progressPercent'],
    'recommended-learning': ['kind', 'loId', 'title'],
    'learning-path': ['kind', 'loId', 'title'],
    'skills-development': ['skill', 'evidence'],
    'explore-categories': ['category'],
    achievements: ['title', 'type', 'loId', 'relatedLearning', 'state', 'provenance'],
  };
  if (name === 'learning-path') return [{ kind: 'course', loId: course.loId, title: course.title }];
  const result = Object.fromEntries(required[name].map((key) => [key, item[key]]));
  if (name === 'skills-development') result.evidence = ['INTEREST'];
  return [result];
}
