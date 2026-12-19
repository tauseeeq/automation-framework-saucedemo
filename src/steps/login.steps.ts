import { When, Then } from '@cucumber/cucumber';
import type { DataTable } from '@cucumber/cucumber';
import { CustomWorld } from '../support/world';
import { resolvePassword, resolveUsername, userFor } from '../data/users.data';
import { protectedPageError } from '../data/messages.data';
import type { UserKey } from '../types';

When('the user logs in as the {string} user', async function (this: CustomWorld, userKey: UserKey) {
  await this.pages.login.login(userFor(userKey));
});

// each row is a separate attempt from a freshly opened login page
Then(
  'each of these login attempts should be rejected with its error message:',
  async function (this: CustomWorld, table: DataTable) {
    for (const row of table.hashes()) {
      await this.pages.login.open();
      await this.pages.login.submit(resolveUsername(row.user), resolvePassword(row.password));
      await this.pages.login.expectError(row.error);
      await this.pages.login.expectStillOnLoginPage();
    }
  },
);

When('the user dismisses the error message', async function (this: CustomWorld) {
  await this.pages.login.dismissError();
});

Then('no login error should be shown', async function (this: CustomWorld) {
  await this.pages.login.expectNoError();
});

When('the user logs out from the side menu', async function (this: CustomWorld) {
  await this.pages.menu.open();
  await this.pages.menu.expectStandardLinks();
  await this.pages.menu.clickLogout();
});

Then('the login page should be displayed with an empty form', async function (this: CustomWorld) {
  await this.pages.login.expectFreshLoginPage();
});

Then(
  'these pages should require logging in again:',
  async function (this: CustomWorld, table: DataTable) {
    for (const { path } of table.hashes()) {
      await this.pages.login.openPath(path);
      await this.pages.login.expectAccessDenied(protectedPageError(path));
    }
  },
);
