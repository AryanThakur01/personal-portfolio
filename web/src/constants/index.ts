export const WEBSITE_URL = import.meta.env.DEV
  ? 'http://localhost:5173'
  : 'https://www.aryanthakur.dev';

export const API_BASE_URL = import.meta.env.DEV
  ? 'http://localhost:3000/api/v1'
  : 'https://dckxidqtxgc25alxwbos76hrfe0qdemy.lambda-url.ap-south-1.on.aws/api/v1';

// Default staleTime (ms) applied to all GET queries via the QueryClient.
export const DEFAULT_QUERY_STALE_TIME = 60 * 1000;

/**
 * Ask Aryan chat widget: a separate service from the main API.
 *
 * `enabled` is the on/off switch; while it is off the widget renders
 * nothing. Production stays off until the ask-aryan code is deployed to its
 * Lambda (the function currently serves a 503 placeholder).
 */
export const ASK_ARYAN = {
  enabled: import.meta.env.DEV,
  apiUrl: import.meta.env.DEV
    ? 'http://localhost:3001/api/v1'
    : 'https://swgrjdel7yp5qolcfihvmm3ykm0wotub.lambda-url.ap-south-1.on.aws/api/v1',
};
