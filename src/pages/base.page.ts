import type { Locator, Page } from '@playwright/test';
import { expect } from '../utilities/assertions';
import { urlEndingWith } from '../utilities/text';

// Base for all page objects. goto() is relative to the context baseURL,
// so page classes never hardcode environment URLs.
export abstract class BasePage {
  // secondary-header title shown on every page after login ("Products", "Your Cart", ...)
  protected readonly pageTitle: Locator;

  constructor(protected readonly page: Page) {
    this.pageTitle = page.getByTestId('title');
  }

  protected async goto(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  // checks the URL path and, when given, the page title
  protected async expectOnPage(path: string, title?: string): Promise<void> {
    await expect(this.page).toHaveURL(urlEndingWith(path));
    if (title !== undefined) {
      await expect(this.pageTitle).toHaveText(title);
    }
  }
}
