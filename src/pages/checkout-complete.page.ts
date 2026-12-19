import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { expect } from '../utilities/assertions';

// Order confirmation (/checkout-complete.html)
export class CheckoutCompletePage extends BasePage {
  private readonly header: Locator;
  private readonly text: Locator;
  private readonly image: Locator;
  private readonly backHomeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = page.getByTestId('complete-header');
    this.text = page.getByTestId('complete-text');
    this.image = page.getByTestId('pony-express');
    this.backHomeButton = page.getByTestId('back-to-products');
  }

  async expectOrderComplete(header: string, text: string): Promise<void> {
    await this.expectOnPage('/checkout-complete.html', 'Checkout: Complete!');
    await expect(this.header).toHaveText(header);
    await expect(this.text).toHaveText(text);
    await expect(this.image).toBeVisible();
    await expect(this.backHomeButton).toHaveText('Back Home');
  }

  async backHome(): Promise<void> {
    await this.backHomeButton.click();
  }
}
