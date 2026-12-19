import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { expect } from '../utilities/assertions';
import type { UserCredentials } from '../types';

// Login page ("/"). The same form is also rendered on any protected URL
// visited without a session, together with an error message.
export class LoginPage extends BasePage {
  private readonly username: Locator;
  private readonly password: Locator;
  private readonly loginButton: Locator;
  private readonly error: Locator;
  private readonly errorCloseButton: Locator;
  private readonly acceptedCredentials: Locator;

  constructor(page: Page) {
    super(page);
    this.username = page.getByTestId('username');
    this.password = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.error = page.getByTestId('error');
    this.errorCloseButton = page.getByTestId('error-button');
    this.acceptedCredentials = page.getByTestId('login-credentials');
  }

  async open(): Promise<void> {
    await this.goto('/');
  }

  // navigates straight to a path, e.g. a protected page while logged out
  async openPath(path: string): Promise<void> {
    await this.goto(path);
  }

  async expectLoaded(): Promise<void> {
    await expect(this.username).toBeVisible();
    await expect(this.username).toHaveAttribute('placeholder', 'Username');
    await expect(this.password).toBeVisible();
    await expect(this.password).toHaveAttribute('placeholder', 'Password');
    await expect(this.password).toHaveAttribute('type', 'password');
    await expect(this.loginButton).toBeEnabled();
    await expect(this.loginButton).toHaveValue('Login');
    await expect(this.acceptedCredentials).toContainText('Accepted usernames are:');
  }

  // the root URL, with an empty form and no error (e.g. right after logout)
  async expectFreshLoginPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/$/);
    await this.expectLoaded();
    await expect(this.username).toHaveValue('');
    await expect(this.password).toHaveValue('');
    await expect(this.error).toBeHidden();
  }

  async submit(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginButton.click();
  }

  async login(credentials: UserCredentials): Promise<void> {
    await this.submit(credentials.username, credentials.password);
  }

  // error banner text plus the red error state on both inputs. Every input
  // always has the "input_error" class; the standalone "error" class is the
  // one that marks the error state.
  async expectError(message: string): Promise<void> {
    await expect(this.error).toBeVisible();
    await expect(this.error).toHaveText(message);
    await expect(this.username).toHaveClass(/\berror\b/);
    await expect(this.password).toHaveClass(/\berror\b/);
  }

  // a failed attempt keeps the user on the login page
  async expectStillOnLoginPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/$/);
    await expect(this.loginButton).toBeVisible();
  }

  // a protected page opened without a session redirects to the login page,
  // whose error names the page that was refused
  async expectAccessDenied(message: string): Promise<void> {
    await expect(this.page).toHaveURL(/\/$/);
    await this.expectLoaded();
    await expect(this.error).toHaveText(message);
  }

  async dismissError(): Promise<void> {
    await this.errorCloseButton.click();
  }

  async expectNoError(): Promise<void> {
    await expect(this.error).toBeHidden();
    await expect(this.username).not.toHaveClass(/\berror\b/);
    await expect(this.password).not.toHaveClass(/\berror\b/);
  }
}
