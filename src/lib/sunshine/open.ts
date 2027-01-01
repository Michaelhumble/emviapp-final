/** Shared UI event: the mounted Sunshine chat owns its open state. */
export const OPEN_SUNSHINE_EVENT = 'emvi:sunshine:open';
export function openSunshine() {
  window.dispatchEvent(new Event(OPEN_SUNSHINE_EVENT));
}
