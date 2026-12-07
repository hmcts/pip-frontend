import { config as testConfig } from '../../config';

Feature('Banner navigation and links');

Scenario('Unverified user - all banner navigation links should take user to the correct pages', async ({ I }) => {
    await I.usePlaywrightTo('Go to search page', async ({ page }) => {
        await page.goto(testConfig.TEST_URL + '/view-option');
    });
    await I.waitForText('What do you want to do?');
    await I.click(locate('//a').withText('Court and tribunal hearings'));
    await I.waitForText('Court and tribunal hearings');
    await I.click('Continue');
    await I.waitForText('What do you want to do?');
    await I.click('Find a court or tribunal');
    await I.click('Continue');
    await I.waitForText('What court or tribunal are you interested in?');
    await I.click(locate('//a').withText('Cymraeg'));
    await I.waitForText('Ym mha lys neu dribiwnlys y mae gennych ddiddordeb?');

    await I.click(locate('//a').withText('English'));
    await I.click(locate('//a').withText('Court and tribunal hearings'));
    await I.waitForText('Court and tribunal hearings');
    await I.click('Continue');
    await I.waitForText('What do you want to do?');
    await I.click('Find a Single Justice Procedure case');
    await I.click('Continue');
    await I.waitForText('What do you want to view from Single Justice Procedure?');
}).tag('@CrossBrowser');

Scenario('Verified user - all banner navigation links should take user to the correct pages', async ({ I }) => {
    await I.loginAsMediaUser();
    await I.click(locate('//li').withText('Email subscriptions'));
    await I.waitForText('Your email subscriptions');
    await I.click(locate('//li').withText('Dashboard'));
    await I.waitForText('Your account');
    await I.logout();
}).tag('@CrossBrowser');

Scenario('CFT user - all banner navigation links should take user to the correct pages', async ({ I }) => {
    await I.loginAsCftUser();
    await I.click(locate('//li').withText('Email subscriptions'));
    await I.waitForText('Your email subscriptions');
    await I.click(locate('//li').withText('Dashboard'));
    await I.waitForText('Your account');
    await I.logout();
}).tag('@CrossBrowser');

Scenario('Admin user - all banner navigation links should take user to the correct pages', async ({ I }) => {
    await I.loginAsSsoAdminLocal();
    await I.click(locate('//li').withText('Dashboard'));
    await I.waitForText('Your Dashboard');
    await I.logoutSsoAdminLocal();
}).tag('@CrossBrowser');

Scenario('System admin user - all banner navigation links should take user to the correct pages', async ({ I }) => {
    await I.loginAsSsoSystemAdmin();
    await I.click(locate('//li').withText('Admin Dashboard'));
    await I.waitForText('Your Dashboard');
    await I.click(locate('//li').withText('Dashboard'));
    await I.waitForText('System Admin Dashboard');
    await I.logoutSsoSystemAdmin();
}).tag('@CrossBrowser');

Scenario('Home page links should take user to the correct pages', async ({ I }) => {
    await I.usePlaywrightTo('Go to home page', async ({ page }) => {
        await page.goto(testConfig.TEST_URL + '/');
    });
    await I.waitForText('Court and tribunal hearings');
    await I.click(locate('//a').withText('sign in'));
    await I.waitForText('How do you want to sign in?');
    await I.click(locate('//a').withText('Court and tribunal hearings'));
    await I.click(locate('//a').withText('Welsh (Cymraeg)'));
    await I.waitForText('Gwrandawiadau llys a thribiwnlys');
    await I.click(locate('//a').withText('Saesneg (English)'));
    await I.waitForText('Court and tribunal hearings');
})
    .tag('@CrossBrowser')
    .tag('@Smoke');
