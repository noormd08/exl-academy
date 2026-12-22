import { DEFAULT_FOR_YOU_QUERY, ROLE_DEMO_LEARNERS, MockLearnerPageError } from './mock-learner-page-api.js';
import { resolveApiOrigin } from './api-config.js';
import { LEARNING_BLOCKS } from './learning-blocks.js';
import { pageContext } from './page-context.js';
import GUIDE_DEMO_PROFILES from './guide-demo-profiles.js';
import {
  COHORT_PRESENTATION_CAPABILITY, validateCohortCandidates, normalizeCohortPresentation,
} from './cohort-presentation.js';
import { ADAPTIVE_CAPABILITIES, normalizeAdaptiveHandoff } from './adaptive-presentation.js';

const ROLES = Object.freeze(['business-user', 'developer', 'administrator', 'business-leader']);
const BLOCKS = Object.freeze([
  'personalized-hero-carousel', 'suggested-cohorts', 'recommended-learnings',
  'personalized-learning-paths', ...LEARNING_BLOCKS,
]);
const REQUIRED_GUIDE_SECTIONS = Object.freeze([
  'suggested-cohorts', 'continue-learning', 'recommended-learnings', 'personalized-learning-paths',
]);

function requireStream(condition, message = 'The guide stream returned invalid content.') {
  if (!condition) throw new MockLearnerPageError(message);
}

export class GuideRetryableError extends MockLearnerPageError {
  constructor(message) {
    super(message);
    this.name = 'GuideRetryableError';
  }
}

