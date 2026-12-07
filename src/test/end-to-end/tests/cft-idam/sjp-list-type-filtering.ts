Feature('CFT IdAM user configure list - list type filtering');

Scenario(
    'I as a CFT IdAM user should be able to configure only SJP public list for Single Justice Procedure',
    async ({ I }) => {
        await I.loginAsCftUser();
        await I.click('#card-subscription-management');
        await I.waitForText('Your email subscriptions');
        await I.click('Add email subscription');
        await I.waitForText('How do you want to add an email subscription?');
        await I.see('You can only search for information that is currently published.');
        await I.click('#subscription-choice-1');
        await I.click('Continue');
        await I.checkOption('//*[@id="' + 9 + '"]');
        await I.click('Continue');
        await I.click('Confirm Subscriptions');
        await I.waitForText('Subscription(s) confirmed');
        await I.see('Your subscription(s) has been added successfully');

        await I.click('Email subscriptions');
        await I.waitForText('Single Justice Procedure');
        await I.click('Select which list types to receive');
        await I.waitForText('Select List Types');
        await I.click(locate('//input').withAttr({ value: 'Single Justice Procedure' }));
        await I.click('Apply filters');
        await I.see('Single Justice Procedure Public List');
        await I.seeCheckboxIsChecked('#SJP_PUBLIC_LIST');
        await I.dontSee('Single Justice Procedure Press List');
        await I.click('Continue');
        await I.waitForText('Court Subscription(s) refined');
        await I.see('Your subscription(s) has been amended successfully');

        await I.click('Email subscriptions');
        await I.click(locate('//tr').withText('Single Justice Procedure').find('a').withText('Unsubscribe'));
        await I.waitForText('Are you sure you want to remove this subscription?');
        await I.click('#unsubscribe-confirm');
        await I.click('Continue');
        await I.waitForText('Your subscription has been removed.');

        await I.logout();
    }
);
