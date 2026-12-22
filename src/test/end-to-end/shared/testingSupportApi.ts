import superagent from 'superagent';
import { config as testConfig } from '../../config';
import fs from 'fs';
import {
    getAccountManagementCredentials,
    getDataManagementCredentials,
} from '../../../main/resources/requests/utils/axiosConfig';
import path from 'path/posix';
import { randomData } from './random-data';

const createFile = (filePath, fileName) => {
    return {
        file: {
            body: fs.readFileSync(filePath),
            name: fileName,
        },
    };
};

export const createLocation = async (locationId: string, locationName: string) => {
    const token = await getDataManagementCredentials('');
    try {
        await superagent
            .post(`${testConfig.DATA_MANAGEMENT_BASE_URL}/testing-support/location/${locationId}`)
            .send(locationName)
            .set('Content-Type', 'application/json')
            .set({ Authorization: 'Bearer ' + token.access_token });
    } catch (e) {
        e.message = `Failed to create location , http-status: ${e.response?.status}: ${e.message}`;
        throw e;
    }
};

export const clearTestData = async () => {
    await clearAllPublicationsByTestPrefix(testConfig.TEST_SUITE_PREFIX);
    await clearAllSubscriptionsByTestPrefix(testConfig.TEST_SUITE_PREFIX);
    await clearAllLocationsByTestPrefix(testConfig.TEST_SUITE_PREFIX);
    await clearAllAccountsByTestPrefix(testConfig.TEST_SUITE_PREFIX);
    await clearAllMediaApplicationsByTestPrefix(testConfig.TEST_SUITE_PREFIX);
    await clearThirdPartyUserData(testConfig.TEST_SUITE_PREFIX);
};

const clearAllPublicationsByTestPrefix = async (testSuitePrefix: string) => {
    const tokenDataManagement = await getDataManagementCredentials('');
    try {
        await superagent
            .delete(`${testConfig.DATA_MANAGEMENT_BASE_URL}/testing-support/publication/${testSuitePrefix}`)
            .set('Content-Type', 'application/json')
            .set({ Authorization: 'Bearer ' + tokenDataManagement.access_token });
    } catch (e) {
        e.message = `Failed to delete publications test data , http-status: ${e.response?.status}: ${e.message}`;
        throw e;
    }
};

const clearAllSubscriptionsByTestPrefix = async (testSuitePrefix: string) => {
    const tokenSubscriptionManagement = await getAccountManagementCredentials('');
    try {
        await superagent
            .delete(`${testConfig.ACCOUNT_MANAGEMENT_BASE_URL}/testing-support/subscription/${testSuitePrefix}`)
            .set('Content-Type', 'application/json')
            .set({ Authorization: 'Bearer ' + tokenSubscriptionManagement.access_token });
    } catch (e) {
        e.message = `Failed to delete subscriptions test data , http-status: ${e.response?.status}: ${e.message}`;
        throw e;
    }
};

const clearAllLocationsByTestPrefix = async (testSuitePrefix: string) => {
    const tokenDataManagement = await getDataManagementCredentials('');
    try {
        await superagent
            .delete(`${testConfig.DATA_MANAGEMENT_BASE_URL}/testing-support/location/${testSuitePrefix}`)
            .set('Content-Type', 'application/json')
            .set({ Authorization: 'Bearer ' + tokenDataManagement.access_token });
    } catch (e) {
        e.message = `Failed to delete locations test data , http-status: ${e.response?.status}: ${e.message}`;
        throw e;
    }
};

const clearAllAccountsByTestPrefix = async (testSuitePrefix: string) => {
    const tokenDataManagement = await getAccountManagementCredentials('');
    try {
        await superagent
            .delete(`${testConfig.ACCOUNT_MANAGEMENT_BASE_URL}/testing-support/account/${testSuitePrefix}`)
            .set('Content-Type', 'application/json')
            .set({ Authorization: 'Bearer ' + tokenDataManagement.access_token });
    } catch (e) {
        e.message = `Failed to delete accounts test data , http-status: ${e.response?.status}: ${e.message}`;
        throw e;
    }
};

