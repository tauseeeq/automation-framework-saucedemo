---
name: saucedemo-checkout
description: Reference for the saucedemo.com checkout tests (@checkout tag). Use when running, debugging, editing or adding scenarios for checkout information, form validation, the order overview (item total, tax, total), finishing an order or the confirmation page, or when changing the checkout page objects, checkout.data.ts, price.ts or checkout.steps.ts.
---

# Saucedemo checkout (@checkout)

Run: `npm test -- --tags @checkout`

## Files

- `features/checkout.feature`: 2 scenarios, with a Background that logs in as `standard`
- `src/steps/checkout.steps.ts`
- `src/pages/checkout-information.page.ts`: step one (`/checkout-step-one.html`, "Checkout: Your Information")
- `src/pages/checkout-overview.page.ts`: step two (`/checkout-step-two.html`, "Checkout: Overview"); `readSummary()` returns `{ itemTotal, tax, total }`
- `src/pages/checkout-complete.page.ts`: `/checkout-complete.html`, "Checkout: Complete!"
- `src/data/checkout.data.ts`: `PAYMENT_INFORMATION`, `SHIPPING_INFORMATION`, `TAX_RATE` (0.08), `ORDER_COMPLETE_HEADER`/`_TEXT`, `buildCustomerInformation()` (Faker)
- `src/utilities/price.ts`: `parsePrice`, `sumPrices`, `taxOn` (all in cents)
- `src/fixtures/flows.ts`: `startCheckout` (cart, then Checkout, then step one loaded)

## Scenarios

1. **Successful checkout**: two products. The overview lists exactly `expectedCart`, shows "SauceCard #31337" and "Free Pony Express Delivery!", item total = `sumPrices(cart)`, tax = `taxOn(itemTotal, 0.08)`, total = item total + tax. After Finish: the confirmation header and text, the pony image, the badge gone, and "Back Home" returns to Products.
2. **Customer information is mandatory**: each row blanks one field, keeps the user on step one and shows the exact error. Valid data then reaches the overview.

## Exact error texts

- `Error: First Name is required`
- `Error: Last Name is required`
- `Error: Postal Code is required`

## Locators (`data-test`)

- Step one: `firstName`, `lastName`, `postalCode`, `continue`, `cancel`, `error`.
- Overview: `cart-list` (via `CartListComponent`), `payment-info-label`/`-value`, `shipping-info-label`/`-value`, `total-info-label` ("Price Total"), `subtotal-label` ("Item total: $x"), `tax-label` ("Tax: $x"), `total-label` ("Total: $x"), `finish`, `cancel`.
- Complete: `complete-header`, `complete-text`, `pony-express`, `back-to-products` ("Back Home").

## Gotchas

- Never compare money as floats from the page. Parse with `parsePrice` and compute with the cent-based helpers. For example, $29.99 + $15.99 = $45.98, tax $3.68, total $49.66.
- `orderSummary()` in the steps reads the overview once per scenario and caches it in `world.orderSummary`.
- Cancel on step one goes back to the cart; Cancel on the overview goes back to Products and keeps the cart.
- Only the first missing field is reported; validation runs first name, then last name, then postal code.
