# CLAUDE.md

UI test automation for **https://www.saucedemo.com** (Swag Labs): Playwright + Cucumber.js (Gherkin) + TypeScript, Page Object Model.

## Commands

```bash
npm test                                   # full suite (cleans artifacts, runs Cucumber, builds the HTML report)
npm run test:smoke                         # @smoke only
npm test -- features/cart.feature          # one feature
npm test -- --name "Remove a product"      # one scenario by name
HEADLESS=true npm test                     # hidden browser (.env sets HEADLESS=false)
PARALLEL=4 npm test                        # parallel workers; scenarios are isolated
npm run typecheck && npm run lint          # run both before calling a change done
npm run report                             # rebuild reports/html from reports/cucumber-report.json
```

Windows PowerShell: `$env:HEADLESS='true'; npm test`. Open the report with `start reports\html\index.html`.

## Layout

- `features/*.feature`: login, products, cart, checkout, special-users (14 scenarios). Keep the suite at **15 scenarios or fewer**; prefer adding table rows to existing scenarios over new scenarios. `special-users.feature` asserts the deliberate defects of `problem_user`, `error_user` and `visual_user`, and that `performance_glitch_user` can still buy (steps in `src/steps/special-users.steps.ts`).
- `src/steps/`: thin step definitions that only call page objects, components, flows and data.
- `src/pages/`: one class per page, all extending `BasePage` (`goto`, `expectOnPage(path, title)`).
- `src/components/`: `HeaderComponent` (cart badge/link), `SideMenuComponent` (burger menu), `CartListComponent` (rows shared by the cart page and checkout overview).
- `src/fixtures/page-factory.ts`: lazily creates every page object (`this.pages.login`, `.inventory`, `.productDetails`, `.cart`, `.checkoutInformation`, `.checkoutOverview`, `.checkoutComplete`, `.header`, `.menu`). Register new pages here.
- `src/fixtures/flows.ts`: multi-page journeys (`loginAs`, `addProductsToCart`, `startCheckout`).
- `src/data/`: expected catalogue and sort orders (`products.data.ts`), users and table tokens (`users.data.ts`), checkout constants and the Faker customer (`checkout.data.ts`), protected-page error (`messages.data.ts`).
- `src/support/`: `world.ts` (per-scenario state: `expectedCart`, `currentProduct`, `customer`, `orderSummary`), `hooks.ts` (context per scenario, screenshot/trace on failure), `browser.ts`.
- `src/utilities/`: `env.ts`, `assertions.ts` (`expect` with a 15s timeout), `price.ts` (cent-exact money maths), `text.ts` (`exactText`, `formatPrice`, `urlEndingWith`), logger.

## Conventions (follow these when changing or adding tests)

- **Locators**: `getByTestId()` first. The test-id attribute is `data-test` (set in `hooks.ts`). Use `getByRole` for buttons ("Add to cart", "Remove", "Open Menu") and images (by alt text). No XPath, CSS classes, or `nth()` indexes. Find products by exact name with `exactText()`, because names contain regex characters like `Test.allTheThings() T-Shirt (Red)`.
- **Locators live only in page/component classes**, as `private readonly` fields set in the constructor. Steps never call `page.locator`.
- **Waits**: never `waitForTimeout`. Rely on auto-waiting and web-first assertions (`toHaveText`, `toHaveURL`, `toHaveCount`, `toBeHidden`). Every action that changes state is followed by an assertion of its effect (e.g. `addToCart` waits for the button to flip to "Remove").
- **Assertions**: import `expect` from `src/utilities/assertions`. Compare against test data (`CATALOGUE`, `expectedOrder()`, `expectedCart`), never against values read from the page. Compare money with `sumPrices` / `taxOn` (in cents). Label plain-value asserts: `expect(total, 'order total')`.
- **Test data**: no credentials or product data inside steps. Feature tables use tokens (`standard`, `locked_out`, `unknown`, `blank`, `valid`, `invalid`) that `users.data.ts` resolves.
- **Page methods**: `expectLoaded()` checks URL and title; `expect*` methods assert; other methods act.
- **Formatting**: Prettier (single quotes, width 100, trailing commas). ESLint uses strict type-checked rules (explicit return types, no floating promises).

## Site facts (checked against the live site)

- Credentials: `standard_user`, `locked_out_user`, `problem_user`, `performance_glitch_user`, `error_user`, `visual_user`; the password for all of them is `secret_sauce`.
- The cart is kept in `localStorage` (`cart-contents`), so every new context starts empty and nothing needs cleaning up.
- Opening a protected page while logged out redirects to `/` with the error `Epic sadface: You can only access '<path>' when you are logged in.`
- Login inputs always have the class `input_error`; the separate `error` class marks the error state, so assert `/\berror\b/`.
- The side menu overlays the page while it is open: don't click "Open Menu" twice (`SideMenuComponent.open()` then `clickLogout()`).
- Tax is 8% of the item total. Payment shows "SauceCard #31337" and shipping shows "Free Pony Express Delivery!".
- Price sorts keep A–Z order for equal prices (the two $15.99 shirts).
- Telemetry to `backtrace.io` is blocked in `BLOCKED_HOSTS`.

## Boundaries

- The JMeter performance tests (assignment Part 3) live in a separate repository (sibling folder `../jmeter`). Do not add JMeter files or docs to this repo.
- `.env` is local and gitignored. Change `.env.example` for new settings and read them in `src/utilities/env.ts`.
