import type { Page } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async login(username: string, password: string): Promise<void> {
    await this.page.locator('input[name="user_name"]').fill(username);
    await this.page.locator('input[name="user_password"]').fill(password);
    await this.page.getByRole('button', { name: 'Login' }).click();
  }
}
