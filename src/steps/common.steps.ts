import { Given, Then } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { loginAs } from '../fixtures/flows';
import { userFor } from '../data/users.data';
import type { UserKey } from '../types';

Given('the user is on the login page', async function (this: CustomWorld) {
  await this.pages.login.open();
  await this.pages.login.expectLoaded();
});

Given(
  'the user is logged in as the {string} user',
  async function (this: CustomWorld, userKey: UserKey) {
    await loginAs(this.pages, userFor(userKey));
  },
);

Then('the products page should be displayed', async function (this: CustomWorld) {
  await this.pages.inventory.expectLoaded();
  await this.pages.header.expectVisible();
});

Then('the cart badge should show {int} item(s)', async function (this: CustomWorld, count: number) {
  await this.pages.header.expectCartCount(count);
});
