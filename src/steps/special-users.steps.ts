import { When, Then } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { CATALOGUE, expectedOrder } from '../data/products.data';
import { expect } from '../utilities/assertions';
import { formatPrice } from '../utilities/text';
import type { SortOption } from '../types';

// Steps that confirm the deliberate defects of saucedemo's special accounts.

Then('every product image should be the broken placeholder', async function (this: CustomWorld) {
  for (const product of CATALOGUE) {
    await this.pages.inventory.expectImageBroken(product.name, true);
  }
});

Then(
  'the image of {string} should be the broken placeholder',
  async function (this: CustomWorld, productName: string) {
    await this.pages.inventory.expectImageBroken(productName, true);
  },
);

Then(
  'the image of {string} should display correctly',
  async function (this: CustomWorld, productName: string) {
    await this.pages.inventory.expectImageBroken(productName, false);
  },
);

When(
  'the user chooses the sort option {string}',
  async function (this: CustomWorld, option: SortOption) {
    await this.pages.inventory.chooseSortOption(option);
  },
);

Then(
  'the products should still be sorted by {string}',
  async function (this: CustomWorld, option: SortOption) {
    await this.pages.inventory.expectActiveSort(option);
    await this.pages.inventory.expectProductOrder(expectedOrder(option));
  },
);

Then("a different product's details page should be shown", async function (this: CustomWorld) {
  if (!this.currentProduct) throw new Error('No product details page was opened in this scenario.');
  await this.pages.productDetails.expectLoaded();
  await this.pages.productDetails.expectNotProduct(this.currentProduct.name);
});

Then('the last name field should be empty', async function (this: CustomWorld) {
  await this.pages.checkoutInformation.expectLastName('');
});

Then(
  'checkout should be blocked with the error {string}',
  async function (this: CustomWorld, message: string) {
    await this.pages.checkoutInformation.expectError(message);
  },
);

// the click happens, but the button stays "Add to cart"
Then(
  '{string} should fail to be added to the cart',
  async function (this: CustomWorld, productName: string) {
    await this.pages.inventory.clickCartButton(productName, 'Add to cart');
    await this.pages.inventory.expectCartButton(productName, 'Add to cart');
  },
);

// the click happens, but the button stays "Remove" and the item stays in the cart
Then(
  '{string} should fail to be removed from the catalogue',
  async function (this: CustomWorld, productName: string) {
    await this.pages.inventory.clickCartButton(productName, 'Remove');
    await this.pages.inventory.expectCartButton(productName, 'Remove');
  },
);

Then('the order should not be placed', async function (this: CustomWorld) {
  await this.pages.checkoutOverview.expectOrderNotPlaced();
});

Then(
  'the displayed prices should not match the catalogue prices',
  async function (this: CustomWorld) {
    const displayed = await this.pages.inventory.displayedPrices();
    expect(displayed, 'visual_user prices').not.toEqual(CATALOGUE.map((p) => formatPrice(p.price)));
  },
);
