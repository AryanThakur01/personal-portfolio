/** Matches the API's own cap; the server enforces it too. */
export const MAX_QUESTION_LENGTH = 500;

/**
 * Questions per page session. The API is stateless, so this is a courtesy
 * limit kept in the widget, not a security control: the real ceiling is the
 * Gemini quota behind the API.
 */
export const MAX_QUESTIONS_PER_SESSION = 15;

/** Shown on first open, so a visitor does not face an empty box. */
export const SUGGESTED_QUESTIONS = [
  'Is Aryan available for work?',
  "What's his tech stack?",
  'What has he built on AWS?',
];

export const CONTACT_EMAIL = 'aryantechstack@gmail.com';
