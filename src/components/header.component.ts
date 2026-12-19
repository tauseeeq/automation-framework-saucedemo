import type { Locator, Page } from '@playwright/test';
import { expect } from '../utilities/assertions';

// Top header shown on every page after login: logo and cart link with badge
export class HeaderComponent {
  private readonly root: Locator;
  private readonly cartLink: Locator;
  private readonly cartBadge: Locator;

  constructor(page: Page) {
    this.root = page.getByTestId('primary-header');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  async expectVisible(): Promise<void> {
    await expect(this.root).toBeVisible();
    await expect(this.root.getByText('Swag Labs', { exact: true })).toBeVisible();
    await expect(this.cartLink).toBeVisible();
  }

  // no badge at all when the cart is empty
  async expectCartCount(count: number): Promise<void> {
    if (count === 0) {
      await expect(this.cartBadge).toBeHidden();
    } else {
      await expect(this.cartBadge).toHaveText(String(count));
    }
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
