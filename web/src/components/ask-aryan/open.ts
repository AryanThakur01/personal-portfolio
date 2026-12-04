/** Window event the widget listens for, so any page can open the chat. */
export const OPEN_ASK_ARYAN_EVENT = 'ask-aryan:open';

/** Opens the Ask Aryan chat panel (a no-op while the widget is disabled). */
export function openAskAryan() {
  window.dispatchEvent(new Event(OPEN_ASK_ARYAN_EVENT));
}
