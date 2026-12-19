import type { Locator, Page } from '@playwright/test';
import { expect } from '../utilities/assertions';

// Burger side menu (All Items, About, Logout, Reset App State)
export class SideMenuComponent {
  private readonly openButton: Locator;
  private readonly closeButton: Locator;
  private readonly allItemsLink: Locator;
  private readonly aboutLink: Locator;
  private readonly logoutLink: Locator;
  private readonly resetLink: Locator;

  constructor(page: Page) {
    this.openButton = page.getByRole('button', { name: 'Open Menu' });
    this.closeButton = page.getByRole('button', { name: 'Close Menu' });
    this.allItemsLink = page.getByTestId('inventory-sidebar-link');
    this.aboutLink = page.getByTestId('about-sidebar-link');
    this.logoutLink = page.getByTestId('logout-sidebar-link');
    this.resetLink = page.getByTestId('reset-sidebar-link');
  }

  // opens the menu and waits for its slide-in animation to show the links
  async open(): Promise<void> {
    await this.openButton.click();
    await expect(this.logoutLink).toBeVisible();
  }

  async expectStandardLinks(): Promise<void> {
    await expect(this.allItemsLink).toHaveText('All Items');
    await expect(this.aboutLink).toHaveText('About');
    await expect(this.aboutLink).toHaveAttribute('href', 'https://saucelabs.com/');
    await expect(this.logoutLink).toHaveText('Logout');
    await expect(this.resetLink).toHaveText('Reset App State');
    await expect(this.closeButton).toBeVisible();
  }

  // the menu must already be open
  async clickLogout(): Promise<void> {
    await this.logoutLink.click();
  }

  // full journey from a closed menu
  async logout(): Promise<void> {
    await this.open();
    await this.clickLogout();
  }
}
