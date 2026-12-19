# Swag Labs (saucedemo.com) — Test Automation Framework

End-to-end UI test automation for [saucedemo.com](https://www.saucedemo.com/) (Swag Labs), built for **Part 2 (Automation Framework)** of the QA assignment: TypeScript + Playwright + Cucumber.js (Gherkin BDD) + Page Object Model, covering login, products, cart, checkout and saucedemo's special test users.

> **Part 3 (Performance Testing with JMeter)** is kept in a separate repository with its own README.

---

## Quick start

```bash
# 1. Install dependencies
npm ci
npx playwright install chromium

# 2. Configure the environment
cp .env.example .env        # defaults work out of the box — the demo credentials are public

# 3. Run the UI suite
npm test

# 4. Open the HTML dashboard
open reports/html/index.html          # macOS
start reports\html\index.html         # Windows (PowerShell / cmd)

```

A passing UI run ends with `14 scenarios (14 passed)` / `123 steps (123 passed)` and exit code 0.

---

## UI Automation

### Covered functionality

14 scenarios: 10 across the main Swag Labs flows, plus 4 for saucedemo's special test accounts. Every scenario asserts the page it lands on (URL + title), and every value it checks is compared against test data, not against what the page happens to show.

| Feature                                          | Scenario                                      | What is asserted                                                                                                                                                                                      |
| ------------------------------------------------ | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login (`features/login.feature`)                 | Standard user logs in successfully            | Lands on `/inventory.html` titled "Products", header and logo visible, cart badge absent                                                                                                              |
|                                                  | Login is rejected with a clear error message  | 6 attempts (blank fields, wrong password, unknown user, locked-out user): exact error text, both inputs in error state, user stays on `/`; dismissing the error clears banner and error state         |
|                                                  | Logging out ends the session                  | Side-menu links (incl. About → saucelabs.com), logout returns to an empty login form; `/inventory.html`, `/cart.html`, `/checkout-step-one.html` redirect to login with "You can only access …" error |
| Products (`features/products.feature`)           | The catalogue shows every product             | All 6 products in default A–Z order: exact name, description, price, image (alt text, not the broken placeholder) and an enabled "Add to cart" button                                                 |
|                                                  | Products can be sorted by name and price      | The 4 sort options; each option updates the active label and the order (derived from catalogue data); price sorts are also checked to be monotonic                                                    |
|                                                  | Product details page                          | Details match the catalogue; adding from details flips the button to "Remove", sets the badge to 1, and the catalogue card shows "Remove" after going back                                            |
| Cart (`features/cart.feature`)                   | Add products and review the cart              | Badge count, "Remove" buttons in the catalogue, cart page lists exactly the added products with quantity 1, description and price                                                                     |
|                                                  | Remove a product from the cart                | Removed line disappears, remaining lines unchanged, badge decrements, "Continue Shopping" returns to products with the removed item back to "Add to cart"                                             |
| Checkout (`features/checkout.feature`)           | Successful checkout to order confirmation     | Overview lines, payment ("SauceCard #31337") and shipping info, item total = sum of prices, tax = 8% of item total, total = item total + tax, confirmation texts, cart emptied, "Back Home"           |
|                                                  | Customer information is mandatory at checkout | Each missing field (first name, last name, postal code) shows its exact error and blocks the step; valid data then reaches the overview                                                               |
| Special users (`features/special-users.feature`) | Performance glitch user completes a purchase  | Slow (~5s) login still reaches Products; overview lines and totals; order confirmed                                                                                                                   |
|                                                  | Problem user known defects                    | All images broken; sorting ignored (stays A–Z); clicking Backpack opens another product; Last Name is not kept, so checkout is blocked with "Last Name is required"                                   |
|                                                  | Error user known defects                      | Bolt T-Shirt cannot be added; Backpack cannot be removed; badge stays 1; Finish does not place the order                                                                                              |
|                                                  | Visual user known defects                     | Backpack image broken, Bike Light image correct, displayed prices differ from the catalogue                                                                                                           |

The special-user scenarios assert each account's deliberate defect, so the suite stays green while reproducing them. If saucedemo changes that behaviour, the scenario fails and flags it.

Tags: `@smoke` (4 critical-path scenarios), `@regression` (all), plus per-feature `@login`, `@products`, `@cart`, `@checkout`, `@special-users`.

### What has been integrated, and why

| Integration                                 | Why it is here                                                                                                                                                 |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Playwright** `1.61.1`                     | Auto-waiting, web-first assertions, multi-browser (Chromium/Firefox/WebKit), traces and screenshots built in.                                                  |
| **Cucumber.js 13** + Gherkin                | BDD: feature files read as business language; a custom World gives every scenario its own isolated browser context and page.                                   |
| **Page Object Model**                       | All locators live in `src/pages` and `src/components`; steps stay thin and readable, and a UI change is fixed in exactly one place.                            |
| **TypeScript (strict)**                     | See ["Why TypeScript"](#why-typescript) below.                                                                                                                 |
| **@faker-js/faker**                         | Generates fresh checkout customer data per run — no hardcoded personal data, safe for parallel execution.                                                      |
| **dotenv**                                  | Environment-driven configuration (`.env`): base URL, browser, headless mode, parallelism, tracing, log level, and the test account.                            |
| **Custom leveled logger**                   | Scenario/step lifecycle logging with durations, worker ids and colored statuses, controlled by `LOG_LEVEL`. Writes to stderr so formatter output stays intact. |
| **multiple-cucumber-html-reporter**         | Rich HTML dashboard on top of Cucumber's JSON output — durations, tags, run metadata, embedded failure screenshots.                                            |
| **ESLint (type-checked rules) + Prettier**  | Enforced code quality and consistent formatting (`npm run lint`, `npm run format`).                                                                            |
| **Runner wrapper** (`scripts/run-tests.js`) | Cleans old artifacts, runs Cucumber, and **always** generates reports — even for failed runs — before propagating the real exit code.                          |
| **Telemetry request blocking**              | saucedemo reports to `backtrace.io`; those requests are aborted per context for faster, quieter runs.                                                          |

### Why TypeScript

- **Compile-time safety for test code.** A broken page-object method name, a renamed step argument, or a wrong parameter type fails `npm run typecheck` in seconds — instead of failing at runtime 40 seconds into a browser session.
- **Refactoring confidence.** With `strict` mode, changing an interface (e.g. `Product`) surfaces every affected call site immediately.
- **Self-documenting contracts.** Shared types (`src/types`) define exactly what a product, customer, order summary or sort option looks like; page objects and test data cannot drift apart silently.
- **First-class tooling.** Playwright and Cucumber both ship TypeScript definitions, so locators, hooks, and World members are fully autocompleted and type-checked in the IDE.
- **No build-step overhead.** Tests execute through `ts-node` in transpile-only mode; full type safety is enforced separately via `npm run typecheck`.

### Prerequisites

- Node.js 20+ and npm

### Installation

```bash
npm ci
npx playwright install chromium         # add chromium browser
npx playwright install firefox webkit   # optional — firefox / webkit if you need them
```

### Environment setup

```bash
cp .env.example .env              # macOS / Linux / Git Bash
Copy-Item .env.example .env       # Windows PowerShell
```

| Variable        | Default                     | Purpose                                                                                                                      |
| --------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `BASE_URL`      | `https://www.saucedemo.com` | Application under test                                                                                                       |
| `BROWSER`       | `chromium`                  | `chromium` \| `firefox` \| `webkit`                                                                                          |
| `HEADLESS`      | `true`                      | Headed/headless execution (`.env.example` sets `false` so you can watch locally; CI always runs headless)                    |
| `PARALLEL`      | `1`                         | Cucumber worker count (scenarios are isolated)                                                                               |
| `TRACE`         | `false`                     | Save a Playwright trace for failed scenarios                                                                                 |
| `LOG_LEVEL`     | `info`                      | `silent` \| `error` \| `warn` \| `info` \| `debug` — `info` logs scenario lifecycle; `debug` adds per-step timing            |
| `STANDARD_USER` | `standard_user`             | Account used by the happy-path scenarios                                                                                     |
| `USER_PASSWORD` | `secret_sauce`              | Shared password of the saucedemo test accounts. Both are the public demo credentials printed on the login page, not secrets. |

Never commit `.env` — it is gitignored; `.env.example` contains no real secrets.

### Running the tests

```bash
npm test                      # full suite
npm run test:smoke            # @smoke only
npm run test:regression       # @regression only
npm run test:headed           # headed browser
npm run test:chromium         # explicit browser selection
npm run test:firefox
npm run test:webkit

# any Cucumber CLI arg passes through:
npm test -- --tags "@cart and not @wip"
npm test -- --tags "@smoke and not @cart"
npm test -- features/login.feature
npm test -- --name "Standard user logs in successfully"
```

Quality gates:

```bash
npm run typecheck
npm run lint
npm run format          # or format:check
```

### Reports

Generated on every run — **including failed runs** (the runner wrapper always produces reports before propagating the exit code):

- `reports/cucumber-report.json` — machine-readable results
- `reports/cucumber-report.html` — Cucumber's built-in HTML report
- `reports/html/index.html` — rich dashboard (durations, tags, metadata, embedded failure screenshots) — rebuild anytime with `npm run report`
- `screenshots/` — full-page screenshots of failed scenarios
- `test-results/traces/` — Playwright traces for failures when `TRACE=true` (open with `npx playwright show-trace <file>.zip`)

Report metadata (executed-by, browser, base URL, build number) is configured in `scripts/generate-report.js`.

### Logging

Console logging is leveled and controlled by `LOG_LEVEL` (see `src/utilities/logger.ts`):

- `info` (default) — scenario start/end with status and duration, browser launch config
- `debug` — everything above plus each Gherkin step with its duration, logins, cart additions, page JS errors and failed network requests
- `warn` / `error` — failures only (failed steps log at `error` with the failing URL, screenshot and trace paths)
- `silent` — no console logging (reports are still generated)

Logs are written to **stderr** with timestamps and worker ids, so they never corrupt the progress bar and interleave safely in parallel runs. Colors are disabled automatically when output is piped (or with `NO_COLOR=1`).

```bash
LOG_LEVEL=debug npm test -- --tags "@smoke"   # per-step detail
LOG_LEVEL=silent npm test                     # reports only
```

## Folder structure

```
├── features/                    # Gherkin feature files: login, products, cart, checkout
├── src/
│   ├── steps/                   # Step definitions — thin, call page/flow methods only
│   ├── support/                 # Custom World, hooks, browser lifecycle
│   ├── pages/                   # Page objects (all locators live here)
│   ├── components/              # Reusable components: header, side menu, cart list
│   ├── fixtures/                # Page factory + composed business flows
│   ├── data/                    # Expected catalogue, users, checkout data, messages
│   ├── utilities/               # env config, logger, expect config, money & text helpers
│   └── types/                   # Shared interfaces
├── scripts/                     # Runner wrapper, artifact cleanup, reporting
├── reports/ screenshots/ test-results/   # Generated UI artifacts (gitignored)
├── cucumber.js                  # Cucumber profiles (default + ci)
└── .env.example                 # Configuration template (no secrets)
```

## Design notes & assumptions

- **Selectors**: saucedemo exposes stable `data-test` attributes on every element; Playwright's `testIdAttribute` is set to `data-test`, so `getByTestId()` is the primary locator, with `getByRole` for buttons and images (e.g. "Add to cart" / "Remove", "Open Menu", product images by alt text). No XPath, no CSS classes, no positional indexes; products are always selected by name.
- **Test data**: the expected catalogue (names, descriptions, prices) lives in `src/data/products.data.ts`; sort orders are derived from it rather than hardcoded. Users come from env + `src/data/users.data.ts`; feature-file tables use readable tokens (`standard`, `locked_out`, `blank`, `valid`, `invalid`) that steps resolve to real values. Checkout customers are generated with Faker.
- **Money**: amounts are parsed from labels and compared in whole cents (`src/utilities/price.ts`) to avoid floating-point drift; tax is checked as 8% of the item total rounded to the cent.
- **Isolation**: one browser per worker, one context + page per scenario. saucedemo keeps the cart in `localStorage`, so every scenario starts with an empty cart and nothing needs cleaning up afterwards. Verified with `PARALLEL=4`.
- **No fixed waits**: Playwright auto-waiting and web-first assertions only (`toHaveText`, `toHaveURL`, `toHaveCount`, `toBeHidden`…), retried for up to 15s (`src/utilities/assertions.ts`).
- **Protected pages**: opening `/inventory.html` etc. without a session redirects to `/` with an error naming the refused page; the logout scenario asserts exactly that.

## Known limitations

- The special-account scenarios check one representative case per defect (e.g. one product for `error_user`'s add-to-cart failure), to keep the suite small.
- saucedemo's "Reset App State" clears the cart badge but leaves product buttons on "Remove" until reload (a known demo-site quirk), so it is not used as a test step.

## Possible improvements

- Visual regression snapshots for key pages; accessibility (axe) checks.
- Faster login-state setup via storageState reuse for non-login scenarios.
- GitHub Actions workflow running the suite + publishing reports on every push.

## Troubleshooting

| Symptom                                        | Fix                                                                                                       |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `browserType.launch: Executable doesn't exist` | `npx playwright install <browser>`                                                                        |
| `ERR_NAME_NOT_RESOLVED` on every scenario      | Your machine/DNS cannot resolve `BASE_URL` — check `curl -I https://www.saucedemo.com` or retry later     |
| Timeouts on every scenario                     | Check connectivity to `BASE_URL`, and that `.env` points at `https://www.saucedemo.com`                   |
| Login scenarios fail                           | Check `STANDARD_USER` / `USER_PASSWORD` in `.env` match the credentials shown on the saucedemo login page |
| Empty `reports/html`                           | Run `npm run report` (requires `reports/cucumber-report.json`)                                            |
| VSCode shows undefined-step warnings           | Reload the window — `.vscode/settings.json` points the Cucumber extension at `src/steps`                  |
