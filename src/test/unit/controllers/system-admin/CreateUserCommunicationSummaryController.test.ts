import { Response } from 'express';
import { mockRequest } from '../../mocks/mockRequest';
import sinon from 'sinon';
import CreateUserCommunicationSummaryController from '../../../../main/controllers/system-admin/CreateUserCommunicationSummaryController';
import { UserCommunicationManagementService } from '../../../../main/service/UserCommunicationManagementService';
import { UserManagementService } from '../../../../main/service/UserManagementService';
import { LocationService } from '../../../../main/service/LocationService';
import { expect } from 'chai';

const createUserCommunicationSummaryController = new CreateUserCommunicationSummaryController();

const i18n = {
    'create-user-communication-summary': {
        title: 'Create Summary',
        confirmButton: 'Confirm',
        cancelButton: 'Cancel',
        typeOfCommunicationValues: {
            ALL_USERS: 'All users',
        },
        roles: { ROLE: 'Role' },
        provenances: { PROV: 'Provenance' },
    },
};

describe('Create user communication summary controller', () => {
    let request;
    let response;

    beforeEach(() => {
        request = mockRequest(i18n);
        request.user = { userId: '123' };
        response = {
            render: () => {
                return '';
            },
            redirect: () => {
                return '';
            },
        } as unknown as Response;
    });

    afterEach(() => {
        sinon.restore();
    });

    describe('get', () => {
        it('should render the create user communication summary page', async () => {
            request.cookies = { formCookie: JSON.stringify({ bannerMessage: 'test' }) };
            const responseMock = sinon.mock(response);

            sinon.stub(UserCommunicationManagementService.prototype, 'getTableHeaders').returns(['header1']);
            const fetchSummaryStub = sinon
                .stub(UserCommunicationManagementService.prototype, 'fetchUserCommunicationSummary')
                .returns([['data1']]);

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/create-user-communication-summary', sinon.match.has('header', ['header1']));

            await createUserCommunicationSummaryController.get(request, response);
            expect(
                fetchSummaryStub.calledWith(
                    sinon.match.any,
                    'en',
                    i18n['create-user-communication-summary'].typeOfCommunicationValues,
                    sinon.match.has('roles', i18n['create-user-communication-summary'].roles)
                )
            ).to.be.true;
            responseMock.verify();
        });

        it('should render the create user communication summary page for VENUE', async () => {
            request.cookies = {
                formCookie: JSON.stringify({ bannerMessage: 'test', typeOfCommunication: 'VENUE', venues: ['1'] }),
            };
            const responseMock = sinon.mock(response);

            sinon.stub(UserCommunicationManagementService.prototype, 'getTableHeaders').returns(['header1']);
            const fetchAllLocationsStub = sinon
                .stub(LocationService.prototype, 'fetchAllLocations')
                .resolves([{ locationId: 1, name: 'Venue 1' } as any]);
            const fetchSummaryStub = sinon
                .stub(UserCommunicationManagementService.prototype, 'fetchUserCommunicationSummary')
                .returns([['data1']]);

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/create-user-communication-summary', sinon.match.has('header', ['header1']));

            await createUserCommunicationSummaryController.get(request, response);
            expect(fetchAllLocationsStub.calledOnce).to.be.true;
            expect(
                fetchSummaryStub.calledWith(
                    sinon.match.any,
                    'en',
                    i18n['create-user-communication-summary'].typeOfCommunicationValues,
                    sinon.match.has('venues', { '1': 'Venue 1' })
                )
            ).to.be.true;
            responseMock.verify();
        });
    });

    describe('post', () => {
        it('should redirect to success page on successful creation', async () => {
            const formData = { bannerMessage: 'test', typeOfCommunication: 'ALL_USERS' };
            request.cookies = { formCookie: JSON.stringify(formData) };
            const responseMock = sinon.mock(response);

            const createStub = sinon
                .stub(UserCommunicationManagementService.prototype, 'createUserCommunication')
                .resolves(true);
            sinon.stub(UserManagementService.prototype, 'auditAction').resolves();

            responseMock.expects('redirect').once().withArgs('/create-user-communication-success');

            await createUserCommunicationSummaryController.post(request, response);

            expect(createStub.calledWith(formData, '123')).to.be.true;
            responseMock.verify();
        });

        it('should render error if creation fails', async () => {
            const formData = { bannerMessage: 'test', typeOfCommunication: 'ALL_USERS' };
            request.cookies = { formCookie: JSON.stringify(formData) };
            const responseMock = sinon.mock(response);

            sinon.stub(UserCommunicationManagementService.prototype, 'createUserCommunication').resolves(false);
            sinon.stub(UserCommunicationManagementService.prototype, 'getTableHeaders').returns(['header1']);
            const fetchSummaryStub = sinon
                .stub(UserCommunicationManagementService.prototype, 'fetchUserCommunicationSummary')
                .returns([['data1']]);

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/create-user-communication-summary', sinon.match.has('displayError', true));

            await createUserCommunicationSummaryController.post(request, response);
            expect(
                fetchSummaryStub.calledWith(
                    sinon.match.any,
                    'en',
                    i18n['create-user-communication-summary'].typeOfCommunicationValues,
                    sinon.match.has('roles', i18n['create-user-communication-summary'].roles)
                )
            ).to.be.true;
            responseMock.verify();
        });

        it('should render error if creation fails for VENUE', async () => {
            const formData = { bannerMessage: 'test', typeOfCommunication: 'VENUE', venues: ['1'] };
            request.cookies = { formCookie: JSON.stringify(formData) };
            const responseMock = sinon.mock(response);

            sinon.stub(UserCommunicationManagementService.prototype, 'createUserCommunication').resolves(false);
            sinon.stub(UserCommunicationManagementService.prototype, 'getTableHeaders').returns(['header1']);
            const fetchAllLocationsStub = sinon
                .stub(LocationService.prototype, 'fetchAllLocations')
                .resolves([{ locationId: 1, name: 'Venue 1' } as any]);
            const fetchSummaryStub = sinon
                .stub(UserCommunicationManagementService.prototype, 'fetchUserCommunicationSummary')
                .returns([['data1']]);

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/create-user-communication-summary', sinon.match.has('displayError', true));

            await createUserCommunicationSummaryController.post(request, response);
            expect(fetchAllLocationsStub.calledOnce).to.be.true;
            expect(
                fetchSummaryStub.calledWith(
                    sinon.match.any,
                    'en',
                    i18n['create-user-communication-summary'].typeOfCommunicationValues,
                    sinon.match.has('venues', { '1': 'Venue 1' })
                )
            ).to.be.true;
            responseMock.verify();
        });
    });
});
