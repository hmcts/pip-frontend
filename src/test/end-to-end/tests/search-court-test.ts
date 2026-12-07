import * as Assert from 'assert';
import { config as testConfig } from '../../config';

Feature('Search for court or tribunal');

const invalidCourtName = 'InvalidCourt';

Scenario('I should be able to view error summary if no results', async ({ I }) => {
    await I.usePlaywrightTo('Go to search page', async ({ page }) => {
        await page.goto(testConfig.TEST_URL + '/search');
    });
    await I.waitForText('What court or tribunal are you interested in?');
    await I.fillField('#search-input', invalidCourtName);
    await I.see('No results found');

    await I.click('Continue');
    await I.waitForText('No results found');
    await I.see('There is nothing matching your criteria');
});

Scenario('I should be able to view error summary in Welsh if no results', async ({ I }) => {
    await I.usePlaywrightTo('Go to search page', async ({ page }) => {
        await page.goto(testConfig.TEST_URL + '/search');
    });
    await I.waitForText('What court or tribunal are you interested in?');
    await I.click(locate('//a').withText('Cymraeg'));
    await I.waitForText('Ym mha lys neu dribiwnlys y mae gennych ddiddordeb?');
    await I.fillField('#search-input', invalidCourtName);
    await I.see('Ni ddaethpwyd o hyd i unrhyw ganlyniad');

    // The field needs to be cleared first before continuing because the dropdown is hiding the button
    await I.clearField('#search-input');
    await I.click('Parhau');
    await I.waitForText('Ni ddaethpwyd o hyd i unrhyw ganlyniad');
    await I.see("Nid oes dim sy'n cyfateb i'ch meini prawf");
}).tag('@Nightly');

Scenario(
    'As a user when I search I should be able to view dynamic court list to present as the first matching focussed results',
    async ({ I }) => {
        await I.usePlaywrightTo('Go to search page', async ({ page }) => {
            await page.goto(testConfig.TEST_URL + '/search');
        });
        await I.waitForText('What court or tribunal are you interested in?');
        await I.fillField('#search-input', 'Mil');
        const firstListItem = (await I.grabTextFrom(locate('#search-input__option--0'))).trim();
        Assert.ok(firstListItem.startsWith('Mil'));
    }
)
    .tag('@Nightly')
    .tag('@Smoke');
