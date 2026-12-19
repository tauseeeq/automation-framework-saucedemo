import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { expect } from '../utilities/assertions';
import { exactText, formatPrice } from '../utilities/text';
import type { Product, SortOption } from '../types';

export type CartButtonLabel = 'Add to cart' | 'Remove';

// Products / inventory page. Products are always picked by name, never by index.
export class InventoryPage extends BasePage {
  private readonly items: Locator;
  private readonly itemNames: Locator;
  private readonly itemDescriptions: Locator;
  private readonly itemPrices: Locator;
  private readonly sortSelect: Locator;
  private readonly activeSort: Locator;

  constructor(page: Page) {
    super(page);
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemDescriptions = page.getByTestId('inventory-item-desc');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.sortSelect = page.getByTestId('product-sort-container');
    this.activeSort = page.getByTestId('active-option');
  }

  // the card of one product, found by its exact name
  private card(productName: string): Locator {
    return this.items.filter({
      has: this.page.getByTestId('inventory-item-name').filter({ hasText: exactText(productName) }),
    });
  }

  private cartButton(productName: string, label: CartButtonLabel): Locator {
    return this.card(productName).getByRole('button', { name: label, exact: true });
  }

  async open(): Promise<void> {
    await this.goto('/inventory.html');
  }

  async expectLoaded(): Promise<void> {
    await this.expectOnPage('/inventory.html', 'Products');
    await expect(this.items.first()).toBeVisible();
  }

  // every card shows the expected name, description, price, image and an
  // enabled "Add to cart" button, in the given order
  async expectCatalogue(expected: readonly Product[]): Promise<void> {
    await expect(this.items).toHaveCount(expected.length);
    await expect(this.itemNames).toHaveText(expected.map((p) => p.name));
    await expect(this.itemDescriptions).toHaveText(expected.map((p) => p.description));
    await expect(this.itemPrices).toHaveText(expected.map((p) => formatPrice(p.price)));
    for (const product of expected) {
      const card = this.card(product.name);
      const image = card.getByRole('img', { name: product.name, exact: true });
      await expect(image).toBeVisible();
      // the broken-image placeholder is what problem_user sees
      await expect(image).not.toHaveAttribute('src', /sl-404/);
      await expect(this.cartButton(product.name, 'Add to cart')).toBeEnabled();
    }
  }

  async expectSortOptions(options: readonly SortOption[]): Promise<void> {
    await expect(this.sortSelect.getByRole('option')).toHaveText([...options]);
  }

  async expectActiveSort(option: SortOption): Promise<void> {
    await expect(this.activeSort).toHaveText(option);
  }

  // picks an option without asserting the result (for users whose sort is broken)
  async chooseSortOption(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption({ label: option });
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.chooseSortOption(option);
    await this.expectActiveSort(option);
  }

  // the broken-image placeholder (sl-404) is a known defect of some test users
  async expectImageBroken(productName: string, broken: boolean): Promise<void> {
    const image = this.card(productName).getByRole('img', { name: productName, exact: true });
    await expect(image).toBeVisible();
    if (broken) {
      await expect(image).toHaveAttribute('src', /sl-404/);
    } else {
      await expect(image).not.toHaveAttribute('src', /sl-404/);
    }
  }

  async expectProductOrder(productNames: string[]): Promise<void> {
    await expect(this.itemNames).toHaveText(productNames);
  }

  async displayedPrices(): Promise<string[]> {
    return this.itemPrices.allInnerTexts();
  }

  // clicks a card's cart button without asserting the outcome
  async clickCartButton(productName: string, label: CartButtonLabel): Promise<void> {
    await this.cartButton(productName, label).click();
  }

  // adds from the card and waits for the button to flip to "Remove"
  async addToCart(productName: string): Promise<void> {
    await this.clickCartButton(productName, 'Add to cart');
    await this.expectCartButton(productName, 'Remove');
  }

  async removeFromCart(productName: string): Promise<void> {
    await this.clickCartButton(productName, 'Remove');
    await this.expectCartButton(productName, 'Add to cart');
  }

  async expectCartButton(productName: string, label: CartButtonLabel): Promise<void> {
    await expect(this.cartButton(productName, label)).toBeVisible();
    await expect(this.cartButton(productName, label)).toBeEnabled();
  }

  async openProduct(productName: string): Promise<void> {
    await this.card(productName).getByTestId('inventory-item-name').click();
  }
}