export default async function requestGuideStream(learnerId, {
  signal, fetchImpl = fetch, onSection, mode,
  adaptiveCohorts = false, adaptiveLearning = false, onCohortCandidates, stream = true,
  adaptiveLearningCapabilities, requiredSections, requestId, previewSession, onDecisionSummary,
} = {}) {
  requireStream(ROLE_DEMO_LEARNERS.some(({ id }) => id === learnerId)
    && Object.hasOwn(GUIDE_DEMO_PROFILES, learnerId) && typeof onSection === 'function');
  requireStream(mode === undefined && typeof stream === 'boolean'
    && typeof adaptiveCohorts === 'boolean' && typeof adaptiveLearning === 'boolean'
    && (requiredSections === undefined || (
      Array.isArray(requiredSections)
      && requiredSections.length <= REQUIRED_GUIDE_SECTIONS.length
      && Reflect.ownKeys(requiredSections).length === requiredSections.length + 1
      && new Set(requiredSections).size === requiredSections.length
      && requiredSections.every((block, index) => Object.hasOwn(requiredSections, index)
        && REQUIRED_GUIDE_SECTIONS.includes(block))
    ))
    && (adaptiveLearningCapabilities === undefined || (
      adaptiveLearning && Array.isArray(adaptiveLearningCapabilities)
      && adaptiveLearningCapabilities.length > 0
      && Reflect.ownKeys(adaptiveLearningCapabilities).length
        === adaptiveLearningCapabilities.length + 1
      && new Set(adaptiveLearningCapabilities).size === adaptiveLearningCapabilities.length
      && adaptiveLearningCapabilities.every(
        (capability, index) => Object.hasOwn(adaptiveLearningCapabilities, index)
          && ADAPTIVE_CAPABILITIES.includes(capability),
      )
    ))
    && (previewSession === undefined || (typeof previewSession === 'string' && stream
      && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(previewSession)))
    && (requestId === undefined || /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(requestId)));
  const origin = resolveApiOrigin();
  let response;
  try {
    response = await fetchImpl(`${origin}/api/generate${requestId ? `?requestId=${requestId}` : ''}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        learnerId,
        query: DEFAULT_FOR_YOU_QUERY,
        profile: GUIDE_DEMO_PROFILES[learnerId],
        context: pageContext.getHistory(learnerId),
        stream,
        ...(previewSession === undefined ? {} : { previewSession }),
        ...((adaptiveCohorts || adaptiveLearning) ? {
          capabilities: [
            ...(adaptiveCohorts ? [COHORT_PRESENTATION_CAPABILITY] : []),
            ...(adaptiveLearning ? adaptiveLearningCapabilities ?? ADAPTIVE_CAPABILITIES : []),
          ],
        } : {}),
        ...(requiredSections === undefined ? {} : { requiredSections }),
      }),
      cache: 'no-store',
      signal,
    });
  } catch (error) {
    if (signal?.aborted || error.name === 'AbortError') throw error;
    throw new MockLearnerPageError('Unable to reach the local page service.');
  }
  let failure;
  if (!response.ok) {
    try { failure = await response.json(); } catch { throw new MockLearnerPageError('The guide service returned invalid JSON.'); }
    if (failure?.code === 'SYNTHETIC_PROFILE_MISMATCH') {
      throw new MockLearnerPageError('The learner profile is out of sync. Update the profile.');
    }
  }
  requireStream(response.ok ? response.body : adaptiveCohorts && !stream
    && Array.isArray(failure?.events), 'The guide generation service is unavailable.');
  const reader = response.ok ? response.body.getReader() : null;
  const decoder = new TextDecoder();
  const seen = new Set();
  const sectionPresentations = new Map();
  let buffer = '';
  let done = false;
  let role;
  let finishedReading = false;
  let cohortCandidates = null;
  async function processLine(line) {
    let event;
    try { event = JSON.parse(line); } catch { throw new MockLearnerPageError('The guide stream returned invalid JSON.'); }
    requireStream(event && typeof event === 'object' && !done);
    if (event.type === 'cohort-candidates') {
      requireStream(adaptiveCohorts && cohortCandidates === null && seen.size === 0
        && Object.keys(event).sort().join(',') === 'block,items,type,version'
        && event.block === 'suggested-cohorts' && event.version === 1);
      cohortCandidates = validateCohortCandidates(event.items);
      await onCohortCandidates?.(structuredClone(cohortCandidates));
      return;
    }
    if (Object.hasOwn(event, 'cohortPresentation')) {
      requireStream(adaptiveCohorts && event.type === 'section'
        && event.block === 'suggested-cohorts' && cohortCandidates !== null);
      const metadata = event.cohortPresentation;
      event.cohortPresentation = normalizeCohortPresentation(metadata, cohortCandidates);
    }
    if (Object.hasOwn(event, 'adaptivePresentation')) {
      event.adaptivePresentation = adaptiveLearning && event.type === 'section'
        ? normalizeAdaptiveHandoff(event.block, event.adaptivePresentation) : null;
    }
    if (event.type === 'error') {
      if (event.code === 'GEMINI_TEMPORARILY_UNAVAILABLE') {
        throw new GuideRetryableError('AI page generation is temporarily unavailable. Please retry.');
      }
      if (event.code === 'GEMINI_RATE_LIMITED') {
        throw new MockLearnerPageError('Gemini is rate limited. Wait a few minutes, then retry.');
      }
      if (event.code === 'COPILOT_AUTH_REQUIRED') {
        throw new MockLearnerPageError('Sign in to GitHub Copilot CLI on the backend, then retry.');
      }
      if (event.code === 'COPILOT_AUTH_MODE_INVALID') {
        throw new MockLearnerPageError('Set COPILOT_AUTH=cli and sign in to GitHub Copilot CLI on the backend.');
      }
      if (event.code === 'OLLAMA_UNAVAILABLE') {
        throw new MockLearnerPageError('Start the local Ollama service, then retry.');
      }
      if (event.code === 'OLLAMA_MODEL_NOT_FOUND') {
        throw new MockLearnerPageError('Pull the configured Ollama model, then retry.');
      }
      if (event.code === 'OLLAMA_TIMEOUT') {
        throw new MockLearnerPageError('Ollama generation timed out. Check local resources and retry.');
      }
      if (event.code === 'LLM_RATE_LIMITED') {
        throw new MockLearnerPageError('The selected AI provider is rate limited. Wait a few minutes, then retry.');
      }
      if (event.code === 'LLM_TEMPORARILY_UNAVAILABLE') {
        throw new GuideRetryableError('AI page generation is temporarily unavailable. Please retry.');
      }
      if (event.code === 'GUIDE_INVALID_REFERENCE') {
        throw new MockLearnerPageError('AI could not select an eligible learning item. Please retry.');
      }
      if (event.code === 'GUIDE_INVALID_FORMAT') {
        throw new MockLearnerPageError('AI could not produce a valid section. Please retry.');
      }
      throw new MockLearnerPageError('AI page generation failed. Please retry.');
    }
    if (event.type === 'done') {
      requireStream(event.demoOnly === true && ROLES.includes(event.role)
        && event.role === GUIDE_DEMO_PROFILES[learnerId].role
        && seen.has(BLOCKS[0]) && seen.size > 1);
      if (event.decisions !== undefined) {
        requireStream(Array.isArray(event.decisions) && event.decisions.length <= BLOCKS.length);
        const decisionBlocks = new Set();
        event.decisions.forEach((decision) => {
          requireStream(decision && typeof decision === 'object'
            && Object.keys(decision).sort().join(',') === 'block,fallbackApplied,presentation,selectedCount,status'
            && BLOCKS.includes(decision.block) && decision.block !== BLOCKS[0]
            && !decisionBlocks.has(decision.block) && typeof decision.fallbackApplied === 'boolean'
            && Number.isSafeInteger(decision.selectedCount) && decision.selectedCount >= 0
            && decision.selectedCount <= 50);
          decisionBlocks.add(decision.block);
          if (decision.status === 'selected') {
            requireStream(seen.has(decision.block) && decision.selectedCount > 0
              && typeof decision.presentation === 'string'
              && /^[a-z][a-z-]{0,40}$/.test(decision.presentation)
              && (!sectionPresentations.has(decision.block)
                || sectionPresentations.get(decision.block) === decision.presentation));
          } else {
            requireStream(decision.status === 'omitted' && !seen.has(decision.block)
              && decision.selectedCount === 0 && decision.presentation === null
              && !decision.fallbackApplied);
          }
        });
        requireStream([...seen].filter((block) => block !== BLOCKS[0])
          .every((block) => decisionBlocks.has(block)));
        await onDecisionSummary?.(structuredClone(event.decisions));
      }
      role = event.role;
      done = true;
      return;
    }
    requireStream(event.type === 'section' && BLOCKS.includes(event.block)
      && !seen.has(event.block) && event.index === seen.size
      && (seen.size !== 0 || event.block === BLOCKS[0])
      && typeof event.html === 'string' && event.html.length <= 1000000);
    seen.add(event.block);
    const presentation = event.adaptivePresentation?.presentation
      ?? event.cohortPresentation?.presentation;
    if (presentation) sectionPresentations.set(event.block, presentation);
    await onSection(event);
  }
  try {
    if (!response.ok) {
      for (let index = 0; index < failure.events.length; index += 1) {
        const event = failure.events[index];
        requireStream(['cohort-candidates', 'section'].includes(event?.type));
        // eslint-disable-next-line no-await-in-loop
        await processLine(JSON.stringify(event));
      }
      throw new MockLearnerPageError('The guide generation service failed. Please retry.');
    }
    let end = false;
    while (!end) {
      // eslint-disable-next-line no-await-in-loop
      const { value, done: readDone } = await reader.read();
      end = readDone;
      if (end) break;
      buffer += decoder.decode(value, { stream: true });
      requireStream(buffer.length <= 1000000);
      let newline = buffer.indexOf('\n');
      while (newline !== -1) {
        const line = buffer.slice(0, newline);
        buffer = buffer.slice(newline + 1);
        if (line.trim()) {
          // eslint-disable-next-line no-await-in-loop
          await processLine(line);
        }
        newline = buffer.indexOf('\n');
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) await processLine(buffer);
    requireStream(done, 'The guide stream ended before generation completed.');
    finishedReading = true;
    return { role, ...(cohortCandidates === null ? {} : { cohortCandidates }) };
  } finally {
    if (reader) {
      try {
        if (!finishedReading) await reader.cancel();
      } finally {
        reader.releaseLock();
      }
    }
  }
}
