import { config as testConfig } from '../../../config';
import { randomData } from '../../shared/random-data';
import { clearUserCommunications, createLocation } from '../../shared/testingSupportApi';

Feature('System admin user communication management');

// Unique per scenario, so the cleanup in one scenario never deletes banners belonging to another
// scenario running in parallel (test:functional uses 8 workers).
let scenarioPrefix = '';

Before(() => {
    scenarioPrefix = `${testConfig.TEST_SUITE_PREFIX}${randomData.getRandomString()} `;
});

// Runs after every scenario, including failed ones, so test banners are never left live
After(async () => {
    await clearUserCommunications(scenarioPrefix);
});

const newMessage = (label: string) => `${scenarioPrefix}${label}`;

const row = (message: string) => locate('//tr').withText(message);

const openManagementPage = (I: CodeceptJS.I) => {
    I.click('Dashboard');
    I.waitForText('System Admin Dashboard');
    I.click('#card-user-communication-management');
    I.waitForText('User Communication Management');
};

const backToManagementPage = (I: CodeceptJS.I) => {
    I.click('User communication management');
    I.waitForText('User Communication Management');
};

const startCreate = (I: CodeceptJS.I, message: string, typeLabel: string, welshMessage?: string) => {
    I.click('#create-user-communication');
    I.waitForText('Create communication');
    I.fillField('#bannerMessage', message);
    if (welshMessage) {
        I.fillField('#bannerMessageWelsh', welshMessage);
    }
    I.checkOption(typeLabel);
    I.click('Continue');
};

const confirmCreate = (I: CodeceptJS.I) => {
    I.waitForText('Summary');
    I.click('Confirm');
    I.waitForText('Communication banner created');
    I.see('What do you want to do next?');
    backToManagementPage(I);
};

const deleteCommunication = (I: CodeceptJS.I, message: string) => {
    I.click(row(message).find('a').withText('Delete'));
    I.waitForText('Are you sure you want to delete this communication?');
    I.see(message);
    I.click('#delete-choice');
    I.click('#delete-button');
    I.waitForText('Communication banner deleted');
    backToManagementPage(I);
    I.dontSee(message);
};

Scenario('I as a system admin should see validation errors and be able to cancel', async ({ I }) => {
    const cancelledMessage = newMessage('Cancelled');
    const existingMessage = newMessage('Existing');

    I.loginAsSsoSystemAdmin();
    I.see('View, create and update communication banners');
    openManagementPage(I);

    // Validation errors on the create page
    I.click('#create-user-communication');
    I.waitForText('Create communication');
    I.click('Continue');
    I.waitForText('There is a problem');
    I.see('Enter banner message');
    I.see('Select a type of communication');

    // Validation error on the venue page
    I.fillField('#bannerMessage', cancelledMessage);
    I.checkOption('Selected Venue');
    I.click('Continue');
    I.waitForText('Selected Venue');
    I.click('Continue');
    I.waitForText('There is a problem');
    I.see('Select at least one venue');

    // Cancel from the create page and from the create summary page: nothing is saved
    I.amOnPage(testConfig.TEST_URL + '/create-user-communication');
    I.waitForText('Create communication');
    I.click('#cancel-create-communication');
    I.waitForText('User Communication Management');

    startCreate(I, cancelledMessage, 'All Users');
    I.waitForText('Summary');
    I.click('#cancel-create-communication');
    I.waitForText('User Communication Management');
    I.dontSee(cancelledMessage);

    // Cancel edit, cancel delete and delete without choosing: nothing changes
    startCreate(I, existingMessage, 'All Users');
    confirmCreate(I);

    I.click(row(existingMessage).find('a').withText('Edit'));
    I.waitForText('Edit communication');
    I.seeInField('#bannerMessage', existingMessage);
    I.click('#cancel-edit-communication');
    I.waitForText('User Communication Management');

    I.click(row(existingMessage).find('a').withText('Delete'));
    I.waitForText('Are you sure you want to delete this communication?');
    I.click('#cancel-delete-communication');
    I.waitForText('User Communication Management');
    I.see(existingMessage);

    I.click(row(existingMessage).find('a').withText('Delete'));
    I.waitForText('Are you sure you want to delete this communication?');
    I.click('#delete-button');
    I.waitForText('There is a problem');
    I.see('Select whether you want to delete this communication');
    I.click('#cancel-delete-communication');
    I.waitForText('User Communication Management');
    I.see(existingMessage);

    // The "Existing" banner is removed by the After hook

    I.logoutSsoSystemAdmin();
}).tag('@Nightly');

Scenario(
    'I as a system admin should be able to create, edit and delete a communication for all users',
    async ({ I }) => {
        const message = newMessage('Original');
        const updatedMessage = newMessage('Changed');

        I.loginAsSsoSystemAdmin();
        openManagementPage(I);

        // Create
        startCreate(I, message, 'All Users', newMessage('Welsh'));
        confirmCreate(I);
        I.see('All users', row(message));

        // Edit
        I.click(row(message).find('a').withText('Edit'));
        I.waitForText('Edit communication');
        I.seeInField('#bannerMessage', message);
        I.fillField('#bannerMessage', updatedMessage);
        I.click('Continue');
        I.waitForText('Summary');
        I.see(updatedMessage);
        I.click('Confirm');
        I.waitForText('Communication banner updated');
        backToManagementPage(I);
        I.see(updatedMessage);
        I.dontSee(message);

        // Delete
        deleteCommunication(I, updatedMessage);

        I.logoutSsoSystemAdmin();
    }
);

Scenario(
    'I as a system admin should be able to create communications for a role, provenance and venue',
    async ({ I }) => {
        const roleMessage = newMessage('Role');
        const provenanceMessage = newMessage('Provenance');
        const venueMessage = newMessage('Venue');

        const locationId = randomData.getRandomLocationId();
        const locationName = testConfig.TEST_SUITE_PREFIX + randomData.getRandomString();
        await createLocation(locationId, locationName);

        I.loginAsSsoSystemAdmin();
        openManagementPage(I);

        // Selected user role
        startCreate(I, roleMessage, 'Selected User Role');
        I.waitForText('Verified');
        I.checkOption('Verified');
        I.click('Continue');
        I.waitForText('Summary');
        I.see('User role');
        I.see('Verified');
        confirmCreate(I);
        I.see('User role', row(roleMessage));
        I.see('Verified', row(roleMessage));

        // Selected user provenance
        startCreate(I, provenanceMessage, 'Selected User Provenance');
        I.waitForText('SSO');
        I.checkOption('SSO');
        I.click('Continue');
        I.waitForText('Summary');
        I.see('User provenance');
        confirmCreate(I);
        I.see('User provenance', row(provenanceMessage));
        I.see('SSO', row(provenanceMessage));

        // Selected venue
        startCreate(I, venueMessage, 'Selected Venue');
        I.waitForText('Selected Venue');
        I.checkOption(locationName);
        I.click('Continue');
        I.waitForText('Summary');
        I.see(locationName);
        confirmCreate(I);
        I.see('Venue', row(venueMessage));
        I.see(locationName, row(venueMessage));

        // Delete them through the UI (the After hook is the safety net if anything above fails)
        deleteCommunication(I, roleMessage);
        deleteCommunication(I, provenanceMessage);
        deleteCommunication(I, venueMessage);

        I.logoutSsoSystemAdmin();
    }
).tag('@Nightly');
