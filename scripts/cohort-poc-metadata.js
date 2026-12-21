import { createCohortMetadataAdapter } from './cohort-metadata.js';

// Local composition-only configuration. This module is synthetic and is never
// imported by normal runtime pages or the AI handoff.
export const COHORT_POC_METADATA = Object.freeze({
  cohortIds: Object.freeze([
    '168935', '168936', '168937', '168938', '168939',
    '168940', '168941', '168942', '168943', '168944',
  ]),
  products: Object.freeze([
    Object.freeze({ id: 'poc:adobe-experience-manager', label: 'Adobe Experience Manager' }),
    Object.freeze({ id: 'poc:adobe-analytics', label: 'Adobe Analytics' }),
    Object.freeze({ id: 'poc:adobe-workfront', label: 'Adobe Workfront' }),
  ]),
  assets: Object.freeze([
    Object.freeze({ id: 'poc:aem', src: '/icons/premium-learning-path.webp' }),
    Object.freeze({ id: 'poc:analytics', src: '/icons/premium-learning-options.jpg' }),
  ]),
  supplemental: Object.freeze({
    schemaVersion: 1,
    demoOnly: true,
    source: 'synthetic-demo',
    cohorts: Object.freeze([
      Object.freeze({
        cohortId: '168935',
        presentationMetadata: Object.freeze({
          image: Object.freeze({ assetId: 'poc:aem', alt: 'Synthetic AEM cohort illustration' }),
          productIds: Object.freeze(['poc:adobe-experience-manager']),
        }),
      }),
      Object.freeze({
        cohortId: '168937',
        presentationMetadata: Object.freeze({
          image: Object.freeze({ assetId: 'poc:aem', alt: 'Synthetic AEM cohort illustration' }),
          productIds: Object.freeze(['poc:adobe-experience-manager', 'poc:adobe-analytics']),
        }),
      }),
      Object.freeze({
        cohortId: '168941',
        presentationMetadata: Object.freeze({
          image: Object.freeze({ assetId: 'poc:analytics', alt: 'Synthetic analytics cohort illustration' }),
          productIds: Object.freeze(['poc:adobe-analytics']),
        }),
      }),
    ]),
  }),
});

export function createCohortPocResolver() {
  return createCohortMetadataAdapter(structuredClone(COHORT_POC_METADATA));
}
