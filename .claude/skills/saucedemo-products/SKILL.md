---
name: saucedemo-products
description: Reference for the saucedemo.com product catalogue tests (@products tag). Use when running, debugging, editing or adding scenarios for the inventory list, product data, sorting, product details pages or add-to-cart buttons, or when changing InventoryPage, ProductDetailsPage, products.data.ts or products.steps.ts.
---

# Saucedemo product catalogue (@products)

Run: `npm test -- --tags @products`

## Files

- `features/products.feature`: 3 scenarios, with a Background that logs in as `standard`
- `src/steps/products.steps.ts`
- `src/pages/inventory.page.ts` (`InventoryPage`, `CartButtonLabel`)
- `src/pages/product-details.page.ts` (`ProductDetailsPage`)
- `src/data/products.data.ts`: `CATALOGUE` (the expected source of truth), `findProduct`, `expectedOrder`, `DEFAULT_SORT`

## Scenarios

1. **The catalogue shows every product**: `expectCatalogue(CATALOGUE)` checks the count, names, descriptions and prices (`$x.xx`) in order, plus an image per card (alt = name, src not `sl-404`) and an enabled "Add to cart" button. It also checks the default sort "Name (A to Z)".
2. **Products can be sorted**: checks the 4 options, then for each one the active label, the order from `expectedOrder(option)`, and that prices are monotonic for price sorts.
3. **Product details page**: details match `CATALOGUE`; adding from details flips the button to "Remove" and sets the badge to 1; after "Back to products" the catalogue card shows "Remove".

## Catalogue (default A–Z order)

| Product                           | Price | id  |
| --------------------------------- | ----- | --- |
| Sauce Labs Backpack               | 29.99 | 4   |
| Sauce Labs Bike Light             | 9.99  | 0   |
| Sauce Labs Bolt T-Shirt           | 15.99 | 1   |
| Sauce Labs Fleece Jacket          | 49.99 | 5   |
| Sauce Labs Onesie                 | 7.99  | 2   |
| Test.allTheThings() T-Shirt (Red) | 15.99 | 3   |

Full descriptions are in `products.data.ts`. If the site's text changes, update that file, never the assertions.

## Locators (`data-test`)

- List: `inventory-item`, `inventory-item-name`, `inventory-item-desc`, `inventory-item-price`, `product-sort-container` (a `<select>`), `active-option`, `title` ("Products").
- Card buttons by role: "Add to cart" / "Remove", scoped to the card.
- Details page (`/inventory-item.html?id=N`): the same name/desc/price ids, plus `back-to-products` and the role button "Add to cart" / "Remove".

## Gotchas

- Find a card by its exact name with `exactText(name)`, because names contain regex characters.
- Sort by label: `selectOption({ label })`. Values are `az`, `za`, `lohi`, `hilo`.
- The two $15.99 shirts keep A–Z order in both price sorts, which `expectedOrder` reproduces with a stable sort.
- `problem_user` gets broken images (`sl-404`), ignored sorting and wrong details pages; `visual_user` gets a broken Backpack image and random prices. These are asserted in `features/special-users.feature`.
