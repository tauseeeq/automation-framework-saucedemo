import type { PageFactory } from './page-factory';
import type { UserCredentials } from '../types';
import { log } from '../utilities/log';

// Shared user journeys built on the page objects, so no UI flow is written twice.

// Logs in from the login page and waits for the products page.
export async function loginAs(pages: PageFactory, user: UserCredentials): Promise<void> {
  log.debug(`Logging in as ${user.username}`);
  await pages.login.open();
  await pages.login.expectLoaded();
  await pages.login.login(user);
  await pages.inventory.expectLoaded();
}

// Adds each product from the products page; each add is confirmed by the
// card's button flipping to "Remove".
export async function addProductsToCart(pages: PageFactory, productNames: string[]): Promise<void> {
  for (const name of productNames) {
    await pages.inventory.addToCart(name);
    log.debug(`Added "${name}" to the cart`);
  }
}

// From anywhere with a header: open the cart and start checkout.
export async function startCheckout(pages: PageFactory): Promise<void> {
  await pages.header.openCart();
  await pages.cart.expectLoaded();
  await pages.cart.checkout();
  await pages.checkoutInformation.expectLoaded();
}
