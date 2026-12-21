// Isolated synthetic UI-test records; not catalog entries or learner enrollments.
export const cohortRecords = [
  ['Content workflows', 'Content platforms', '4 weeks', 'UPCOMING'],
  ['Customer journey practice', 'Analytics', '1 week', 'UPCOMING'],
  ['Experience delivery lab', 'Content platforms', '6 weeks', 'IN_PROGRESS'],
  ['Asset organization workshop', 'Content platforms', '2 weeks', 'UPCOMING'],
  ['Measurement foundations', 'Analytics', '3 weeks', 'UPCOMING'],
  ['Team delivery practice', 'Leadership', '4 weeks', 'UPCOMING'],
  ['Cloud operations workshop', 'Technology', '2 weeks', 'IN_PROGRESS'],
  ['Design collaboration lab', 'Design', '3 weeks', 'UPCOMING'],
].map(([title, category, duration, status], index) => ({
  id: String(168935 + index),
  title,
  description: 'Practice source-backed workflows with guided exercises and a collaborative learning group.',
  category,
  duration,
  status,
}));

export const comparisonProof = {
  schemaVersion: 1,
  demoOnly: true,
  source: 'synthetic-demo',
  productsByCohort: Object.fromEntries(cohortRecords.map(({ id }) => [id, ['Synthetic shared product']])),
};

// Explicit test-only associations, not product claims about the source cohort IDs.
// The existing icon is approved here as a test illustration, not cohort artwork.
export const cohortMetadataSource = {
  cohortIds: cohortRecords.map(({ id }) => id),
  products: [
    { id: 'product:synthetic-a', label: 'Synthetic product A' },
    { id: 'product:synthetic-b', label: 'Synthetic product B' },
    { id: 'product:unused', label: 'Unused synthetic product' },
  ],
  assets: [{ id: 'asset:test-learning-icon', src: '/icons/nav-my-learning.svg' }],
  supplemental: {
    schemaVersion: 1,
    demoOnly: true,
    source: 'synthetic-demo',
    cohorts: [
      {
        cohortId: cohortRecords[0].id,
        presentationMetadata: {
          image: { assetId: 'asset:test-learning-icon', alt: 'Synthetic UI test learning illustration' },
          productIds: ['product:synthetic-a', 'product:synthetic-b'],
        },
      },
      {
        cohortId: cohortRecords[1].id,
        presentationMetadata: { productIds: ['product:synthetic-a'] },
      },
      {
        cohortId: cohortRecords[2].id,
        presentationMetadata: { productIds: ['product:synthetic-a', 'product:synthetic-b'] },
      },
      {
        cohortId: cohortRecords[4].id,
        presentationMetadata: { productIds: ['product:synthetic-a'] },
      },
    ],
  },
};
