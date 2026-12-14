import 'dotenv/config';
import { expect, test } from '../../baseFixture/basefixture';
import { ExcelUtility } from '../../util/ExcelUtility';
import { PlaywrightUtil } from '../../util/playwrightutil';

test.describe('CRM lead management', () => {
  test('Create lead with postal code', async ({ page, loginPage, homePage, createLeadPage }) => {
    const username = process.env.CRM_USERNAME;
    const password = process.env.CRM_PASSWORD;
    if (!username || !password) {
      throw new Error('CRM_USERNAME and CRM_PASSWORD must be set in .env or the environment.');
    }

    const leads = await ExcelUtility.readLeadTestData();

    await loginPage.open();
    await loginPage.login(username, password);
    await expect(page).toHaveURL(/module=Home/);

    for (const [index, testData] of leads.entries()) {
      const uniqueId = `${PlaywrightUtil.createUniqueId()}-${index + 1}`;
      const lead = {
        ...testData,
        lastName: `${testData.lastName}${uniqueId}`,
        email: PlaywrightUtil.addUniqueSuffixToEmail(testData.email, uniqueId),
      };

      await homePage.openLeads();
      await createLeadPage.open();
      await createLeadPage.fillDetails(lead);
      await createLeadPage.save();
      await createLeadPage.expectDetails(lead);
    }
  });
});
