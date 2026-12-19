import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { expect } from '../utilities/assertions';
import type { CustomerInformation } from '../types';

// Checkout step one: customer information (/checkout-step-one.html)
export class CheckoutInformationPage extends BasePage {
  private readonly firstName: Locator;
  private readonly lastName: Locator;
  private readonly postalCode: Locator;
  private readonly continueButton: Locator;
  private readonly cancelButton: Locator;
  private readonly error: Locator;

  constructor(page: Page) {
    super(page);
    this.firstName = page.getByTestId('firstName');
    this.lastName = page.getByTestId('lastName');
    this.postalCode = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.cancelButton = page.getByTestId('cancel');
    this.error = page.getByTestId('error');
  }

  async expectLoaded(): Promise<void> {
    await this.expectOnPage('/checkout-step-one.html', 'Checkout: Your Information');
    await expect(this.firstName).toHaveAttribute('placeholder', 'First Name');
    await expect(this.lastName).toHaveAttribute('placeholder', 'Last Name');
    await expect(this.postalCode).toHaveAttribute('placeholder', 'Zip/Postal Code');
    await expect(this.continueButton).toBeEnabled();
    await expect(this.cancelButton).toBeEnabled();
  }

  // fills every field (empty strings clear a field) and continues
  async submit(info: CustomerInformation): Promise<void> {
    await this.firstName.fill(info.firstName);
    await this.lastName.fill(info.lastName);
    await this.postalCode.fill(info.postalCode);
    await this.continueButton.click();
  }

  // the error is shown and the user stays on this step
  async expectError(message: string): Promise<void> {
    await expect(this.error).toBeVisible();
    await expect(this.error).toHaveText(message);
    await this.expectOnPage('/checkout-step-one.html');
  }

  async expectLastName(value: string): Promise<void> {
    await expect(this.lastName).toHaveValue(value);
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }
}
