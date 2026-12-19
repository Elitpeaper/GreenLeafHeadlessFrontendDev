/**
 * Account facade (K-120 pattern, K-370). Screens import ONLY from here ("@/lib/account") and from "./hooks".
 * To move to a backend: change the first line to the new adapter — nothing else in the app changes.
 */
export { localAccountAdapter as account, peekVerificationCode as deviceVerificationCode } from "./local-adapter";
export { canUseMemberPrice, membershipLevelOf, safeReturnTo } from "./levels";
export * from "./types";
