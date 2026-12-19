import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { CartListComponent } from '../components/cart-list.component';
import { expect } from '../utilities/assertions';
import { parsePrice } from '../utilities/price';
import type { OrderSummary } from '../types';

// Checkout step two: order overview (/checkout-step-two.html)
export class CheckoutOverviewPage extends BasePage {
  readonly items: CartListComponent;
  private readonly paymentLabel: Locator;
  private readonly paymentValue: Locator;
  private readonly shippingLabel: Locator;
  private readonly shippingValue: Locator;
  private readonly totalLabel: Locator;
  private readonly itemTotal: Locator;
  private readonly tax: Locator;
  private readonly total: Locator;
  private readonly finishButton: Locator;
  private readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page);
    this.items = new CartListComponent(page);
    this.paymentLabel = page.getByTestId('payment-info-label');
    this.paymentValue = page.getByTestId('payment-info-value');
    this.shippingLabel = page.getByTestId('shipping-info-label');
    this.shippingValue = page.getByTestId('shipping-info-value');
    this.totalLabel = page.getByTestId('total-info-label');
    this.itemTotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');
  }

  async expectLoaded(): Promise<void> {
    await this.expectOnPage('/checkout-step-two.html', 'Checkout: Overview');
    await this.items.expectLoaded();
    await expect(this.finishButton).toBeEnabled();
    await expect(this.cancelButton).toBeEnabled();
  }

  async expectPaymentAndShipping(payment: string, shipping: string): Promise<void> {
    await expect(this.paymentLabel).toHaveText('Payment Information:');
    await expect(this.paymentValue).toHaveText(payment);
    await expect(this.shippingLabel).toHaveText('Shipping Information:');
    await expect(this.shippingValue).toHaveText(shipping);
  }

  // reads the three amounts after checking their labels
  async readSummary(): Promise<OrderSummary> {
    await expect(this.totalLabel).toHaveText('Price Total');
    await expect(this.itemTotal).toHaveText(/^Item total: \$\d+\.\d{2}$/);
    await expect(this.tax).toHaveText(/^Tax: \$\d+\.\d{2}$/);
    await expect(this.total).toHaveText(/^Total: \$\d+\.\d{2}$/);
    return {
      itemTotal: parsePrice(await this.itemTotal.innerText()),
      tax: parsePrice(await this.tax.innerText()),
      total: parsePrice(await this.total.innerText()),
    };
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  // after clicking Finish the user is still on the overview (order not placed)
  async expectOrderNotPlaced(): Promise<void> {
    await this.expectLoaded();
    await expect(this.page.getByTestId('complete-header')).toBeHidden();
  }
}
