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
        it.each([
            { type: 'ALL_USERS', redirectPath: '/create-user-communication-summary' },
            { type: 'JURISDICTION', redirectPath: '/create-user-communication-jurisdiction' },
            { type: 'USER_ROLE', redirectPath: '/create-user-communication-role' },
            { type: 'USER_PROVENANCE', redirectPath: '/create-user-communication-provenance' },
            { type: 'VENUE', redirectPath: '/create-user-communication-venue' },
        ])('should redirect to the correct page when $type is selected', async ({ type, redirectPath }) => {
            const responseMock = sinon.mock(response);
            request.body = {
                bannerMessage: 'test',
                bannerMessageWelsh: 'test',
                typeOfCommunication: type,
            };

            sinon.stub(UserCommunicationManagementService.prototype, 'fetchUserCommunicationFormErrors').returns(null);

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs(redirectPath);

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
