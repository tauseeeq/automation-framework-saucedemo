import {
  After,
  AfterAll,
  AfterStep,
  Before,
  BeforeAll,
  BeforeStep,
  Status,
} from '@cucumber/cucumber';
import type { ITestCaseHookParameter, ITestStepHookParameter } from '@cucumber/cucumber';
import { selectors } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { getBrowser, closeBrowser, BLOCKED_HOSTS } from './browser';
import { CustomWorld } from './world';
import { PageFactory } from '../fixtures/page-factory';
import { env } from '../utilities/env';
import { log } from '../utilities/log';
import { colorize } from '../utilities/logger';

const SCREENSHOTS_DIR = path.resolve('screenshots');
const TRACES_DIR = path.resolve('test-results', 'traces');

function artifactName(scenario: ITestCaseHookParameter): string {
  const scenarioSlug = scenario.pickle.name.replace(/\W+/g, '-').toLowerCase().slice(0, 60);
  return `${scenarioSlug}-${Date.now()}`;
}

// status text with a matching color
function formatStatus(status: (typeof Status)[keyof typeof Status] | undefined): string {
  switch (status) {
    case Status.PASSED:
      return colorize('green', 'PASSED');
    case Status.FAILED:
      return colorize('red', 'FAILED');
    default:
      return colorize('yellow', String(status ?? 'UNKNOWN'));
  }
}

BeforeAll(async function () {
  // the site uses data-test attributes as its stable test hooks
  selectors.setTestIdAttribute('data-test');
  log.info(
    `Launching ${env.browser} (headless=${env.headless}) against ${env.baseUrl} ` +
      `— trace=${env.trace}, log level=${env.logLevel}`,
  );
  await getBrowser();
});

Before(async function (this: CustomWorld, scenario: ITestCaseHookParameter) {
  this.scenarioStartMs = Date.now();
  const tags = scenario.pickle.tags.map((tag) => tag.name).join(' ');
  log.info(`▶ Scenario: ${scenario.pickle.name}${tags ? ` ${colorize('dim', tags)}` : ''}`);

  const browser = await getBrowser();
  this.context = await browser.newContext({
    baseURL: env.baseUrl,
    viewport: { width: 1440, height: 900 },
  });
  await this.context.route(BLOCKED_HOSTS, (route) => route.abort());

  if (env.trace) {
    await this.context.tracing.start({ screenshots: true, snapshots: true, sources: true });
  }

  this.page = await this.context.newPage();
  this.page.setDefaultTimeout(env.actionTimeoutMs);
  this.page.setDefaultNavigationTimeout(env.navigationTimeoutMs);

  // log page-side errors that would otherwise go unnoticed
  this.page.on('pageerror', (error) => log.debug(`Page JS error: ${error.message}`));
  this.page.on('requestfailed', (request) => {
    if (!BLOCKED_HOSTS.test(request.url())) {
      log.debug(`Request failed: ${request.method()} ${request.url()}`);
    }
  });

  this.pages = new PageFactory(this.page);
});

BeforeStep(function (this: CustomWorld, step: ITestStepHookParameter) {
  this.stepStartMs = Date.now();
  log.debug(`  → ${step.pickleStep.text}`);
});

AfterStep(function (this: CustomWorld, step: ITestStepHookParameter) {
  const duration = Date.now() - this.stepStartMs;
  const status = step.result.status;
  if (status === Status.FAILED) {
    log.error(`  ✗ ${step.pickleStep.text} (${duration}ms)`);
  } else {
    log.debug(`  ✓ ${step.pickleStep.text} (${duration}ms)`);
  }
});

After(async function (this: CustomWorld, scenario: ITestCaseHookParameter) {
  const failed = scenario.result?.status === Status.FAILED;
  const duration = Date.now() - this.scenarioStartMs;
  log.info(
    `■ Scenario: ${scenario.pickle.name} — ${formatStatus(scenario.result?.status)} (${duration}ms)`,
  );
  if (failed && scenario.result?.message) {
    log.error(scenario.result.message.split('\n')[0]);
  }

  // screenshot of the page the scenario failed on
  if (failed && !this.page.isClosed()) {
    log.error(`Failed at URL: ${this.page.url()}`);
    try {
      const screenshot = await this.page.screenshot({ fullPage: true });
      fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
      const screenshotPath = path.join(SCREENSHOTS_DIR, `${artifactName(scenario)}.png`);
      fs.writeFileSync(screenshotPath, screenshot);
      log.error(`Screenshot saved: ${screenshotPath}`);
      this.attach(screenshot, 'image/png');
      this.attach(`Failed at URL: ${this.page.url()}`, 'text/plain');
    } catch (error) {
      log.warn(`Screenshot capture failed: ${String(error)}`);
      this.attach(`Screenshot capture failed: ${String(error)}`, 'text/plain');
    }
  }

  // no data cleanup needed: saucedemo keeps the cart in the browser's
  // localStorage, which disappears with the scenario's own context

  // keep the trace only for failures, then always close everything
  try {
    if (env.trace) {
      if (failed) {
        fs.mkdirSync(TRACES_DIR, { recursive: true });
        const tracePath = path.join(TRACES_DIR, `${artifactName(scenario)}.zip`);
        await this.context.tracing.stop({ path: tracePath });
        log.error(`Trace saved: ${tracePath} (open with: npx playwright show-trace)`);
        this.attach(`Trace saved: ${tracePath}`, 'text/plain');
      } else {
        await this.context.tracing.stop();
      }
    }
  } finally {
    await this.page.close();
    await this.context.close();
  }
});

AfterAll(async function () {
  await closeBrowser();
  log.debug('Browser closed — worker done.');
});
