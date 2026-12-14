import type { Page } from '@playwright/test';

export class HomePage {
  constructor(private readonly page: Page) {}

  async openLeads(): Promise<void> {
    await this.page.locator('a[href="index.php?module=Leads&action=index"]').click();
  }
}
