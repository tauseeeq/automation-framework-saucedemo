import { Given, When, Then } from '@cucumber/cucumber';
import type { DataTable } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { addProductsToCart } from '../fixtures/flows';
import { findProduct } from '../data/products.data';
import type { CartButtonLabel } from '../pages/inventory.page';

// adds the table's products from the catalogue and remembers them as the
// expected cart content
async function addFromTable(world: CustomWorld, table: DataTable): Promise<void> {
  const products = table.hashes().map((row) => findProduct(row.product));
  await addProductsToCart(
    world.pages,
    products.map((p) => p.name),
  );
  products.forEach((p) => world.addToExpectedCart(p));
}

Given(
  'the user has added the following products to the cart:',
  async function (this: CustomWorld, table: DataTable) {
    await addFromTable(this, table);
  },
);

When(
  'the user adds the following products to the cart:',
  async function (this: CustomWorld, table: DataTable) {
    await addFromTable(this, table);
  },
);

Then(
  'each added product should show a {string} button in the catalogue',
  async function (this: CustomWorld, label: CartButtonLabel) {
    for (const product of this.expectedCart) {
      await this.pages.inventory.expectCartButton(product.name, label);
    }
  },
);

When('the user opens the cart', async function (this: CustomWorld) {
  await this.pages.header.openCart();
  await this.pages.cart.expectLoaded();
});

Then(
  'the cart should list exactly the added products with quantity 1, description and catalogue price',
  async function (this: CustomWorld) {
    await this.pages.cart.items.expectExactly(this.expectedCart);
  },
);

When(
  'the user removes {string} from the cart',
  async function (this: CustomWorld, productName: string) {
    await this.pages.cart.remove(productName);
    this.removeFromExpectedCart(productName);
  },
);

When('the user continues shopping', async function (this: CustomWorld) {
  await this.pages.cart.continueShopping();
});
