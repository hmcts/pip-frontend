import { config as testConfig } from '../../config';
import { tryTo } from 'codeceptjs/effects';

Feature('Login');

Scenario('I as a media user should be able to sign-in with the valid credentials', ({ I }) => {
    I.loginAsMediaUser();
    I.logout();
})
    .tag('@CrossBrowser')
    .tag('@Smoke');

Scenario(
    'I as a media user should be able to see proper error messages when username or password fields are empty',
    ({ I }) => {
        I.loginTestMediaUser('', '');
        I.waitForText('Please enter your Email Address');
        I.see('Please enter your password');
    }
).tag('@Nightly');

Scenario(
    'I as a media user should be able to see proper error message when username or password is wrong',
    ({ I }) => {
        I.loginTestMediaUser('email@justice.gov.uk', 'password');
        I.waitForText('Invalid username or password.');
    }
).tag('@Nightly');

Scenario(
    'I as a media user should be able to see proper error message when username is not a valid email address',
    ({ I }) => {
        I.loginTestMediaUser('email..@justice.gov.uk', 'password');
        I.waitForText('Please enter a valid email address.');
    }
).tag('@Nightly');

Scenario('I as a media user should be able to see the beta tag and feedback link when logging in', ({ I }) => {
    I.usePlaywrightTo('Go to home page', async ({ page }) => {
        await page.goto(testConfig.TEST_URL + '/sign-in');
    });
    I.waitForText('With a Court and tribunal hearings account');
    I.click('With a Court and tribunal hearings account');
    I.click('Continue');
    I.waitForText('Sign in with your email address');
    I.seeBetaFeedbackOnPage('b2c/login');
    I.executeScript('window.history.back();');
    I.click('Forgot your password?');
    I.waitForText('Please provide the following details.');
    I.seeBetaFeedbackOnPage('b2c/reset-pw');
});

Scenario('I as a CFT user should be able to sign-in with the valid credentials in English', ({ I }) => {
    I.loginAsCftUser();
    I.logout();
})
    .tag('@CrossBrowser')
    .tag('@Smoke');

Scenario('I as a CFT user should be able to sign-in with the valid credentials in Welsh', ({ I }) => {
    I.loginAsCftUserInWelsh(secret(testConfig.CFT_USERNAME), secret(testConfig.CFT_PASSWORD));
    I.waitForText('Eich cyfrif');
    I.logoutWelsh();
}).tag('@Nightly');

Scenario(
    'I as a CFT user should be able to see proper error message when email is invalid in English',
    ({ I }) => {
        I.loginTestCftUser(testConfig.CFT_INVALID_USERNAME, testConfig.CFT_INVALID_PASSWORD);
        I.waitForText(
            'You have successfully signed into your MyHMCTS account. Unfortunately, ' +
                'your account role does not allow you to access the verified user part of the Court and tribunal hearings service'
        );
    }
).tag('@Nightly');

Scenario('I as a CFT user should be able to see proper error message when email is invalid in Welsh', ({ I }) => {
    I.loginAsCftUserInWelsh(testConfig.CFT_INVALID_USERNAME, testConfig.CFT_INVALID_PASSWORD);
    I.waitForText(
        'Rydych wedi mewngofnodi’n llwyddiannus i’ch cyfrif MyHMCTS. Yn anffodus, nid yw rôl eich cyfrif yn ' +
            'galluogi ichi gael mynediad at y rhan o wasanaeth gwrandawiadau’r llysoedd a’r tribiwnlysoedd ar ' +
            'gyfer defnyddwyr sydd wedi eu dilysu.'
    );
}).tag('@Nightly');

Scenario(
    'I as a CFT user should be able to see proper error messages when username or password fields are empty',
    async ({ I }) => {
        I.loginTestCftUser('', '');

        const classicEmailMessage = 'Email address cannot be blank';
        const classicPasswordMessage = 'Password cannot be blank';
        const modernEmailMessage = 'Enter an email address in the correct format, like name@example.com';

        const isModern = await tryTo(async () => {
            await I.waitForText(modernEmailMessage, 5);
        });
        if (isModern) {
            I.see(modernEmailMessage);
        } else {
            I.waitForText(classicEmailMessage);
            I.see(classicPasswordMessage);
        }
    }
).tag('@Nightly');

Scenario(
    'I as a CFT user should be able to see proper error message when username or password is wrong',
    async ({ I }) => {
        I.loginTestCftUser('email@justice.gov.uk', 'password');

        const classicMessage = 'Incorrect email or password';
        const modernMessage =
            'Your password you entered is not correct. If you have forgotten your password, you can reset it';

        const isModern = await tryTo(async () => {
            await I.waitForText(modernMessage, 5);
        });
        if (!isModern) {
            I.waitForText(classicMessage);
        }
    }
).tag('@Nightly');

Scenario(
    'I as a CFT user should be able to see proper error message when username is not a valid email address',
    async ({ I }) => {
        I.loginTestCftUser('email..justice.gov.uk', 'password');

        const classicMessage = 'Email address is not valid';
        const modernMessage = 'Enter an email address in the correct format, like name@example.com';

        const isModern = await tryTo(async () => {
            await I.waitForText(modernMessage, 5);
        });
        if (isModern) {
            I.see(modernMessage);
        } else {
            I.waitForText(classicMessage);
            I.see(classicMessage);
        }
    }
).tag('@Nightly');

Scenario('I as a Crime user should be able to sign-in with the valid credentials in English', ({ I }) => {
    I.loginAsCrimeUser();
    I.waitForText('Your account');
    I.logout();
})
    .tag('@SkipOnPR')
    .tag('@CrossBrowser');

Scenario('I as a Crime user should be able to sign-in with the valid credentials in Welsh', ({ I }) => {
    I.loginAsCrimeUserInWelsh();
    I.waitForText('Eich cyfrif');
    I.logoutWelsh();
}).tag('@Nightly');

Scenario(
    'I as a Crime user should be able to see proper error message when username or password is wrong',
    ({ I }) => {
        I.loginAsCrimeUser('email@justice.gov.uk', 'password');
        I.waitForText('You did not enter a correct username or password');
    }
).tag('@Nightly');

Scenario('I as a SSO system admin should be able to sign-in with the valid credentials', ({ I }) => {
    I.loginAsSsoSystemAdmin();
    I.logoutSsoSystemAdmin();
}).tag('@Smoke');

Scenario('I as a SSO CTSC admin should be able to sign-in with the valid credentials', ({ I }) => {
    I.loginAsSsoAdminCtsc();
    I.see('Upload');
    I.see('Remove');
    I.see('Manage media account requests');
    I.logoutSsoAdminCtsc();
});

Scenario('I as a SSO Local admin should be able to sign-in with the valid credentials', ({ I }) => {
    I.loginAsSsoAdminLocal();
    I.see('Upload');
    I.see('Remove');
    I.dontSee('Manage media account requests');
    I.logoutSsoAdminLocal();
});

Scenario('I as a SSO user with no admin roles should not be able to sign in', ({ I }) => {
    I.loginAsNoRoleSsoUser();
    I.waitForText(
        'Unfortunately, you do not have an account for the Court and tribunal hearings service admin dashboard.'
    );
});
