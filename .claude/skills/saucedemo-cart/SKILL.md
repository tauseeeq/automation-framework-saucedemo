---
name: saucedemo-cart
description: Reference for the saucedemo.com shopping cart tests (@cart tag). Use when running, debugging, editing or adding scenarios for adding or removing products, the cart badge, the cart page or continue shopping, or when changing CartPage, CartListComponent, HeaderComponent or cart.steps.ts.
---

# Saucedemo shopping cart (@cart)

Run: `npm test -- --tags @cart`

## Files

- `features/cart.feature`: 2 scenarios, with a Background that logs in as `standard`
- `src/steps/cart.steps.ts`; the badge step is in `common.steps.ts`
- `src/pages/cart.page.ts` (`CartPage`, with `items: CartListComponent`)
- `src/components/cart-list.component.ts`: row checks shared with the checkout overview
- `src/components/header.component.ts`: `expectCartCount(n)` (n = 0 means the badge is hidden), `openCart()`
- `src/fixtures/flows.ts`: `addProductsToCart`

## Scenarios

1. **Add products and review the cart**: adds 3 products, checks the badge shows 3 and each card shows "Remove", then the cart page lists exactly those products with quantity 1, description and catalogue price.
2. **Remove a product from the cart**: removes one line (it disappears), checks the rest are unchanged, the badge shows 1, and after "Continue Shopping" the removed product shows "Add to cart" again.

## State tracking

The world's `expectedCart: Product[]` is the expected cart. Steps that add or remove products must also call `addToExpectedCart` / `removeFromExpectedCart`. Cart assertions compare against it with `items.expectExactly(this.expectedCart)`.

## Locators (`data-test`)

- Cart page (`/cart.html`, title "Your Cart"): `cart-list`, `cart-quantity-label` ("QTY"), `cart-desc-label` ("Description"), `inventory-item` (one per row), `item-quantity`, `inventory-item-name`, `inventory-item-desc`, `inventory-item-price`, `continue-shopping`, `checkout`.
- Header: `shopping-cart-link`, `shopping-cart-badge`.
- The Remove button in a row is found by role: "Remove".

## Gotchas

- The cart lives in `localStorage` (`cart-contents`, e.g. `[4,0]`), keeps its insertion order, survives a reload, and resets with every new browser context. No cleanup is needed.
- Adding the same product twice isn't possible (the button flips to "Remove"), so quantity is always 1.
- An empty cart still lets you click Checkout (a demo-site quirk); don't rely on it being blocked.
- "Reset App State" clears the badge but leaves "Remove" buttons until a reload.
