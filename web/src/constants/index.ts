export const WEBSITE_URL = import.meta.env.DEV
  ? 'http://localhost:5173'
  : 'https://www.aryanthakur.dev';

export const API_BASE_URL = import.meta.env.DEV
  ? 'http://localhost:3000/api/v1'
  : 'https://dckxidqtxgc25alxwbos76hrfe0qdemy.lambda-url.ap-south-1.on.aws/api/v1';

// Default staleTime (ms) applied to all GET queries via the QueryClient.
export const DEFAULT_QUERY_STALE_TIME = 60 * 1000;

/**
 * Base URL of the Ask Aryan API, a separate service from the main API.
 *
 * Empty in production until VITE_ASK_ARYAN_API_URL is set, and the widget
 * renders nothing while it is empty, so a deploy before the backend exists
 * cannot ship a chat button that only ever errors.
 */
// `||`, not `??`: an empty `VITE_ASK_ARYAN_API_URL=` (as in .env.example)
// must still fall back in dev. The trailing slash is stripped so
// `${ASK_ARYAN_API_URL}/chat` never becomes `//chat`.
export const ASK_ARYAN_API_URL = (
  import.meta.env.VITE_ASK_ARYAN_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:3001/api/v1' : '')
).replace(/\/+$/, '');