const clearAllMediaApplicationsByTestPrefix = async (testSuitePrefix: string) => {
    const tokenDataManagement = await getAccountManagementCredentials('');
    try {
        await superagent
            .delete(`${testConfig.ACCOUNT_MANAGEMENT_BASE_URL}/testing-support/application/${testSuitePrefix}`)
            .set('Content-Type', 'application/json')
            .set({ Authorization: 'Bearer ' + tokenDataManagement.access_token });
    } catch (e) {
        e.message = `Failed to delete applications test data , http-status: ${e.response?.status}: ${e.message}`;
        throw e;
    }
};

export const clearUserCommunications = async (messagePrefix: string) => {
    const token = await getAccountManagementCredentials('');
    const headers = {
        Authorization: 'Bearer ' + token.access_token,
        'x-requester-id': `${testConfig.SSO_TEST_SYSTEM_ADMIN_USER_ID}`,
    };

    try {
        const response = await superagent
            .get(`${testConfig.ACCOUNT_MANAGEMENT_BASE_URL}/communication`)
            .set(headers);

        for (const communication of response.body) {
            if (communication.message?.startsWith(messagePrefix)) {
                await superagent
                    .delete(`${testConfig.ACCOUNT_MANAGEMENT_BASE_URL}/communication/${communication.id}`)
                    .set(headers);
            }
        }
    } catch (e) {
        e.message = `Failed to clear user communications, http-status: ${e.response?.status}: ${e.message}`;
        throw e;
    }
};

export const createSubscription = async (locationId: string, locationName: string, userId: string) => {
    const token = await getAccountManagementCredentials('');
    const payload = {
        channel: 'EMAIL',
        searchType: 'LOCATION_ID',
        searchValue: locationId,
        locationName: locationName,
        listType: null,
        userId: userId,
    };
    try {
        await superagent
            .post(`${testConfig.ACCOUNT_MANAGEMENT_BASE_URL}/subscription`)
            .send(payload)
            .set({ Authorization: 'Bearer ' + token.access_token })
            .set('x-requester-id', `${testConfig.VERIFIED_USER_ID}`);
    } catch (e) {
        e.message = `Create subscription failed for: ${locationName}, http-status: ${e.response?.status}: ${e.message}`;
        throw e;
    }
};

export const uploadPublication = async (
    sensitivity: string,
    locationId: string,
    contentDate: string,
    displayFrom: string,
    displayTo: string,
    language: string,
    listName = 'civilAndFamilyDailyCauseList.json',
    listType = 'CIVIL_AND_FAMILY_DAILY_CAUSE_LIST'
) => {
    const token = await getDataManagementCredentials('');

    const filePath = path.join(__dirname, './mocks/' + listName);
    const file = createFile(filePath, listName);
    try {
        const response = await superagent
            .post(`${testConfig.DATA_MANAGEMENT_BASE_URL}/publication`)
            .send(JSON.parse(file.file.body.toString()))
            .set('x-provenance', 'MANUAL_UPLOAD')
            .set('x-type', 'LIST')
            .set('x-sensitivity', sensitivity)
            .set('x-language', language)
            .set('x-display-from', displayFrom)
            .set('x-display-to', displayTo)
            .set('x-list-type', listType)
            .set('x-court-id', locationId)
            .set('x-content-date', contentDate)
            .set('x-requester-id', `${testConfig.SSO_TEST_SYSTEM_ADMIN_USER_ID}`)
            .set('Content-Type', 'application/json')
            .set({ Authorization: 'Bearer ' + token.access_token });
        return response.body?.artefactId;
    } catch (e) {
        e.message = `Failed to upload publication for: ${locationId}, http-status: ${e.response?.status}: ${e.message}`;
        throw e;
    }
};

