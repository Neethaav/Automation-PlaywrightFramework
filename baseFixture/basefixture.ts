import { expect, test as base } from '@playwright/test';
import { CreateLeadPage } from '../pages/CreateLeadPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';

type BaseFixtures = {
  loginPage: LoginPage;
  homePage: HomePage;
  createLeadPage: CreateLeadPage;
};

export const test = base.extend<BaseFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  createLeadPage: async ({ page }, use) => {
    await use(new CreateLeadPage(page));
  },
});

export { expect };
