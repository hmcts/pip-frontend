import { Response } from 'express';
import { mockRequest } from '../../mocks/mockRequest';
import sinon from 'sinon';
import CreateUserCommunicationRoleController from '../../../../main/controllers/system-admin/CreateUserCommunicationRoleController';

const createUserCommunicationRoleController = new CreateUserCommunicationRoleController();

const i18n = {
    'create-user-communication-role': {
        title: 'Role Selection',
    },
};

describe('Create user communication role controller', () => {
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
        it('should render the role selection page', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ userRoles: ['SYSTEM_ADMIN'] }) };

            responseMock
                .expects('render')
                .once()
                .withArgs(
                    'system-admin/create-user-communication-role',
                    sinon.match.has('userRoles', ['SYSTEM_ADMIN'])
                );

            await createUserCommunicationRoleController.get(request, response);
            responseMock.verify();
        });

        it('should render the role selection page with empty userRoles if no cookie', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = {};

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/create-user-communication-role', sinon.match.has('userRoles', []));

            await createUserCommunicationRoleController.get(request, response);
            responseMock.verify();
        });
    });

    describe('post', () => {
        it('should redirect to summary page when roles are selected', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'USER_ROLE' }) };
            request.body = {
                userRoles: 'SYSTEM_ADMIN',
            };

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/create-user-communication-summary');

            await createUserCommunicationRoleController.post(request, response);
            responseMock.verify();
        });

        it('should redirect to summary page when multiple roles are selected', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'USER_ROLE' }) };
            request.body = {
                userRoles: ['SYSTEM_ADMIN', 'VERIFIED'],
            };

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/create-user-communication-summary');

            await createUserCommunicationRoleController.post(request, response);
            responseMock.verify();
        });

        it('should render page with error if no roles are selected', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'USER_ROLE' }) };
            request.body = {};

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/create-user-communication-role', sinon.match.has('displayError', true));

            await createUserCommunicationRoleController.post(request, response);
            responseMock.verify();
        });
    });
});
