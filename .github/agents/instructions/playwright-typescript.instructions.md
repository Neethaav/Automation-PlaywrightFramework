---
applyTo: "**/*.ts"git push -u origin main

---

# Playwright TypeScript project instructions

Follow the existing framework structure. Keep tests readable, locators stable, and failures explicit.

## Framework structure

- `tests/lead/`: scenario specs, such as `CreateLead.spec.ts`.
- `baseFixture/basefixture.ts`: custom Playwright fixtures for page objects.
- `pages/`: page objects (`LoginPage`, `HomePage`, `CreateLeadPage`).
- `util/`: shared helpers, including `ExcelUtility` and `PlaywrightUtil`.
- `testdata/`: test data files such as `data.xlsx`.
- `playwright.config.ts`: projects, base URL, and `.env` loading.
- `.github/agents/instructions/`: repository TypeScript/Playwright conventions.
- `.github/agents/skills/`: reusable, task-specific Playwright guidance.

```text
playwrightFramework/
├── .github/
│   └── agents/
│       ├── instructions/
│       │   └── playwright-typescript.instructions.md
│       └── skills/
│           └── playwright.e2e-testing.md
├── baseFixture/
│   └── basefixture.ts
├── pages/
│   ├── LoginPage.ts
│   ├── HomePage.ts
│   └── CreateLeadPage.ts
├── testdata/
│   └── data.xlsx
├── tests/
│   └── lead/
│       └── CreateLead.spec.ts
├── util/
│   ├── ExcelUtility.ts
│   └── playwrightutil.ts
├── .env
└── playwright.config.ts
```

Add a new scenario under the relevant `tests/<feature>/` directory. Put reusable UI behavior in a page object, common setup in `baseFixture`, and data parsing or generic helpers in `util`.

## Assertions

- Assert observable outcomes, not that an action method was called.
- Use Playwright's auto-retrying `expect` matchers (`toBeVisible`, `toHaveURL`, `toHaveText`, `toHaveValue`, etc.).
- Assert important transitions, such as successful login, and the final business result.
- Keep assertion helpers in page objects named `expect...` when they encapsulate a page-level verification. Use the `expect` exported by `baseFixture` in specs for scenario-level checks.
- Use exact text when the UI value should match exactly; use a regular expression when only a stable part of the value matters.
- Let failed assertions fail the test. Do not catch assertion errors or replace them with success-shaped fallbacks.

Correct:

```ts
await expect(page).toHaveURL(/module=Home/);
await expect(page.getByRole('heading', { name: 'Lead Information' })).toBeVisible();
```

Also correct for this codebase's page-object pattern:

```ts
async expectDetails(details: LeadDetails): Promise<void> {
  await expect(this.page.getByText(details.lastName, { exact: true })).toBeVisible();
  await expect(this.page.getByText(details.email, { exact: true })).toBeVisible();
}
```

Wrong:

```ts
expect(await locator.isVisible()).toBe(true); // one-time check; no auto-retry
await page.waitForTimeout(1000);              // timing guess, not an assertion
expect(true).toBe(true);                       // proves nothing about the UI
```

## Locators and element names

- Prefer accessible, user-facing locators: `getByRole`, `getByLabel`, `getByPlaceholder`, and `getByText`.
- For this legacy CRM, use a unique stable attribute such as `input[name="email"]` when the UI has no reliable accessible label.
- Give locator variables names that describe both the control and purpose: `emailInput`, `loginButton`, `createLeadLink`.
- Keep selectors close to the page object that owns them. Avoid scattering selectors throughout specs.
- Use exact accessible names where possible. Scope locators to a form or section when the same control appears more than once.
- Use `.first()` or `.nth()` only when duplicate controls are understood and the choice is intentional; prefer scoping over positional selection.

Correct:

```ts
private readonly emailInput = this.page.locator('input[name="email"]');
private readonly loginButton = this.page.getByRole('button', { name: 'Login' });
```

Wrong:

```ts
const e1 = page.locator('input').nth(8);
await page.locator('text=Save').first().click(); // ambiguous and position-dependent
```

## Page objects and method names

- Use PascalCase class names that describe a page: `LoginPage`, `HomePage`, `CreateLeadPage`.
- Use lowerCamelCase method names that start with an action or clear expectation: `open`, `login`, `openLeads`, `fillDetails`, `save`, `expectDetails`.
- Keep page objects responsible for locators and page-level interactions. Specs should describe the scenario and its data.
- Give methods one clear purpose. Keep form filling and submission separate when that makes steps easier to understand.
- Use explicit TypeScript parameter and return types, and prefer domain interfaces such as `LeadDetails`.
- Do not use vague names (`doWork`, `clickThing`, `data1`), UI details in unrelated helpers, or `any` where a concrete type is available.

Correct:

```ts
async fillDetails(details: LeadDetails): Promise<void> {
  await this.firstNameInput.fill(details.firstName);
  await this.lastNameInput.fill(details.lastName);
}
```

Wrong:

```ts
async click(): Promise<any> {
  // The intent and return contract are unclear.
}
```

## Specs, fixtures, and test data

- Import the extended `test` from `baseFixture/basefixture`; do not import the unextended `test` in specs that use custom page-object fixtures.
- Keep each test title focused on one user-visible behavior. Use `test.describe` to group related scenarios.
- Use fixtures to construct page objects with Playwright's per-test `page`; do not share a `Page` or mutable browser state between tests.
- Read lead data through `ExcelUtility.readLeadTestData()` rather than embedding workbook parsing in a spec.
- Keep workbook headers and validation in sync with `LeadDetails`; report missing sheets, headers, or values as explicit errors.
- Make created records unique across repeated and parallel runs. Keep values synthetic and use reserved `example.com` email addresses.
- Read credentials from `CRM_USERNAME` and `CRM_PASSWORD`. Never hard-code, print, or commit credentials; `.env` must remain ignored.
- Do not add `test.only`, arbitrary sleeps, broad catches, or silent retries.

## Example scenario shape

```ts
import { expect, test } from '../../baseFixture/basefixture';
import { ExcelUtility } from '../../util/ExcelUtility';

test.describe('CRM lead management', () => {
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
});
```

## Validation

Run the narrowest Playwright test that covers the change, then expand only if needed. Check test discovery if Playwright reports that no tests were found. Do not treat successful test discovery as a passing test; confirm the scenario actually ran and passed.