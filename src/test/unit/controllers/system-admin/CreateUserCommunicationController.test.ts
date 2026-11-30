import { Response } from 'express';
import { mockRequest } from '../../mocks/mockRequest';
import sinon from 'sinon';
import CreateUserCommunicationController from '../../../../main/controllers/system-admin/CreateUserCommunicationController';
import { UserCommunicationManagementService } from '../../../../main/service/UserCommunicationManagementService';

const createUserCommunicationController = new CreateUserCommunicationController();

const i18n = {
    'create-user-communication': {
        title: 'Create User Communication',
    },
};

describe('Create user communication controller', () => {
    let request;
    let response;

    beforeEach(() => {
        request = mockRequest(i18n);
        response = {
            render: () => {
                return '';
            },
            redirect: () => {
                return '';
            },
            cookie: () => {
                return '';
            },
        } as unknown as Response;
    });

    afterEach(() => {
        sinon.restore();
    });

    describe('get', () => {
        it('should render the create user communication page', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ bannerMessage: 'test' }) };

            responseMock
                .expects('render')
                .once()
                .withArgs(
                    'system-admin/create-user-communication',
                    sinon.match.has('formData', { bannerMessage: 'test' })
                );

            await createUserCommunicationController.get(request, response);
            responseMock.verify();
        });
    });

    describe('post', () => {
        it('should redirect to summary page when all users is selected', async () => {
            const responseMock = sinon.mock(response);
            request.body = {
                bannerMessage: 'test',
                bannerMessageWelsh: 'test',
                typeOfCommunication: 'ALL_USERS',
            };

            sinon.stub(UserCommunicationManagementService.prototype, 'fetchUserCommunicationFormErrors').returns(null);

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/create-user-communication-summary');

            await createUserCommunicationController.post(request, response);
            responseMock.verify();
        });

        it('should redirect to jurisdiction page when jurisdiction is selected', async () => {
            const responseMock = sinon.mock(response);
            request.body = {
                bannerMessage: 'test',
                bannerMessageWelsh: 'test',
                typeOfCommunication: 'JURISDICTION',
            };

            sinon.stub(UserCommunicationManagementService.prototype, 'fetchUserCommunicationFormErrors').returns(null);

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/create-user-communication-jurisdiction');

            await createUserCommunicationController.post(request, response);
            responseMock.verify();
        });

        it('should redirect to role page when role is selected', async () => {
            const responseMock = sinon.mock(response);
            request.body = {
                bannerMessage: 'test',
                bannerMessageWelsh: 'test',
                typeOfCommunication: 'USER_ROLE',
            };

            sinon.stub(UserCommunicationManagementService.prototype, 'fetchUserCommunicationFormErrors').returns(null);

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/create-user-communication-role');

            await createUserCommunicationController.post(request, response);
            responseMock.verify();
        });

        it('should redirect to provenance page when provenance is selected', async () => {
            const responseMock = sinon.mock(response);
            request.body = {
                bannerMessage: 'test',
                bannerMessageWelsh: 'test',
                typeOfCommunication: 'USER_PROVENANCE',
            };

            sinon.stub(UserCommunicationManagementService.prototype, 'fetchUserCommunicationFormErrors').returns(null);

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/create-user-communication-provenance');

            await createUserCommunicationController.post(request, response);
            responseMock.verify();
        });

        it('should redirect to venue page when venue is selected', async () => {
            const responseMock = sinon.mock(response);
            request.body = {
                bannerMessage: 'test',
                bannerMessageWelsh: 'test',
                typeOfCommunication: 'VENUE',
            };

            sinon.stub(UserCommunicationManagementService.prototype, 'fetchUserCommunicationFormErrors').returns(null);

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/create-user-communication-venue');

            await createUserCommunicationController.post(request, response);
            responseMock.verify();
        });

        it('should render page with error if validation fails', async () => {
            const responseMock = sinon.mock(response);
            request.body = {
                bannerMessage: 'test',
            };

            sinon
                .stub(UserCommunicationManagementService.prototype, 'fetchUserCommunicationFormErrors')
                .returns({ typeOfCommunicationError: true });

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/create-user-communication', sinon.match.has('formErrors'));

            await createUserCommunicationController.post(request, response);
            responseMock.verify();
        });
    });
});
