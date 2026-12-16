import { DEFAULT_FOR_YOU_QUERY, ROLE_DEMO_LEARNERS, MockLearnerPageError } from './mock-learner-page-api.js';
import { resolveApiOrigin } from './api-config.js';
import { LEARNING_BLOCKS } from './learning-blocks.js';
import { pageContext } from './page-context.js';
import GUIDE_DEMO_PROFILES from './guide-demo-profiles.js';

const ROLES = Object.freeze(['business-user', 'developer', 'administrator', 'business-leader']);
const BLOCKS = Object.freeze([
  'personalized-hero-carousel', 'suggested-cohorts', 'recommended-learnings',
  'personalized-learning-paths', ...LEARNING_BLOCKS,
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
  signal, fetchImpl = fetch, onSection,
} = {}) {
  requireStream(ROLE_DEMO_LEARNERS.some(({ id }) => id === learnerId)
    && Object.hasOwn(GUIDE_DEMO_PROFILES, learnerId) && typeof onSection === 'function');
  const origin = resolveApiOrigin();
  let response;
  try {
    response = await fetchImpl(`${origin}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        learnerId,
        query: DEFAULT_FOR_YOU_QUERY,
        profile: GUIDE_DEMO_PROFILES[learnerId],
        context: pageContext.getHistory(learnerId),
        stream: true,
      }),
      cache: 'no-store',
      signal,
    });
  } catch (error) {
    if (signal?.aborted || error.name === 'AbortError') throw error;
    throw new MockLearnerPageError('Unable to reach the local page service.');
  }
  if (!response.ok && response.status === 400) {
    let error;
    try { error = await response.json(); } catch { throw new MockLearnerPageError('The guide service returned invalid JSON.'); }
    if (error?.code === 'SYNTHETIC_PROFILE_MISMATCH') {
      throw new MockLearnerPageError('The learner profile is out of sync. Update the profile.');
    }
  }
  requireStream(response.ok && response.body, 'The guide generation service is unavailable.');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const seen = new Set();
  let buffer = '';
  let done = false;
  let role;
  let finishedReading = false;
  async function processLine(line) {
    let event;
    try { event = JSON.parse(line); } catch { throw new MockLearnerPageError('The guide stream returned invalid JSON.'); }
    requireStream(event && typeof event === 'object' && !done);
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
      role = event.role;
      done = true;
      return;
    }
    requireStream(event.type === 'section' && BLOCKS.includes(event.block)
      && !seen.has(event.block) && event.index === seen.size
      && (seen.size !== 0 || event.block === BLOCKS[0])
      && typeof event.html === 'string' && event.html.length <= 1000000);
    seen.add(event.block);
    await onSection(event);
  }
  try {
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
    return { role };
  } finally {
    if (!finishedReading) await reader.cancel();
    reader.releaseLock();
  }
}
