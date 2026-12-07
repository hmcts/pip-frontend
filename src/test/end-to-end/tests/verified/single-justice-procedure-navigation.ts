Feature('Verified user Single Justice Procedure page navigation');

Scenario('I as a verified user should be able to navigate to Single Justice Procedure page', async ({ I }) => {
    await I.loginAsMediaUser();
    await I.see('Single Justice Procedure cases');
    await I.see(
        'Cases ready to be decided by a magistrate without a hearing. Includes TV licensing, minor traffic offences such as speeding and more.'
    );
    await I.click('#card-summary-of-publications\\?locationId\\=9');
    await I.waitForText('What do you want to view from Single Justice Procedure?');

    await I.click('Dashboard');
    await I.click('#card-search');
    await I.see('What court or tribunal are you interested in?');
    await I.fillField('#search-input', 'Single Justice Procedure');
    await I.click('Continue');
    await I.waitForText('What do you want to view from Single Justice Procedure?');

    await I.logout();
});
