import { validateCohortCandidates } from './cohort-presentation.js';
import { requireContent } from './learning-block-utils.js';

function requireMetadata(condition, message) {
  requireContent(condition, `Invalid cohort presentation metadata: ${message}`);
}

function object(value, required, optional = []) {
  return value !== null && typeof value === 'object'
    && Object.getPrototypeOf(value) === Object.prototype
    && required.every((key) => Object.hasOwn(value, key))
    && Object.keys(value).every((key) => [...required, ...optional].includes(key));
}

function text(value, max = 120) {
  return typeof value === 'string' && value.length > 0 && value.length <= max
    && value === value.trim() && !/[<>]/.test(value)
    && [...value].every((character) => character.charCodeAt(0) >= 32);
}

function registry(records, fields, validate) {
  requireMetadata(Array.isArray(records), 'Expected a registry array.');
  const result = new Map();
  records.forEach((record) => {
    requireMetadata(object(record, fields) && text(record.id)
      && !result.has(record.id) && validate(record), 'Invalid or duplicate registry record.');
    result.set(record.id, structuredClone(record));
  });
  return result;
}

/**
 * Trusted composition-time inputs only; never construct this adapter from DOM,
 * model output, query parameters or the guide's presentation sidecar.
 */
export function createCohortMetadataAdapter({
  cohortIds, products, assets, supplemental,
}) {
  requireMetadata(Array.isArray(cohortIds)
    && cohortIds.every((id) => typeof id === 'string' && /^\d{6}$/.test(id))
    && new Set(cohortIds).size === cohortIds.length, 'Invalid canonical cohort registry.');
  const ids = new Set(cohortIds);
  const productRegistry = registry(products, ['id', 'label'], (product) => text(product.label));
  const assetRegistry = registry(assets, ['id', 'src'], (asset) => (
    typeof asset.src === 'string'
    && /^\/(?!\/)[a-zA-Z0-9/_-]+\.(?:svg|png|jpe?g|webp|avif)$/.test(asset.src)
  ));
  requireMetadata(object(supplemental, ['schemaVersion', 'demoOnly', 'source', 'cohorts'])
    && supplemental.schemaVersion === 1 && supplemental.demoOnly === true
    && supplemental.source === 'synthetic-demo'
    && Array.isArray(supplemental.cohorts), 'Expected an explicitly synthetic supplemental source.');
  const metadata = new Map();
  supplemental.cohorts.forEach((record) => {
    requireMetadata(
      object(record, ['cohortId', 'presentationMetadata'])
      && ids.has(record.cohortId) && !metadata.has(record.cohortId),
      'Unknown or duplicate cohort.',
    );
    const supplied = record.presentationMetadata;
    requireMetadata(object(supplied, [], ['image', 'productIds']), 'Unknown presentation fields.');
    const normalized = {};
    if (Object.hasOwn(supplied, 'image')) {
      requireMetadata(
        object(supplied.image, ['assetId', 'alt'])
        && assetRegistry.has(supplied.image.assetId) && text(supplied.image.alt, 500),
        'Image requires an approved asset and explicit alternative text.',
      );
      normalized.image = {
        src: assetRegistry.get(supplied.image.assetId).src, alt: supplied.image.alt,
      };
    }
    if (Object.hasOwn(supplied, 'productIds')) {
      requireMetadata(
        Array.isArray(supplied.productIds)
        && new Set(supplied.productIds).size === supplied.productIds.length
        && supplied.productIds.every((id) => productRegistry.has(id)),
        'Unknown or duplicate product association.',
      );
      normalized.products = supplied.productIds.map((id) => productRegistry.get(id));
    }
    metadata.set(record.cohortId, normalized);
  });
  return (cohorts) => validateCohortCandidates(cohorts).map((cohort) => {
    requireMetadata(ids.has(cohort.id), 'Unknown canonical cohort.');
    return {
      cohort, presentationMetadata: structuredClone(metadata.get(cohort.id) ?? {}),
    };
  });
}

// No verified image/product associations exist in the current cohort source.
// A production adapter must replace this composition boundary, not the guide handoff.
export function resolveTrustedCohortMetadata(cohorts) {
  return validateCohortCandidates(cohorts).map((cohort) => ({
    cohort, presentationMetadata: {},
  }));
}