export const uploadFlatFile = async (
    sensitivity: string,
    locationId: string,
    contentDate: string,
    displayFrom: string,
    displayTo: string,
    language: string,
    fileName = 'testFlatFile.pdf',
    listType = 'CIVIL_AND_FAMILY_DAILY_CAUSE_LIST'
) => {
    const token = await getDataManagementCredentials('');

    const filePath = path.join(__dirname, './mocks/' + fileName);
    const fileBuffer = fs.readFileSync(filePath);
    try {
        const response = await superagent
            .post(`${testConfig.DATA_MANAGEMENT_BASE_URL}/publication`)
            .attach('file', fileBuffer, fileName)
            .set('x-provenance', 'MANUAL_UPLOAD')
            .set('x-source-artefact-id', fileName)
            .set('x-type', 'LIST')
            .set('x-sensitivity', sensitivity)
            .set('x-language', language)
            .set('x-display-from', displayFrom)
            .set('x-display-to', displayTo)
            .set('x-list-type', listType)
            .set('x-court-id', locationId)
            .set('x-content-date', contentDate)
            .set('x-requester-id', `${testConfig.SSO_TEST_SYSTEM_ADMIN_USER_ID}`)
            .set('Content-Type', 'multipart/form-data')
            .set({ Authorization: 'Bearer ' + token.access_token });
        return response.body?.artefactId;
    } catch (e) {
        e.message = `Failed to upload publication for: ${locationId}, http-status: ${e.response?.status}: ${e.message}`;
        throw e;
    }
};

export const deletePublicationByArtefactId = async (artefactId: string) => {
    const token = await getDataManagementCredentials('');
    try {
        await superagent
            .delete(`${testConfig.DATA_MANAGEMENT_BASE_URL}/publication/${artefactId}`)
            .set('x-requester-id', `${testConfig.SSO_TEST_SYSTEM_ADMIN_USER_ID}`)
            .set({ Authorization: 'Bearer ' + token.access_token });
    } catch (e) {
        e.message = `Failed to delete artefact for: ${artefactId}, http-status: ${e.response?.status}: ${e.message}`;
        throw e;
    }
};

export const createThirdPartyUserAccount = async (provenanceUserId: string) => {
    const token = await getAccountManagementCredentials('');
    const thirdPartyUserAccount = [
        {
            forenames: 'firstName',
            surname: 'surname',
            userProvenance: 'THIRD_PARTY',
            provenanceUserId: provenanceUserId,
            email: '',
            roles: 'GENERAL_THIRD_PARTY',
        },
    ];

    try {
        const azureResponse = await superagent
            .post(`${testConfig.ACCOUNT_MANAGEMENT_BASE_URL}/account/add/pi`)
            .send(thirdPartyUserAccount)
            .set({ Authorization: 'Bearer ' + token.access_token })
            .set('x-requester-id', `${testConfig.SSO_TEST_SYSTEM_ADMIN_USER_ID}`);
        return azureResponse.body['CREATED_ACCOUNTS'][0];
    } catch (e) {
        if (e.response?.badRequest) {
            e.response.body['error'] = true;
            return e.response?.body;
        } else {
            e.message = `Create third party user account failed for: ${provenanceUserId}, http-status: ${e.response?.status}: ${e.message}`;
            throw e;
        }
    }
};

export const createThirdPartyApiUser = async (userName: string) => {
    const token = await getAccountManagementCredentials('');
    const thirdPartyUser = {
        name: userName,
    };

    try {
        const response = await superagent
            .post(`${testConfig.ACCOUNT_MANAGEMENT_BASE_URL}/third-party`)
            .send(thirdPartyUser)
            .set({ Authorization: 'Bearer ' + token.access_token })
            .set('x-requester-id', `${testConfig.SSO_TEST_SYSTEM_ADMIN_USER_ID}`);
        return response.body;
    } catch (e) {
        if (e.response?.badRequest) {
            e.response.body['error'] = true;
            return e.response?.body;
        } else {
            e.message = `Create third party user failed for: ${userName}, http-status: ${e.response?.status}: ${e.message}`;
            throw e;
        }
    }
};

