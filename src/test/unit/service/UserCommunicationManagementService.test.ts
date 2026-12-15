import { expect } from 'chai';
import { UserCommunicationManagementService } from '../../../main/service/UserCommunicationManagementService';
import { UserCommunicationRequests } from '../../../main/resources/requests/UserCommunicationRequests';
import { LocationService } from '../../../main/service/LocationService';
import sinon from 'sinon';

const userCommunicationManagementService = new UserCommunicationManagementService();

describe('User communication management service', () => {
    describe('getTableHeaders', () => {
        it('should return correct headers', () => {
            const result = userCommunicationManagementService.getTableHeaders();
            expect(result).to.have.lengthOf(4);
            expect(result[0].text).to.equal('Message');
            expect(result[1].text).to.equal('Type of communication');
            expect(result[2].text).to.equal('Group');
            expect(result[3].text).to.equal('Actions');
        });
    });

    describe('createUserCommunication', () => {
        it('should call createUserCommunication and return response', async () => {
            const createStub = sinon
                .stub(UserCommunicationRequests.prototype, 'createUserCommunication')
                .resolves({ id: '123' });
            const formData = { bannerMessage: 'test', typeOfCommunication: 'ALL_USERS' };
            const result = await userCommunicationManagementService.createUserCommunication(formData, 'userId');
            expect(result).to.deep.equal({ id: '123' });
            expect(createStub.calledOnce).to.be.true;
            createStub.restore();
        });
    });

    describe('updateUserCommunication', () => {
        it('should call updateUserCommunication and return response', async () => {
            const updateStub = sinon
                .stub(UserCommunicationRequests.prototype, 'updateUserCommunication')
                .resolves({ id: '123' });
            const formData = { bannerMessage: 'test', typeOfCommunication: 'ALL_USERS' };
            const result = await userCommunicationManagementService.updateUserCommunication(formData, '123', 'userId');
            expect(result).to.deep.equal({ id: '123' });
            expect(updateStub.calledOnce).to.be.true;
            updateStub.restore();
        });
    });

    describe('formatUserCommunicationPayload', () => {
        it('should format payload correctly and preserve audience data', () => {
            const formData = {
                userCommunicationId: '123',
                bannerMessage: 'message',
                bannerMessageWelsh: 'welshMessage',
                typeOfCommunication: 'VENUE',
                venues: ['venue1', 'venue2'],
                userProvenances: ['prov1'],
                userRoles: ['role1'],
                subJurisdictions: ['jur1'],
            };

            const result = userCommunicationManagementService['formatUserCommunicationPayload'](formData);
            expect(result.id).to.equal(formData.userCommunicationId);
            expect(result.message).to.equal(formData.bannerMessage);
            expect(result.welshMessage).to.equal(formData.bannerMessageWelsh);
            expect(result.audienceType).to.equal(formData.typeOfCommunication);
            expect(result.venues).to.deep.equal(formData.venues, 'Venues should be preserved');
            expect(result.userProvenances).to.deep.equal(
                formData.userProvenances,
                'User provenances should be preserved'
            );
            expect(result.userRoles).to.deep.equal(formData.userRoles, 'User roles should be preserved');
            expect(result.subJurisdictions).to.deep.equal(
                formData.subJurisdictions,
                'Sub jurisdictions should be preserved'
            );
        });

        it('should default audience data to empty arrays if missing', () => {
            const formData = {
                bannerMessage: 'message',
                bannerMessageWelsh: 'welshMessage',
                typeOfCommunication: 'ALL_USERS',
            };

            const result = userCommunicationManagementService['formatUserCommunicationPayload'](formData);
            expect(result.venues).to.deep.equal([]);
            expect(result.userProvenances).to.deep.equal([]);
            expect(result.userRoles).to.deep.equal([]);
            expect(result.subJurisdictions).to.deep.equal([]);
        });
    });

    describe('fetchUserCommunicationFormErrors', () => {
        it('should return null when all required fields are present', () => {
            const formData = {
                bannerMessage: 'test',
                typeOfCommunication: 'ALL_USERS',
            };
            const result = userCommunicationManagementService.fetchUserCommunicationFormErrors(formData);
            expect(result).to.be.null;
        });

        it('should return null when optional welsh message is missing', () => {
            const formData = {
                bannerMessage: 'test',
                typeOfCommunication: 'ALL_USERS',
            };
            const result = userCommunicationManagementService.fetchUserCommunicationFormErrors(formData);
            expect(result).to.be.null;
        });

        it('should return errors when required fields are missing', () => {
            const formData = {};
            const result = userCommunicationManagementService.fetchUserCommunicationFormErrors(formData);
            expect(result.bannerMessageError).to.be.true;
            expect(result.typeOfCommunicationError).to.be.true;
        });
    });

    describe('getFormDataById', () => {
        it('should return formatted form data when id exists', async () => {
            const userCommunication = {
                id: '123',
                message: 'test message',
                welshMessage: 'welsh test message',
                audienceType: 'ALL_USERS',
                userProvenances: [],
                userRoles: [],
                venues: [],
                subJurisdictions: [],
            };
            const getByIdStub = sinon
                .stub(UserCommunicationRequests.prototype, 'getUserCommunicationById')
                .resolves(userCommunication);

            const result = await userCommunicationManagementService.getFormDataById('123', 'adminId');
            expect(result.userCommunicationId).to.equal('123');
            expect(result.bannerMessage).to.equal('test message');
            expect(result.bannerMessageWelsh).to.equal('welsh test message');
            expect(result.typeOfCommunication).to.equal('ALL_USERS');
            expect(getByIdStub.calledWith('123', 'adminId')).to.be.true;
            getByIdStub.restore();
        });

        it('should return empty object when id does not exist', async () => {
            const getByIdStub = sinon
                .stub(UserCommunicationRequests.prototype, 'getUserCommunicationById')
                .resolves(null);

            const result = await userCommunicationManagementService.getFormDataById('invalid', 'adminId');
            expect(result).to.deep.equal({});
            getByIdStub.restore();
        });
    });

    describe('fetchUserCommunicationSummary', () => {
        const formData = {
            bannerMessage: 'message',
            bannerMessageWelsh: 'welshMessage',
            typeOfCommunication: 'ALL_USERS',
        };

        const typeOfCommunicationValues = {
            ALL_USERS: 'All users',
        };

        it('should return create edit link when no ID in formData', () => {
            const result = userCommunicationManagementService.fetchUserCommunicationSummary(formData, 'en');
            expect(result[0][3].html).to.contain('/create-user-communication');
        });

        it('should return edit edit link when ID is present in formData', () => {
            const formDataWithId = {
                ...formData,
                userCommunicationId: '123',
            };
            const result = userCommunicationManagementService.fetchUserCommunicationSummary(formDataWithId, 'en');
            expect(result[0][3].html).to.contain('/edit-user-communication?id=123');
        });

        it('should return human friendly type of communication when mapping is provided', () => {
            const result = userCommunicationManagementService.fetchUserCommunicationSummary(
                formData,
                'en',
                typeOfCommunicationValues
            );
            expect(result[0][1].text).to.equal('All users');
        });

        it('should return raw type of communication when no mapping is provided', () => {
            const result = userCommunicationManagementService.fetchUserCommunicationSummary(formData, 'en');
            expect(result[0][1].text).to.equal('ALL_USERS');
        });

        it('should return human friendly group values when mappings are provided', () => {
            const formDataRole = {
                bannerMessage: 'message',
                typeOfCommunication: 'USER_ROLE',
                userRoles: ['ROLE_A', 'ROLE_B'],
            };
            const groupValues = {
                roles: {
                    ROLE_A: 'Role A',
                    ROLE_B: 'Role B',
                },
            };
            const result = userCommunicationManagementService.fetchUserCommunicationSummary(
                formDataRole,
                'en',
                {},
                groupValues
            );
            expect(result[0][2].text).to.equal('Role A, Role B');
        });

        it('should return human friendly venue names when mapping is provided', () => {
            const formDataVenue = {
                bannerMessage: 'message',
                typeOfCommunication: 'VENUE',
                venues: ['1', '2'],
            };
            const groupValues = {
                venues: {
                    '1': 'Venue 1',
                    '2': 'Venue 2',
                },
            };
            const result = userCommunicationManagementService.fetchUserCommunicationSummary(
                formDataVenue,
                'en',
                {},
                groupValues
            );
            expect(result[0][2].text).to.equal('Venue 1, Venue 2');
        });

        it('should return human friendly and sorted jurisdiction names', () => {
            const formDataJurisdiction = {
                bannerMessage: 'message',
                typeOfCommunication: 'JURISDICTION',
                subJurisdictions: ['Family', 'Civil'],
            };
            const result = userCommunicationManagementService.fetchUserCommunicationSummary(formDataJurisdiction, 'en');
            expect(result[0][2].text).to.equal('Civil, Family');
        });

        it('should return human friendly and sorted jurisdiction names in Welsh', () => {
            const formDataJurisdiction = {
                bannerMessage: 'message',
                typeOfCommunication: 'JURISDICTION',
                subJurisdictions: ['Family', 'Civil'],
            };
            const result = userCommunicationManagementService.fetchUserCommunicationSummary(formDataJurisdiction, 'cy');
            expect(result[0][2].text).to.equal('Sifil, Teulu');
        });

        it('should return human friendly provenance values when mapping is provided', () => {
            const formDataProvenance = {
                bannerMessage: 'message',
                typeOfCommunication: 'USER_PROVENANCE',
                userProvenances: ['CFT', 'CRIME'],
            };
            const groupValues = {
                provenances: {
                    CFT: 'Civil',
                    CRIME: 'Crime',
                },
            };
            const result = userCommunicationManagementService.fetchUserCommunicationSummary(
                formDataProvenance,
                'en',
                {},
                groupValues
            );
            expect(result[0][2].text).to.equal('Civil, Crime');
        });

        it('should return raw values when no mapping is provided for roles and provenances', () => {
            const formData = {
                bannerMessage: 'message',
                typeOfCommunication: 'USER_ROLE',
                userRoles: ['UNKNOWN_ROLE'],
            };
            const result = userCommunicationManagementService.fetchUserCommunicationSummary(formData, 'en');
            expect(result[0][2].text).to.equal('UNKNOWN_ROLE');
        });

        it('should return empty array row when form errors exist', () => {
            const result = userCommunicationManagementService.fetchUserCommunicationSummary({}, 'en');
            expect(result).to.deep.equal([[]]);
        });

        it('should return sorted group values for roles', () => {
            const formDataRole = {
                bannerMessage: 'message',
                typeOfCommunication: 'USER_ROLE',
                userRoles: ['VERIFIED', 'SYSTEM_ADMIN'],
            };
            const groupValues = {
                roles: {
                    SYSTEM_ADMIN: 'System Admin',
                    VERIFIED: 'Verified',
                },
            };
            const result = userCommunicationManagementService.fetchUserCommunicationSummary(
                formDataRole,
                'en',
                {},
                groupValues
            );
            expect(result[0][2].text).to.equal('System Admin, Verified');
        });
    });

    describe('fetchAllUserCommunication', () => {
        const userCommunications = [
            {
                id: '123',
                message: 'message',
                welshMessage: 'welshMessage',
                audienceType: 'USER_ROLE',
                userRoles: ['ROLE_A'],
                userProvenances: [],
                venues: [],
                subJurisdictions: [],
            },
        ];

        it('should return human friendly values for all user communications', async () => {
            sinon.stub(UserCommunicationRequests.prototype, 'getAllUserCommunications').resolves(userCommunications);
            const typeOfCommunicationValues = { USER_ROLE: 'User Role' };
            const groupValues = { roles: { ROLE_A: 'Role A' } };

            const result = await userCommunicationManagementService.fetchAllUserCommunication(
                'en',
                typeOfCommunicationValues,
                groupValues
            );

            expect(result[0][1].text).to.equal('User Role');
            expect(result[0][2].text).to.equal('Role A');
            sinon.restore();
        });
    });

    describe('deleteUserCommunication', () => {
        it('should call deleteUserCommunication and return true', async () => {
            const deleteStub = sinon
                .stub(UserCommunicationRequests.prototype, 'deleteUserCommunication')
                .resolves(true);
            const result = await userCommunicationManagementService.deleteUserCommunication('123', 'adminId');
            expect(result).to.be.true;
            expect(deleteStub.calledWith('123', 'adminId')).to.be.true;
            deleteStub.restore();
        });

        it('should call deleteUserCommunication and return false', async () => {
            const deleteStub = sinon
                .stub(UserCommunicationRequests.prototype, 'deleteUserCommunication')
                .resolves(false);
            const result = await userCommunicationManagementService.deleteUserCommunication('123', 'adminId');
            expect(result).to.be.false;
            expect(deleteStub.calledWith('123', 'adminId')).to.be.true;
            deleteStub.restore();
        });
    });

    describe('getSortedJurisdictionLookup', () => {
        it('should return sorted jurisdictions in English', () => {
            const result = userCommunicationManagementService.getSortedJurisdictionLookup('en');
            const keys = Object.keys(result);
            expect(keys[0]).to.equal('Civil');
            expect(keys[1]).to.equal('Crime');
            expect(keys[2]).to.equal('Family');
            expect(keys[3]).to.equal('Tribunal');
        });

        it('should return sorted jurisdictions in Welsh', () => {
            const result = userCommunicationManagementService.getSortedJurisdictionLookup('cy');
            const keys = Object.keys(result);
            expect(keys[0]).to.equal('Civil');
            expect(keys[1]).to.equal('Family');
            expect(keys[2]).to.equal('Tribunal');
            expect(keys[3]).to.equal('Crime');
        });

        it('should return sorted sub-jurisdictions in English', () => {
            const result = userCommunicationManagementService.getSortedJurisdictionLookup('en');
            const crimeSub = result['Crime'];
            expect(crimeSub[0]).to.equal('Court of Appeal (Criminal Division)');
            expect(crimeSub[1]).to.equal('Crown Court');
            expect(crimeSub[2]).to.equal('Magistrates Court');
        });
    });

    describe('sortSubJurisdictions', () => {
        it('should sort sub-jurisdictions in English', () => {
            const subJurisdictions = ['Magistrates Court', 'Crown Court', 'Civil Court'];
            const result = userCommunicationManagementService.sortSubJurisdictions(subJurisdictions, 'en');
            expect(result[0]).to.equal('Civil Court');
            expect(result[1]).to.equal('Crown Court');
            expect(result[2]).to.equal('Magistrates Court');
        });

        it('should sort sub-jurisdictions in Welsh', () => {
            const subJurisdictions = ['Crime', 'Civil', 'Family'];
            const result = userCommunicationManagementService.sortSubJurisdictions(subJurisdictions, 'cy');
            expect(result[0]).to.equal('Civil');
            expect(result[1]).to.equal('Family');
            expect(result[2]).to.equal('Crime');
        });
    });

    describe('generateSubJurisdictions', () => {
        it('should return empty array if no Jurisdiction in body', () => {
            const body = {};
            const result = userCommunicationManagementService.generateSubJurisdictions(body);
            expect(result).to.be.empty;
        });

        it('should return main jurisdiction and its sub-jurisdictions from body', () => {
            const body = {
                Jurisdiction: 'Civil',
                Civil: 'County Court',
            };
            const result = userCommunicationManagementService.generateSubJurisdictions(body);
            expect(result).to.have.lengthOf(2);
            expect(result[0]).to.equal('Civil');
            expect(result[1]).to.equal('County Court');
        });

        it('should handle array of main jurisdictions and their sub-jurisdictions', () => {
            const body = {
                Jurisdiction: ['Civil', 'Crime'],
                Civil: ['County Court', 'High Court'],
                Crime: 'Crown Court',
            };
            const result = userCommunicationManagementService.generateSubJurisdictions(body);
            expect(result).to.have.lengthOf(5);
            expect(result[0]).to.equal('Civil');
            expect(result[1]).to.equal('Crime');
            expect(result[2]).to.equal('County Court');
            expect(result[3]).to.equal('High Court');
            expect(result[4]).to.equal('Crown Court');
        });

        it('should handle main jurisdiction without sub-jurisdictions', () => {
            const body = {
                Jurisdiction: 'Civil',
            };
            const result = userCommunicationManagementService.generateSubJurisdictions(body);
            expect(result).to.have.lengthOf(1);
            expect(result[0]).to.equal('Civil');
        });
    });

    describe('buildDeleteViewData', () => {
        const userCommunication = {
            userCommunicationId: '123',
            bannerMessage: 'message',
            typeOfCommunication: 'USER_ROLE',
            userRoles: ['ROLE_A'],
        };
        const i18n = {
            title: 'Delete',
            typeOfCommunicationValues: { USER_ROLE: 'User Role' },
            roles: { ROLE_A: 'Role A' },
            provenances: {},
        };

        it('should return correct view data for non-venue communication', async () => {
            const result = await userCommunicationManagementService.buildDeleteViewData(userCommunication, 'en', i18n);
            expect(result.title).to.equal('Delete');
            expect(result.header).to.have.lengthOf(3);
            expect(result.userCommunicationData[0]).to.have.lengthOf(3);
            expect(result.userCommunicationData[0][1].text).to.equal('User Role');
            expect(result.userCommunicationData[0][2].text).to.equal('Role A');
            expect(result.userCommunicationId).to.equal('123');
            expect(result.displayError).to.be.false;
        });

        it('should return correct view data for venue communication', async () => {
            const venueCommunication = {
                ...userCommunication,
                typeOfCommunication: 'VENUE',
                venues: ['1'],
            };
            const venueI18n = {
                ...i18n,
                typeOfCommunicationValues: { VENUE: 'Venue' },
                venues: { '1': 'Venue 1' },
            };
            const fetchAllLocationsStub = sinon
                .stub(LocationService.prototype, 'fetchAllLocations')
                .resolves([{ locationId: '1', name: 'Venue 1' } as any]);

            const result = await userCommunicationManagementService.buildDeleteViewData(
                venueCommunication,
                'en',
                venueI18n
            );
            expect(result.userCommunicationData[0][1].text).to.equal('Venue');
            expect(result.userCommunicationData[0][2].text).to.equal('Venue 1');
            expect(fetchAllLocationsStub.calledOnce).to.be.true;
            fetchAllLocationsStub.restore();
        });

        it('should return view data with displayError true', async () => {
            const result = await userCommunicationManagementService.buildDeleteViewData(
                userCommunication,
                'en',
                i18n,
                true
            );
            expect(result.displayError).to.be.true;
        });
    });
});
