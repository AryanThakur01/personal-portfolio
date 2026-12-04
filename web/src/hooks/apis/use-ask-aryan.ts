import { useMutation } from '@tanstack/react-query';
import { ASK_ARYAN_API_URL } from '../../constants';
import { _fetch } from '../../utils';

export interface AskAryanResponse {
  answer: string;
  /** Display labels of the files behind the answer, e.g. ["Resume"]. */
  sources: string[];
}

/** The API's own wording for provider failures, reused for network errors. */
export const ASK_ARYAN_UNAVAILABLE =
  'Service temporarily unavailable. Please try again later.';

/** Carries a message that is safe to show the visitor exactly as it is. */
export class AskAryanError extends Error {}

/** First human-readable message from the API's 400 body, if there is one. */
function validationMessage(body: unknown): string | null {
  if (typeof body !== 'object' || body === null || !('message' in body)) {
    return null;
  }
  const issues = (body as { message: unknown }).message;
  if (!Array.isArray(issues) || issues.length === 0) return null;

  const first: unknown = issues[0];
  if (typeof first === 'object' && first !== null && 'message' in first) {
    const text = (first as { message: unknown }).message;
    return typeof text === 'string' ? text : null;
  }
  return null;
}

export interface AskAryanVariables {
  question: string;
  /** Aborts the request, e.g. when the visitor starts a new chat mid-answer. */
  signal?: AbortSignal;
}

async function askAryan({
  question,
  signal,
}: AskAryanVariables): Promise<AskAryanResponse> {
  let res: Response;
  try {
    res = await _fetch(`${ASK_ARYAN_API_URL}/chat`, {
      method: 'POST',
      body: JSON.stringify({ question }),
      signal,
    });
  } catch (error) {
    // A deliberate cancel is not a failure; let the caller recognise it.
    if (signal?.aborted) throw error;
    // Offline, or the API is not running. Same message as a provider failure:
    // either way the visitor can only try again later.
    throw new AskAryanError(ASK_ARYAN_UNAVAILABLE);
  }

  if (res.ok) return (await res.json()) as AskAryanResponse;

  if (res.status === 400) {
    const body: unknown = await res.json().catch(() => null);
    throw new AskAryanError(
      validationMessage(body) ?? 'That question could not be sent.',
    );
  }

  throw new AskAryanError(ASK_ARYAN_UNAVAILABLE);
}

export function useAskAryan() {
  return useMutation({ mutationFn: askAryan, retry: false });
}
