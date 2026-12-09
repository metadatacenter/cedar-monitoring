/**
 * Formats a report load failure message, e.g. "Could not read the host report (HTTP 500).",
 * omitting the HTTP status when no response arrived.
 */
export function loadFailure(what: string, error: unknown): string {
  const status = (error as { status?: number } | null | undefined)?.status;
  return `Could not read ${what}${status ? ` (HTTP ${status})` : ''}.`;
}
