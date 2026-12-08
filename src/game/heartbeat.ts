export const HEARTBEAT_MS = 1_500;

export function isForeground(state: string | null | undefined): boolean {
  return state == null || state === 'active' || state === 'unknown';
}

export function shouldStartHeartbeat(inFlight: boolean, state: string | null | undefined): boolean {
  return !inFlight && isForeground(state);
}

export function shouldApplyHeartbeat(requestId: number, latestId: number, cancelled: boolean): boolean {
  return !cancelled && requestId === latestId;
}
