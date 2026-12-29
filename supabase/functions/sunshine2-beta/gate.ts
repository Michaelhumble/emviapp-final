/**
 * Kill switch. The beta answers only while the server setting SUNSHINE2_BETA_ENABLED is exactly "true".
 * A missing, empty or different value keeps it off, so a fresh deployment starts switched off and
 * removing or changing the setting stops every request before sign-in, the budget or any AI call.
 */
export const KILL_SWITCH_NAME = "SUNSHINE2_BETA_ENABLED";
export const isBetaEnabled = (value: string | undefined | null): boolean => value === "true";
