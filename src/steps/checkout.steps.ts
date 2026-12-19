import { When, Then } from '@cucumber/cucumber';
import type { DataTable } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { startCheckout } from '../fixtures/flows';
import {
  ORDER_COMPLETE_HEADER,
  ORDER_COMPLETE_TEXT,
  PAYMENT_INFORMATION,
  SHIPPING_INFORMATION,
  TAX_RATE,
  buildCustomerInformation,
} from '../data/checkout.data';
import { sumPrices, taxOn } from '../utilities/price';
import { expect } from '../utilities/assertions';
import type { CustomerInformation, OrderSummary } from '../types';

// reads the overview amounts once per scenario
async function orderSummary(world: CustomWorld): Promise<OrderSummary> {
  world.orderSummary ??= await world.pages.checkoutOverview.readSummary();
  return world.orderSummary;
}

When('the user proceeds to checkout', async function (this: CustomWorld) {
  await startCheckout(this.pages);
});

When('the user submits valid customer information', async function (this: CustomWorld) {
  this.customer = buildCustomerInformation();
  await this.pages.checkoutInformation.submit(this.customer);
});

Then('the checkout overview should be displayed', async function (this: CustomWorld) {
  await this.pages.checkoutOverview.expectLoaded();
});

Then(
  'the checkout overview should list exactly the cart products with quantity 1, description and price',
  async function (this: CustomWorld) {
    await this.pages.checkoutOverview.expectLoaded();
    await this.pages.checkoutOverview.items.expectExactly(this.expectedCart);
  },
);

Then(
  'the overview should show the payment and shipping information',
  async function (this: CustomWorld) {
    await this.pages.checkoutOverview.expectPaymentAndShipping(
      PAYMENT_INFORMATION,
      SHIPPING_INFORMATION,
    );
  },
);

Then(
  'the item total should equal the sum of the product prices',
  async function (this: CustomWorld) {
    const { itemTotal } = await orderSummary(this);
    const expected = sumPrices(this.expectedCart.map((p) => p.price));
    expect(itemTotal, 'item total').toBe(expected);
  },
);

Then('the tax should be 8% of the item total', async function (this: CustomWorld) {
  const { itemTotal, tax } = await orderSummary(this);
  expect(tax, `tax (${TAX_RATE * 100}% of ${itemTotal})`).toBe(taxOn(itemTotal, TAX_RATE));
});

Then('the total should equal the item total plus tax', async function (this: CustomWorld) {
  const { itemTotal, tax, total } = await orderSummary(this);
  expect(total, 'order total').toBe(sumPrices([itemTotal, tax]));
});

When('the user finishes the order', async function (this: CustomWorld) {
  await this.pages.checkoutOverview.finish();
});

Then('the order confirmation should be displayed', async function (this: CustomWorld) {
  await this.pages.checkoutComplete.expectOrderComplete(ORDER_COMPLETE_HEADER, ORDER_COMPLETE_TEXT);
});

When('the user goes back home', async function (this: CustomWorld) {
  await this.pages.checkoutComplete.backHome();
});

// each row leaves one field blank ("blank") and fills the others with valid data ("valid")
Then(
  'submitting the customer information with a missing field should show its error:',
  async function (this: CustomWorld, table: DataTable) {
    const valid = buildCustomerInformation();
    const pick = (token: string, value: string): string => (token === 'blank' ? '' : value);
    for (const row of table.hashes()) {
      const info: CustomerInformation = {
        firstName: pick(row['first name'], valid.firstName),
        lastName: pick(row['last name'], valid.lastName),
        postalCode: pick(row['postal code'], valid.postalCode),
      };
      await this.pages.checkoutInformation.submit(info);
      await this.pages.checkoutInformation.expectError(row.error);
    }
  },
);
