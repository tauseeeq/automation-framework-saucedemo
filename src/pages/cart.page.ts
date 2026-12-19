import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { CartListComponent } from '../components/cart-list.component';
import { expect } from '../utilities/assertions';

// Cart page (/cart.html)
export class CartPage extends BasePage {
  readonly items: CartListComponent;
  private readonly continueShoppingButton: Locator;
  private readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.items = new CartListComponent(page);
    this.continueShoppingButton = page.getByTestId('continue-shopping');
    this.checkoutButton = page.getByTestId('checkout');
  }

  async open(): Promise<void> {
    await this.goto('/cart.html');
  }

  async expectLoaded(): Promise<void> {
    await this.expectOnPage('/cart.html', 'Your Cart');
    await this.items.expectLoaded();
    await expect(this.continueShoppingButton).toBeEnabled();
    await expect(this.checkoutButton).toBeEnabled();
  }

  async remove(productName: string): Promise<void> {
    const line = this.items.line(productName);
    await line.getByRole('button', { name: 'Remove', exact: true }).click();
    await expect(line).toHaveCount(0);
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
