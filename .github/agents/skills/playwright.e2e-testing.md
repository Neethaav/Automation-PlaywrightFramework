---
name: playwright.e2e-testing
description: Create, update, and troubleshoot Playwright TypeScript end-to-end tests using this repository's fixtures, page objects, utilities, and test data.
---

# Playwright E2E testing for this codebase

Use this skill when adding or maintaining browser-based end-to-end tests in this repository.

## Repository map

- Specs: `tests/<feature>/*.spec.ts` (the CRM lead scenario is in `tests/lead/CreateLead.spec.ts`).
- Custom fixtures: `baseFixture/basefixture.ts`.
- Page objects: `pages/LoginPage.ts`, `pages/HomePage.ts`, and `pages/CreateLeadPage.ts`.
- Utilities: `util/ExcelUtility.ts` and `util/playwrightutil.ts`.
- Workbook: `testdata/data.xlsx`, with a `Leads` sheet and `First Name`, `Last Name`, `Company`, `Phone`, and `Email` columns.
- Browser configuration and `.env` loading: `playwright.config.ts`.

## Workflow

1. Inspect the existing spec, fixture, page objects, and relevant utility before changing the test.
2. Keep the spec as the scenario coordinator: use the custom fixtures, read data via `ExcelUtility`, and call page-object methods.
3. Keep selectors and UI behavior in the owning page object. Prefer accessible locators; for this legacy CRM, use stable `name` attributes or specific links where accessible names are unavailable.
4. Add meaningful auto-waiting assertions for key transitions and the final user-visible result. Use `expect` from `baseFixture/basefixture` for spec-level assertions, and clear `expect...` methods for page-level checks where appropriate.
5. Use `PlaywrightUtil` for test-unique identifiers. Keep data synthetic; use `example.com` for test emails.
6. Validate missing or malformed workbook data explicitly. Do not silently substitute defaults.
7. Run the narrowest matching Playwright test and confirm it actually executed and passed.

## Code conventions

- Use PascalCase for classes and interfaces and lowerCamelCase for methods and variables.
- Name methods by intention (`openLeads`, `fillDetails`, `save`, `expectDetails`), not by generic mechanics (`doAction`, `click1`).
- Use explicit parameter and return types. Keep `LeadDetails` as the shared domain shape for lead inputs.
- Do not use fixed sleeps, `page.waitForTimeout`, arbitrary positional selectors, broad error catches, or `any` when a specific type fits.
- Keep credentials in `CRM_USERNAME` and `CRM_PASSWORD`, loaded from the ignored `.env` file or CI environment. Never include secret values in source or logs.
- Avoid unrelated refactors when fixing or extending a scenario.

## Example

```ts
import { expect, test } from '../../baseFixture/basefixture';
import { ExcelUtility } from '../../util/ExcelUtility';

test('Create lead', async ({ page, loginPage, homePage, createLeadPage }) => {
  const leads = await ExcelUtility.readLeadTestData();

  await loginPage.open();
  await loginPage.login(username, password);
  await expect(page).toHaveURL(/module=Home/);

  await homePage.openLeads();
  await createLeadPage.open();
  await createLeadPage.fillDetails(lead);
  await createLeadPage.save();
  await createLeadPage.expectDetails(lead);
});
```

The example shows the framework pattern; use the actual workbook iteration and environment-credential guards from the scenario being edited.