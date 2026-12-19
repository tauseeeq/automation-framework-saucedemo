import type { Locator, Page } from '@playwright/test';
import { expect } from '../utilities/assertions';
import { exactText, formatPrice } from '../utilities/text';
import type { Product } from '../types';

// Item list shared by the cart page and the checkout overview: both render
// the same "QTY / Description" rows.
export class CartListComponent {
  private readonly root: Locator;
  private readonly lines: Locator;

  constructor(private readonly page: Page) {
    this.root = page.getByTestId('cart-list');
    this.lines = this.root.getByTestId('inventory-item');
  }

  line(productName: string): Locator {
    return this.lines.filter({
      has: this.page.getByTestId('inventory-item-name').filter({ hasText: exactText(productName) }),
    });
  }

  async expectLoaded(): Promise<void> {
    await expect(this.root).toBeVisible();
    await expect(this.root.getByTestId('cart-quantity-label')).toHaveText('QTY');
    await expect(this.root.getByTestId('cart-desc-label')).toHaveText('Description');
  }

  // exactly these products, each with quantity 1, its description and its
  // catalogue price; order doesn't matter
  async expectExactly(products: readonly Product[]): Promise<void> {
    await expect(this.lines).toHaveCount(products.length);
    for (const product of products) {
      const line = this.line(product.name);
      await expect(line).toHaveCount(1);
      await expect(line.getByTestId('item-quantity')).toHaveText('1');
      await expect(line.getByTestId('inventory-item-desc')).toHaveText(product.description);
      await expect(line.getByTestId('inventory-item-price')).toHaveText(formatPrice(product.price));
    }
  }

  async expectEmpty(): Promise<void> {
    await expect(this.lines).toHaveCount(0);
  }
}
