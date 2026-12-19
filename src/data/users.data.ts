import { env } from '../utilities/env';
import type { UserCredentials, UserKey } from '../types';

// Test accounts published on the saucedemo login page. Usernames and the
// shared password come from env (see .env.example), so they are never
// hardcoded in steps or feature files.
const USERNAMES: Record<UserKey, string> = {
  standard: 'standard_user',
  locked_out: 'locked_out_user',
  problem: 'problem_user',
  performance_glitch: 'performance_glitch_user',
  error: 'error_user',
  visual: 'visual_user',
};

export function userFor(key: UserKey): UserCredentials {
  const username = key === 'standard' ? env.standardUser : USERNAMES[key];
  return { username, password: env.userPassword };
}

// Resolves the readable tokens used in feature-file tables into real values:
// user tokens are a UserKey, "unknown" or "blank"; password tokens are
// "valid", "invalid" or "blank".
export function resolveUsername(token: string): string {
  if (token === 'blank') return '';
  if (token === 'unknown') return 'unknown_user';
  if (token in USERNAMES) return userFor(token as UserKey).username;
  throw new Error(`Unknown user token "${token}". Use a user key, "unknown" or "blank".`);
}

export function resolvePassword(token: string): string {
  switch (token) {
    case 'valid':
      return env.userPassword;
    case 'invalid':
      return 'wrong_password';
    case 'blank':
      return '';
    default:
      throw new Error(`Unknown password token "${token}". Use "valid", "invalid" or "blank".`);
  }
}
