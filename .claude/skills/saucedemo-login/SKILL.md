---
name: saucedemo-login
description: Reference for the saucedemo.com login and session tests (@login tag). Use when running, debugging, editing or adding scenarios for login, login errors, locked-out users, logout, the side menu, or protected-page redirects, or when changing LoginPage, SideMenuComponent or login.steps.ts.
---

# Saucedemo login and session (@login)

Run: `npm test -- --tags @login`. Add `HEADLESS=true` for a hidden browser.

## Files

- `features/login.feature`: 3 scenarios
- `src/steps/login.steps.ts`; shared Givens are in `src/steps/common.steps.ts`
- `src/pages/login.page.ts` (`LoginPage`)
- `src/components/side-menu.component.ts` (`SideMenuComponent`)
- `src/data/users.data.ts` (`userFor`, `resolveUsername`, `resolvePassword`)
- `src/data/messages.data.ts` (`protectedPageError`)

## Scenarios

1. **Standard user logs in successfully**: lands on `/inventory.html` titled "Products"; the header is visible; there is no cart badge.
2. **Login is rejected with a clear error message**: a table where each row opens a fresh login page, submits, then asserts the exact error, both inputs in the error state, and the URL still `/`. It ends with dismissing the error (banner hidden, error class removed).
3. **Logging out ends the session**: checks the menu links, logs out, finds an empty login form, then opens each protected path and expects a redirect to `/` with an error naming that path.

## Table tokens

- `user`: a `UserKey` (`standard`, `locked_out`, `problem`, `performance_glitch`, `error`, `visual`), `unknown` (gives `unknown_user`), or `blank`.
- `password`: `valid` (from env `USER_PASSWORD`), `invalid`, or `blank`.

## Locators (`data-test`)

- Form: `username`, `password`, `login-button`, `error`, `error-button`, `login-credentials`.
- Menu buttons by role: "Open Menu", "Close Menu".
- Menu links: `inventory-sidebar-link`, `about-sidebar-link` (href `https://saucelabs.com/`), `logout-sidebar-link`, `reset-sidebar-link`.

## Exact error texts

- `Epic sadface: Username is required` (also shown when both fields are blank)
- `Epic sadface: Password is required`
- `Epic sadface: Username and password do not match any user in this service`
- `Epic sadface: Sorry, this user has been locked out.`
- `Epic sadface: You can only access '<path>' when you are logged in.`

## Gotchas

- Inputs always carry `input_error`; only the standalone `error` class means the error state, so use `/\berror\b/`.
- Protected URLs redirect to `/` once the app has rendered. Assert `toHaveURL(/\/$/)`, not the original path.
- While the menu is open its overlay blocks the burger button. Call `open()` once, then `clickLogout()`. `logout()` is only for a closed menu.
- `performance_glitch_user` takes about 5s to log in. The 15s assertion timeout covers it.
- The suite is kept at 15 scenarios or fewer. To cover a new login case, add a row to scenario 2's table rather than a new scenario.
