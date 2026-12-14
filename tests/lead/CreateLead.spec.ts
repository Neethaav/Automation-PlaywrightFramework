import doenv from 'dotenv';
import { expect, test } from '../../baseFixture/basefixture';
import { ExcelUtility } from '../../util/ExcelUtility';
import { PlaywrightUtil } from '../../util/playwrightutil';

test.describe('CRM lead management', () => {
  test('Create lead', async ({ page, loginPage, homePage, createLeadPage }) => {
    const username = process.env.CRM_USERNAME;
    const password = process.env.CRM_PASSWORD;
    if (!username || !password) {
      throw new Error('CRM_USERNAME and CRM_PASSWORD must be set in .env or the environment.');
    }

    const leads = await ExcelUtility.readLeadTestData();

    // 1. Open the CRM sign-in page.
    await loginPage.open();

    // 2. Sign in with the configured CRM credentials.
    await loginPage.login(username, password);
    await expect(page).toHaveURL(/module=Home/);

    for (const [index, testData] of leads.entries()) {
      const uniqueId = `${PlaywrightUtil.createUniqueId()}-${index + 1}`;
      const lead = {
        ...testData,
        lastName: `${testData.lastName}${uniqueId}`,
        email: PlaywrightUtil.addUniqueSuffixToEmail(testData.email, uniqueId),
      };

      // 3. Navigate to the Leads area.
      await homePage.openLeads();

      // 4. Open the add/create lead form.
      await createLeadPage.open();

      // 5. Enter valid lead details from the Excel test data.
      await createLeadPage.fillDetails(lead);

      // 6. Submit the new lead.
      await createLeadPage.save();

      // 7. Verify the created lead appears in the leads UI.
      await createLeadPage.expectDetails(lead);
    }
  });
});
