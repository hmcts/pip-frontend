import { config as testConfig } from '../../config';
import { tryTo } from 'codeceptjs/effects';

Feature('Login');

Scenario('I as a media user should be able to sign-in with the valid credentials', async ({ I }) => {
    await I.loginAsMediaUser();
    await I.logout();
})
    .tag('@CrossBrowser')
    .tag('@Smoke');

Scenario(
    'I as a media user should be able to see proper error messages when username or password fields are empty',
    async ({ I }) => {
        await I.loginTestMediaUser('', '');
        await I.waitForText('Please enter your Email Address');
        await I.see('Please enter your password');
    }
).tag('@Nightly');

Scenario(
    'I as a media user should be able to see proper error message when username or password is wrong',
    async ({ I }) => {
        await I.loginTestMediaUser('email@justice.gov.uk', 'password');
        await I.waitForText('Invalid username or password.');
    }
).tag('@Nightly');

Scenario(
    'I as a media user should be able to see proper error message when username is not a valid email address',
    async ({ I }) => {
        await I.loginTestMediaUser('email..@justice.gov.uk', 'password');
        await I.waitForText('Please enter a valid email address.');
    }
).tag('@Nightly');

Scenario('I as a media user should be able to see the beta tag and feedback link when logging in', async ({ I }) => {
    await I.usePlaywrightTo('Go to home page', async ({ page }) => {
        await page.goto(testConfig.TEST_URL + '/sign-in');
    });
    await I.waitForText('With a Court and tribunal hearings account');
    await I.click('With a Court and tribunal hearings account');
    await I.click('Continue');
    await I.waitForText('Sign in with your email address');
    await I.seeBetaFeedbackOnPage('b2c/login');
    await I.executeScript('window.history.back();');
    await I.click('Forgot your password?');
    await I.waitForText('Please provide the following details.');
    await I.seeBetaFeedbackOnPage('b2c/reset-pw');
});

Scenario('I as a CFT user should be able to sign-in with the valid credentials in English', async ({ I }) => {
    await I.loginAsCftUser();
    await I.logout();
})
    .tag('@CrossBrowser')
    .tag('@Smoke');

Scenario('I as a CFT user should be able to sign-in with the valid credentials in Welsh', async ({ I }) => {
    await I.loginAsCftUserInWelsh(secret(testConfig.CFT_USERNAME), secret(testConfig.CFT_PASSWORD));
    await I.waitForText('Eich cyfrif');
    await I.logoutWelsh();
}).tag('@Nightly');

Scenario(
    'I as a CFT user should be able to see proper error message when email is invalid in English',
    async ({ I }) => {
        await I.loginTestCftUser(testConfig.CFT_INVALID_USERNAME, testConfig.CFT_INVALID_PASSWORD);
        await I.waitForText(
            'You have successfully signed into your MyHMCTS account. Unfortunately, ' +
                'your account role does not allow you to access the verified user part of the Court and tribunal hearings service'
        );
    }
).tag('@Nightly');

Scenario('I as a CFT user should be able to see proper error message when email is invalid in Welsh', async ({ I }) => {
    await I.loginAsCftUserInWelsh(testConfig.CFT_INVALID_USERNAME, testConfig.CFT_INVALID_PASSWORD);
    await I.waitForText(
        'Rydych wedi mewngofnodi’n llwyddiannus i’ch cyfrif MyHMCTS. Yn anffodus, nid yw rôl eich cyfrif yn ' +
            'galluogi ichi gael mynediad at y rhan o wasanaeth gwrandawiadau’r llysoedd a’r tribiwnlysoedd ar ' +
            'gyfer defnyddwyr sydd wedi eu dilysu.'
    );
}).tag('@Nightly');

Scenario(
    'I as a CFT user should be able to see proper error messages when username or password fields are empty',
    async ({ I }) => {
        await I.loginTestCftUser('', '');

        const classicEmailMessage = 'Email address cannot be blank';
        const classicPasswordMessage = 'Password cannot be blank';
        const modernEmailMessage = 'Enter an email address in the correct format, like name@example.com';

        const isModern = await tryTo(async () => {
            await I.waitForText(modernEmailMessage, 5);
        });
        if (isModern) {
            await I.see(modernEmailMessage);
        } else {
            await I.waitForText(classicEmailMessage);
            await I.see(classicPasswordMessage);
        }
    }
).tag('@Nightly');

Scenario(
    'I as a CFT user should be able to see proper error message when username or password is wrong',
    async ({ I }) => {
        await I.loginTestCftUser('email@justice.gov.uk', 'password');

        const classicMessage = 'Incorrect email or password';
        const modernMessage =
            'Your password you entered is not correct. If you have forgotten your password, you can reset it';

        const isModern = await tryTo(async () => {
            await I.waitForText(modernMessage, 5);
        });
        if (!isModern) {
            await I.waitForText(classicMessage);
        }
    }
).tag('@Nightly');

Scenario(
    'I as a CFT user should be able to see proper error message when username is not a valid email address',
    async ({ I }) => {
        await I.loginTestCftUser('email..justice.gov.uk', 'password');

        const classicMessage = 'Email address is not valid';
        const modernMessage = 'Enter an email address in the correct format, like name@example.com';

        const isModern = await tryTo(async () => {
            await I.waitForText(modernMessage, 5);
        });
        if (isModern) {
            await I.see(modernMessage);
        } else {
            await I.waitForText(classicMessage);
            await I.see(classicMessage);
        }
    }
).tag('@Nightly');

Scenario('I as a Crime user should be able to sign-in with the valid credentials in English', async ({ I }) => {
    await I.loginAsCrimeUser();
    await I.waitForText('Your account');
    await I.logout();
})
    .tag('@SkipOnPR')
    .tag('@CrossBrowser');

Scenario('I as a Crime user should be able to sign-in with the valid credentials in Welsh', async ({ I }) => {
    await I.loginAsCrimeUserInWelsh();
    await I.waitForText('Eich cyfrif');
    await I.logoutWelsh();
}).tag('@Nightly');

Scenario(
    'I as a Crime user should be able to see proper error message when username or password is wrong',
    async ({ I }) => {
        await I.loginAsCrimeUser('email@justice.gov.uk', 'password');
        await I.waitForText('You did not enter a correct username or password');
    }
).tag('@Nightly');

Scenario('I as a SSO system admin should be able to sign-in with the valid credentials', async ({ I }) => {
    await I.loginAsSsoSystemAdmin();
    await I.logoutSsoSystemAdmin();
}).tag('@Smoke');

Scenario('I as a SSO CTSC admin should be able to sign-in with the valid credentials', async ({ I }) => {
    await I.loginAsSsoAdminCtsc();
    await I.see('Upload');
    await I.see('Remove');
    await I.see('Manage media account requests');
    await I.logoutSsoAdminCtsc();
});

Scenario('I as a SSO Local admin should be able to sign-in with the valid credentials', async ({ I }) => {
    await I.loginAsSsoAdminLocal();
    await I.see('Upload');
    await I.see('Remove');
    await I.dontSee('Manage media account requests');
    await I.logoutSsoAdminLocal();
});

Scenario('I as a SSO user with no admin roles should not be able to sign in', async ({ I }) => {
    await I.loginAsNoRoleSsoUser();
    await I.waitForText(
        'Unfortunately, you do not have an account for the Court and tribunal hearings service admin dashboard.'
    );
});
