import { expect, type Page } from '@playwright/test';

export interface LeadDetails {
  firstName: string;
  lastName: string;
  company: string;
  phone: string;
  email: string;
  postalCode: string;
}

export class CreateLeadPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page
      .locator('a[href="index.php?module=Leads&action=EditView&return_action=DetailView&parenttab=Marketing"]')
      .click();
  }

  async fillDetails(details: LeadDetails): Promise<void> {
    await this.page.locator('input[name="firstname"]').fill(details.firstName);
    await this.page.locator('input[name="lastname"]').fill(details.lastName);
    await this.page.locator('input[name="company"]').fill(details.company);
    await this.page.locator('input[name="phone"]').fill(details.phone);
    await this.page.locator('input[name="email"]').fill(details.email);
    await this.page.locator('input[name="code"]').fill(details.postalCode);
  }

  async save(): Promise<void> {
    await this.page.locator('input[type="submit"][value="  Save  "]').first().click();
  }

  async expectDetails(details: LeadDetails): Promise<void> {
    await expect(this.page.getByText(details.lastName, { exact: true })).toBeVisible();
    await expect(this.page.getByText(details.company, { exact: true })).toBeVisible();
    await expect(this.page.getByText(details.email, { exact: true })).toBeVisible();
    await expect(this.page.getByText(details.postalCode, { exact: true })).toBeVisible();
  }
}
