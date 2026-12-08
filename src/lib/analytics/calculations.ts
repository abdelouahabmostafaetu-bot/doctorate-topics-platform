/** Daily boundaries for the dashboard are based on Algeria, not the server timezone. */
export function algeriaDay(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Algiers", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(date);
}

export const HEARTBEAT_INTERVAL_MS = 30_000;
export const MAX_GAP_MS = 45_000;
export const IDLE_MS = 2 * 60_000;
export const SESSION_TIMEOUT_MS = 30 * 60_000;

/** Never credit time across long gaps or a newly visible/active session. */
export function activeMilliseconds(lastSeen: Date | undefined, now: Date, continuous: boolean): number {
  if (!continuous || !lastSeen) return 0;
  const gap = now.getTime() - lastSeen.getTime();
  return gap > 0 && gap <= MAX_GAP_MS ? gap : 0;
}

export function changesForHeartbeat(
  previous: { lastSeen: Date; sessions: string[] } | null,
  session: string,
  now: Date,
  continuous: boolean,
) {
  return {
    unique: previous ? 0 : 1,
    visits: !previous?.sessions.includes(session) && (previous?.sessions.length ?? 0) < 100 ? 1 : 0,
    activeMs: activeMilliseconds(previous?.lastSeen, now, continuous),
  };
}
