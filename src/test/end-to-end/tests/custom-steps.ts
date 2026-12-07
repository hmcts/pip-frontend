import { config as testConfig } from '../../config';
import { checkA11y, injectAxe } from 'axe-playwright';
import { tryTo } from 'codeceptjs/effects';

export = function () {
    return actor({
        loginAsSsoSystemAdmin: async function () {
            await this.usePlaywrightTo('Go to SSO login', async ({ page }) => {
                await page.goto(testConfig.TEST_URL + '/admin-dashboard');
            });
            await this.waitForText('Sign in');
            await this.fillField('loginfmt', secret(testConfig.SSO_TEST_SYSTEM_ADMIN_USER));
            await this.click('Next');
            await this.waitForText('Enter password');
            await this.fillField('passwd', secret(testConfig.SSO_TEST_SYSTEM_ADMIN_PWD));
            await this.click('Sign in');
            await this.waitForText('System Admin Dashboard');
        },

        loginAsSsoAdminCtsc: async function () {
            await this.usePlaywrightTo('Go to SSO login', async ({ page }) => {
                await page.goto(testConfig.TEST_URL + '/admin-dashboard');
            });
            await this.waitForText('Sign in');
            await this.fillField('loginfmt', secret(testConfig.SSO_TEST_ADMIN_CTSC_USER));
            await this.click('Next');
            await this.waitForText('Enter password');
            await this.fillField('passwd', secret(testConfig.SSO_TEST_ADMIN_CTSC_PWD));
            await this.click('Sign in');
            await this.waitForText('Your Dashboard');
        },

        loginAsSsoAdminLocal: async function () {
            await this.usePlaywrightTo('Go to SSO login', async ({ page }) => {
                await page.goto(testConfig.TEST_URL + '/admin-dashboard');
            });
            await this.waitForText('Sign in');
            await this.fillField('loginfmt', secret(testConfig.SSO_TEST_ADMIN_LOCAL_USER));
            await this.click('Next');
            await this.waitForText('Enter password');
            await this.fillField('passwd', secret(testConfig.SSO_TEST_ADMIN_LOCAL_PWD));
            await this.click('Sign in');
            await this.waitForText('Your Dashboard');
        },

        loginAsNoRoleSsoUser: async function () {
            await this.usePlaywrightTo('Go to SSO login', async ({ page }) => {
                await page.goto(testConfig.TEST_URL + '/admin-dashboard');
            });
            await this.waitForText('Sign in');
            await this.fillField('loginfmt', secret(testConfig.SSO_TEST_NO_ROLES_USER));
            await this.click('Next');
            await this.waitForText('Enter password');
            await this.fillField('passwd', secret(testConfig.SSO_TEST_NO_ROLES_PWD));
            await this.click('Sign in');
        },

        reloginAsSsoSystemAdmin: async function () {
            await this.usePlaywrightTo('Go to SSO login', async ({ page }) => {
                await page.goto(testConfig.TEST_URL + '/admin-dashboard');
            });
            await this.waitForText('Pick an account');
            await this.click('Use another account');
            await this.waitForText('Sign in');
            await this.fillField('loginfmt', secret(testConfig.SSO_TEST_SYSTEM_ADMIN_USER));
            await this.click('Next');
            await this.waitForText('Enter password');
            await this.fillField('passwd', secret(testConfig.SSO_TEST_SYSTEM_ADMIN_PWD));
            await this.click('Sign in');
        },

        loginAsMediaUser: async function () {
            await this.usePlaywrightTo('Go to media login', async ({ page }) => {
                await page.goto(testConfig.TEST_URL + '/sign-in');
            });
            await this.waitForText('With a Court and tribunal hearings account');
            await this.click('With a Court and tribunal hearings account');
            await this.click('Continue');
            await this.waitForText('Sign in with your email address');
            await this.fillField('#email', secret(testConfig.MEDIA_USER_USERNAME));
            await this.fillField('#password', secret(testConfig.MEDIA_USER_PASSWORD));
            await this.click('Sign in');
            await this.waitForText('Your account');
        },

        loginTestMediaUser: async function (username, password) {
            await this.usePlaywrightTo('Go to media login', async ({ page }) => {
                await page.goto(testConfig.TEST_URL + '/sign-in');
            });
            await this.waitForText('With a Court and tribunal hearings account');
            await this.click('With a Court and tribunal hearings account');
            await this.click('Continue');
            await this.waitForText('Sign in with your email address');
            await this.fillField('#email', username);
            await this.fillField('#password', password);
            await this.click('Sign in');
        },

        doCftIdamLogin: async function (username, password) {
            // CLASSIC
            const isClassic = await tryTo(async () => {
                await this.waitForText('Sign in');
                await this.waitForElement('#username', 10);
                await this.fillField('#username', username);
                await this.fillField('#password', password);
                await this.click('Sign in');
                await this.waitForText('Your account');
            });
            // MODERN
            if (!isClassic) {
                await tryTo(async () => {
                    await this.waitForText('Enter your email address');
                    await this.waitForElement('#email', 10);
                    await this.fillField('#email', username);
                    await this.click('Continue');
                    await this.waitForElement('#password', 10);
                    await this.fillField('#password', password);
                    await this.click('Continue');
                    await this.waitForText('Your account');
                });
            }
        },

        doCftIdamLoginWelsh: async function (username, password) {
            // CLASSIC (Welsh)
            const isClassic = await tryTo(async () => {
                await this.waitForText('Mewngofnodi');
                await this.seeElement('#username');
                await this.fillField('#username', username);
                await this.seeElement('#password');
                await this.fillField('#password', password);
                await this.click('Mewngofnodi');
                await this.waitForText('Eich cyfrif');
            });
            // MODERN (Welsh)
            if (!isClassic) {
                await tryTo(async () => {
                    await this.waitForText('Nodwch eich cyfeiriad e-bost i fewngofnodi i’ch cyfrif HMCTS Access');
                    await this.seeElement('#email');
                    await this.fillField('#email', username);
                    await this.click('Parhau');
                    await this.seeElement('#password');
                    await this.fillField('#password', password);
                    await this.click('Parhau');
                    await this.waitForText('Eich cyfrif');
                });
            }
        },

        loginAsCftUser: async function () {
            await this.usePlaywrightTo('Go to cft login', async ({ page }) => {
                await page.goto(testConfig.TEST_URL + '/sign-in');
            });
            await this.waitForText('With a MyHMCTS account');
            await this.click('With a MyHMCTS account');
            await this.click('Continue');
            await this.doCftIdamLogin(secret(testConfig.CFT_USERNAME), secret(testConfig.CFT_PASSWORD));
        },

        loginTestCftUser: async function (username, password) {
            await this.usePlaywrightTo('Go to cft login', async ({ page }) => {
                await page.goto(testConfig.TEST_URL + '/sign-in');
            });
            await this.waitForText('With a MyHMCTS account');
            await this.click('With a MyHMCTS account');
            await this.click('Continue');
            await this.doCftIdamLogin(username, password);
        },

        loginAsCftUserInWelsh: async function (username, password) {
            await this.usePlaywrightTo('Go to cft Welsh login', async ({ page }) => {
                await page.goto(testConfig.TEST_URL + '/sign-in');
            });
            await this.waitForText('With a MyHMCTS account');
            await this.click('Cymraeg');
            await this.click('Gyda chyfrif MyHMCTS');
            await this.click('Parhau');
            await this.doCftIdamLoginWelsh(username, password);
        },

        loginAsCrimeUser: async function (
            username = testConfig.CRIME_VALID_USERNAME,
            password = testConfig.CRIME_VALID_PASSWORD
        ) {
            await this.amOnPage('/sign-in');
            await this.click('With a Common Platform account');
            await this.click('Continue');
            await this.see('Sign in to Common Platform');
            await this.fillField('#idToken1', secret(username));
            await this.fillField('#idToken2', secret(password));
            await this.click('Sign in');
        },

        loginAsCrimeUserInWelsh: async function (
            username = testConfig.CRIME_VALID_USERNAME,
            password = testConfig.CRIME_VALID_PASSWORD
        ) {
            await this.amOnPage('/sign-in');
            await this.click('Cymraeg');
            await this.click('Gyda chyfrif Common Platform');
            await this.click('Parhau');
            await this.see('Sign in to Common Platform');
            await this.fillField('#idToken1', secret(username));
            await this.fillField('#idToken2', secret(password));
            await this.click('Sign in');
        },

        seeBetaFeedbackOnPage: async function (page) {
            await this.waitForText('BETA');
            await this.click('feedback');
            await this.seeInCurrentUrl(`https://www.smartsurvey.co.uk/t/FBSPI22/?pageurl=${page}`);
        },

        logout: async function () {
            await this.click('Sign out');
            await tryTo(async () => {
                await this.waitForText('Pick an account', 10);
                const user =
                    testConfig.CFT_USERNAME || testConfig.MEDIA_USER_USERNAME || testConfig.SSO_TEST_SYSTEM_ADMIN_USER;
                if (user) {
                    await this.click(user as string);
                }
            });
            await this.waitForText('You have been signed out', 30);
        },

        logoutSsoSystemAdmin: async function () {
            await this.click('Sign out');
            await this.waitForText('Pick an account');
            await this.click(testConfig.SSO_TEST_SYSTEM_ADMIN_USER as string);
            await this.waitForText('You have been signed out');
        },

        logoutSsoAdminCtsc: async function () {
            await this.click('Sign out');
            await this.waitForText('Pick an account');
            await this.click(testConfig.SSO_TEST_ADMIN_CTSC_USER as string);
            await this.waitForText('You have been signed out');
        },

        logoutSsoAdminLocal: async function () {
            await this.click('Sign out');
            await this.waitForText('Pick an account');
            await this.click(testConfig.SSO_TEST_ADMIN_LOCAL_USER as string);
            await this.waitForText('You have been signed out');
        },

        logoutWelsh: async function () {
            await this.click('Allgofnodi');
            await this.waitForText('Rydych wedi cael eich allgofnodi');
        },

        requestMediaAccount: async function (fullName, email, emplyerName) {
            await this.usePlaywrightTo('Go to home page', async ({ page }) => {
                await page.goto(testConfig.TEST_URL + '/');
            });
            await this.waitForText('Court and tribunal hearings');
            await this.click('Continue');
            await this.click('Sign in');
            await this.waitForText("Don't have an account?");
            await this.click('Create a Court and tribunal hearings account');
            await this.waitForText('Create a Court and tribunal hearings account');
            await this.fillField('#fullName', fullName);
            await this.fillField('#emailAddress', email);
            await this.fillField('#employer', emplyerName);
            await this.attachFile('file-upload', './shared/mocks/testFile.pdf');
            await this.click('#tcbox');
            await this.click('Continue');
            await this.waitForText('Details submitted');
        },

        async checkA11y(fileName: string) {
            await this.runA11yCheck({ reportFileName: fileName });
            await this.usePlaywrightTo('Run accessibility tests', async ({ page }) => {
                await injectAxe(page);
                await checkA11y(page, undefined, undefined, true);
            });
        },
    });
};