export const clearThirdPartyUserData = async (userNamePrefix: string) => {
    const token = await getAccountManagementCredentials('');
    try {
        await superagent
            .delete(`${testConfig.ACCOUNT_MANAGEMENT_BASE_URL}/testing-support/third-party/${userNamePrefix}`)
            .set({ Authorization: 'Bearer ' + token.access_token });
    } catch (e) {
        if (e.response?.badRequest) {
            e.response.body['error'] = true;
            return e.response?.body;
        } else {
            e.message = `Clear third party user data failed for: ${userNamePrefix}, http-status: ${e.response?.status}: ${e.message}`;
            throw e;
        }
    }
};

export const deleteThirdPartyUserAccount = async (userId: string) => {
    const token = await getAccountManagementCredentials('');
    try {
        await superagent
            .delete(`${testConfig.ACCOUNT_MANAGEMENT_BASE_URL}/account/v2/${userId}`)
            .set('x-requester-id', `${testConfig.SSO_TEST_SYSTEM_ADMIN_USER_ID}`)
            .set({ Authorization: 'Bearer ' + token.access_token });
    } catch (e) {
        if (e.response?.badRequest) {
            e.response.body['error'] = true;
            return e.response?.body;
        } else {
            e.message = `Delete third party user account failed for: ${userId}, http-status: ${e.response?.status}: ${e.message}`;
            throw e;
        }
    }
};

export const createSystemAdminAccount = async (firstName: string, surname: string, email: string) => {
    const token = await getAccountManagementCredentials('');
    const systemAdminAccount = {
        email: email,
        firstName: firstName,
        surname: surname,
    };

    try {
        await superagent
            .post(`${testConfig.ACCOUNT_MANAGEMENT_BASE_URL}/account/add/system-admin`)
            .send(systemAdminAccount)
            .set({ Authorization: 'Bearer ' + token.access_token })
            .set('x-requester-id', `${testConfig.SSO_TEST_SYSTEM_ADMIN_USER_ID}`);
    } catch (e) {
        if (e.response?.badRequest) {
            e.response.body['error'] = true;
            return e.response?.body;
        } else {
            e.message = `Create system admin account failed for: ${email}, http-status: ${e.response?.status}: ${e.message}`;
            throw e;
        }
    }
};

// Continue creating new system admins until we see the 'above max system admin' error
export const createMaxSystemAdminAccounts = async (firstName: string, surname: string) => {
    let response = await createSystemAdminAccount(firstName, surname, randomData.getRandomEmailAddress());
    while (!response?.error && !response?.aboveMaxSystemAdmin) {
        response = await createSystemAdminAccount(firstName, surname, randomData.getRandomEmailAddress());
    }
};

export const createTestUserAccount = async (
    firstName: string,
    surname: string,
    email: string,
    role: string = 'VERIFIED'
) => {
    const token = await getAccountManagementCredentials('');

    const verifiedUserAzureAccount = {
        email: email,
        password: testConfig.TEST_USER_PASSWORD,
        firstName: firstName,
        surname: surname,
        role: role,
        displayName: firstName + surname,
    };
    try {
        const azureResponse = await superagent
            .post(`${testConfig.ACCOUNT_MANAGEMENT_BASE_URL}/testing-support/account`)
            .send(verifiedUserAzureAccount)
            .set({ Authorization: 'Bearer ' + token.access_token })
            .set('Content-Type', 'application/json');
        return azureResponse.body;
    } catch (e) {
        if (e.response?.badRequest) {
            e.response.body['error'] = true;
            return e.response?.body;
        } else {
            e.message = `Create test user account failed for: ${email}, http-status: ${e.response?.status}: ${e.message}`;
            throw e;
        }
    }
};
