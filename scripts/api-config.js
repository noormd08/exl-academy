export const LOCAL_API_ORIGIN = 'http://127.0.0.1:9081';
export const API_ORIGIN_META = 'exl-api-origin';
const LOCAL_HOSTS = ['localhost', '127.0.0.1'];

export class ApiConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ApiConfigError';
  }
}

const isLoopbackHost = (host) => host === 'localhost' || host === '[::1]'
  || host.endsWith('.localhost') || /^127\./.test(host) || host === '0.0.0.0';

/**
 * Accepts only a bare https origin (no credentials, path, query, fragment or loopback host).
 * @param {unknown} value configured origin
 * @returns {string|null} the normalized origin, or null when the value is not acceptable
 */
export function parseApiOrigin(value) {
  if (typeof value !== 'string' || !value || value !== value.trim()) return null;
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.origin !== value || isLoopbackHost(url.hostname)) return null;
  return url.origin;
}

/**
 * Resolves the backend API origin. Local development keeps the existing local backend; any other
 * host must configure `<meta name="exl-api-origin" content="https://...">` through page metadata.
 * There is no default hostname, so an unconfigured deployed page makes no request.
 * @returns {string} origin without a trailing slash
 */
export function resolveApiOrigin({
  location = typeof window === 'undefined' ? undefined : window.location,
  doc = typeof document === 'undefined' ? undefined : document,
} = {}) {
  if (!location?.hostname || LOCAL_HOSTS.includes(location.hostname)) return LOCAL_API_ORIGIN;
  const configured = doc?.querySelector?.(`meta[name="${API_ORIGIN_META}"]`)?.getAttribute('content');
  if (configured === null || configured === undefined || configured === '') {
    throw new ApiConfigError('The learning service is not configured for this environment.');
  }
  const origin = parseApiOrigin(configured);
  if (!origin) throw new ApiConfigError('The configured learning service origin is invalid.');
  return origin;
}
