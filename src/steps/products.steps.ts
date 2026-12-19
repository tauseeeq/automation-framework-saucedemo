import { When, Then } from '@cucumber/cucumber';
import type { DataTable } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { CATALOGUE, expectedOrder, findProduct } from '../data/products.data';
import { parsePrice } from '../utilities/price';
import { expect } from '../utilities/assertions';
import type { CartButtonLabel } from '../pages/inventory.page';
import type { SortOption } from '../types';

function currentProduct(world: CustomWorld): ReturnType<typeof findProduct> {
  if (!world.currentProduct)
    throw new Error('No product details page was opened in this scenario.');
  return world.currentProduct;
}

Then(
  'the catalogue should list every product with its name, description, price, image and an "Add to cart" button',
  async function (this: CustomWorld) {
    await this.pages.inventory.expectCatalogue(CATALOGUE);
  },
);

Then(
  'the products should be sorted by {string}',
  async function (this: CustomWorld, option: SortOption) {
    await this.pages.inventory.expectActiveSort(option);
    await this.pages.inventory.expectProductOrder(expectedOrder(option));
  },
);

Then(
  'the sort menu should offer these options:',
  async function (this: CustomWorld, table: DataTable) {
    const options = table.hashes().map((row) => row.option as SortOption);
    await this.pages.inventory.expectSortOptions(options);
  },
);

// for each option: the active label changes, the order matches the order
// derived from the catalogue, and for price sorts the prices are monotonic
Then(
  'sorting by each option should reorder the products accordingly:',
  async function (this: CustomWorld, table: DataTable) {
    for (const row of table.hashes()) {
      const option = row.option as SortOption;
      await this.pages.inventory.sortBy(option);
      await this.pages.inventory.expectProductOrder(expectedOrder(option));

      if (option.startsWith('Price')) {
        const prices = (await this.pages.inventory.displayedPrices()).map(parsePrice);
        const sorted = [...prices].sort((a, b) =>
          option === 'Price (low to high)' ? a - b : b - a,
        );
        expect(prices, `prices for "${option}"`).toEqual(sorted);
      }
    }
  },
);

When(
  'the user opens the details of {string}',
  async function (this: CustomWorld, productName: string) {
    this.currentProduct = findProduct(productName);
    await this.pages.inventory.openProduct(productName);
    await this.pages.productDetails.expectLoaded();
  },
);

Then(
  "the details page should show the product's name, description, price and image",
  async function (this: CustomWorld) {
    await this.pages.productDetails.expectProduct(currentProduct(this));
    await this.pages.productDetails.expectCartButton('Add to cart');
  },
);

When(
  'the user adds the product to the cart from its details page',
  async function (this: CustomWorld) {
    await this.pages.productDetails.addToCart();
    this.addToExpectedCart(currentProduct(this));
  },
);

Then(
  'the details page button should change to {string}',
  async function (this: CustomWorld, label: CartButtonLabel) {
    await this.pages.productDetails.expectCartButton(label);
  },
);

When('the user goes back to the products', async function (this: CustomWorld) {
  await this.pages.productDetails.backToProducts();
  await this.pages.inventory.expectLoaded();
});

Then(
  '{string} should show a(n) {string} button in the catalogue',
  async function (this: CustomWorld, productName: string, label: CartButtonLabel) {
    await this.pages.inventory.expectCartButton(productName, label);
  },
);
