import { World, setWorldConstructor, setDefaultTimeout } from '@cucumber/cucumber';
import type { IWorldOptions } from '@cucumber/cucumber';
import type { BrowserContext, Page } from '@playwright/test';
import { PageFactory } from '../fixtures/page-factory';
import { env } from '../utilities/env';
import type { CustomerInformation, OrderSummary, Product } from '../types';

setDefaultTimeout(env.stepTimeoutMs);

// Per-scenario world: one browser context and page, plus the state that
// steps and hooks share.
export class CustomWorld extends World {
  context!: BrowserContext;
  page!: Page;
  pages!: PageFactory;

  // what the cart is expected to hold, in the order products were added
  expectedCart: Product[] = [];

  // product the scenario is looking at on its details page
  currentProduct?: Product;

  // details entered on checkout step one
  customer?: CustomerInformation;

  // amounts read from the checkout overview
  orderSummary?: OrderSummary;

  // timing anchors for the duration logs in the hooks
  scenarioStartMs = 0;
  stepStartMs = 0;

  constructor(options: IWorldOptions) {
    super(options);
  }

  addToExpectedCart(product: Product): void {
    this.expectedCart.push(product);
  }

  removeFromExpectedCart(productName: string): void {
    this.expectedCart = this.expectedCart.filter((p) => p.name !== productName);
  }
}

setWorldConstructor(CustomWorld);
