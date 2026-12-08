// Decides whether crate generation looks "down" for the health-check cron.
//
// Every request to /api/crates/generate is logged to api_usage up front, but a
// completion (a usage_costs row) is only written after the Claude call. A request
// from an account with no library returns "No library found" before Claude is
// ever called, so it can never complete. One new account retrying that 10 times
// used to read as "0/5 completed" and paged the owner (2026-12-07). Only attempts
// that could have completed count toward an outage, and one account can't make one.

export const MIN_CRATE_ATTEMPTS = 3;
export const MIN_CRATE_USERS = 2;

export interface CrateHealth {
  down: boolean;
  /** Attempts from accounts that have a library (the ones that could complete). */
  eligibleAttempts: number;
  /** Distinct accounts behind those attempts. */
  eligibleUsers: number;
  /** Attempts excluded because the account has no library. */
  noLibraryAttempts: number;
}

export function crateHealth(
  attemptUserIds: Array<string | null | undefined>,
  usersWithLibrary: ReadonlySet<string>,
  completions: number,
): CrateHealth {
  let eligibleAttempts = 0;
  let noLibraryAttempts = 0;
  const users = new Set<string>();
  for (const id of attemptUserIds) {
    if (id && usersWithLibrary.has(id)) {
      eligibleAttempts++;
      users.add(id);
    } else {
      noLibraryAttempts++;
    }
  }
  return {
    down: eligibleAttempts >= MIN_CRATE_ATTEMPTS && users.size >= MIN_CRATE_USERS && completions === 0,
    eligibleAttempts,
    eligibleUsers: users.size,
    noLibraryAttempts,
  };
}
