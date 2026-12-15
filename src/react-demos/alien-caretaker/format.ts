/** "3 days", "5 hr", "12 min": how long you've had the pet. */
export function together(ms: number) {
  const min = Math.floor(ms / 60_000);
  if (min < 60) return `${min} min`;
  if (min < 24 * 60) return `${Math.floor(min / 60)} hr`;
  const days = Math.floor(min / (24 * 60));
  return `${days} day${days === 1 ? '' : 's'}`;
}
