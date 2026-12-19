import * as dotenv from 'dotenv';
import { parseLogLevel } from './logger';
import type { LogLevel } from './logger';

dotenv.config({ quiet: true });

export type BrowserName = 'chromium' | 'firefox' | 'webkit';

export interface EnvConfig {
  baseUrl: string;
  browser: BrowserName;
  headless: boolean;
  trace: boolean;
  isCi: boolean;
  actionTimeoutMs: number;
  navigationTimeoutMs: number;
  stepTimeoutMs: number;
  logLevel: LogLevel;
  standardUser: string;
  userPassword: string;
}

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value === '') return fallback;
  return ['true', '1', 'yes'].includes(value.toLowerCase());
}

function parseBrowser(value: string | undefined): BrowserName {
  const browser = (value ?? 'chromium').toLowerCase();
  if (browser === 'chromium' || browser === 'firefox' || browser === 'webkit') {
    return browser;
  }
  throw new Error(`Unsupported BROWSER "${value}". Use chromium, firefox or webkit.`);
}

const isCi = parseBoolean(process.env.CI, false);

export const env: EnvConfig = {
  baseUrl: process.env.BASE_URL || 'https://www.saucedemo.com',
  browser: parseBrowser(process.env.BROWSER),
  // CI runners have no display, so a headed launch would crash there — force
  // headless on CI no matter what HEADLESS says.
  headless: isCi || parseBoolean(process.env.HEADLESS, true),
  trace: parseBoolean(process.env.TRACE, false),
  isCi,
  actionTimeoutMs: 15_000,
  navigationTimeoutMs: 45_000,
  stepTimeoutMs: 120_000,
  logLevel: parseLogLevel(process.env.LOG_LEVEL),
  // public demo credentials from the saucedemo login page
  standardUser: process.env.STANDARD_USER || 'standard_user',
  userPassword: process.env.USER_PASSWORD || 'secret_sauce',
};
