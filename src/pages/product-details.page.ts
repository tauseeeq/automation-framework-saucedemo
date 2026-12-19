import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { expect } from '../utilities/assertions';
import { formatPrice } from '../utilities/text';
import type { Product } from '../types';
import type { CartButtonLabel } from './inventory.page';

// Single product page (/inventory-item.html?id=N)
export class ProductDetailsPage extends BasePage {
  private readonly details: Locator;
  private readonly name: Locator;
  private readonly description: Locator;
  private readonly price: Locator;
  private readonly backButton: Locator;

  constructor(page: Page) {
    super(page);
    this.details = page.getByTestId('inventory-item');
    this.name = this.details.getByTestId('inventory-item-name');
    this.description = this.details.getByTestId('inventory-item-desc');
    this.price = this.details.getByTestId('inventory-item-price');
    this.backButton = page.getByTestId('back-to-products');
  }

  private cartButton(label: CartButtonLabel): Locator {
    return this.details.getByRole('button', { name: label, exact: true });
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/inventory-item\.html\?id=\d+$/);
    await expect(this.backButton).toHaveText('Back to products');
    await expect(this.details).toHaveCount(1);
  }

  async expectProduct(product: Product): Promise<void> {
    await expect(this.name).toHaveText(product.name);
    await expect(this.description).toHaveText(product.description);
    await expect(this.price).toHaveText(formatPrice(product.price));
    const image = this.details.getByRole('img', { name: product.name, exact: true });
    await expect(image).toBeVisible();
    await expect(image).not.toHaveAttribute('src', /sl-404/);
  }

  // the page shows some other product than the one that was clicked
  async expectNotProduct(productName: string): Promise<void> {
    await expect(this.name).toBeVisible();
    await expect(this.name).not.toHaveText(productName);
  }

  async addToCart(): Promise<void> {
    await this.cartButton('Add to cart').click();
    await this.expectCartButton('Remove');
  }

  async expectCartButton(label: CartButtonLabel): Promise<void> {
    await expect(this.cartButton(label)).toBeVisible();
    await expect(this.cartButton(label)).toBeEnabled();
  }

  async backToProducts(): Promise<void> {
    await this.backButton.click();
  }
}
