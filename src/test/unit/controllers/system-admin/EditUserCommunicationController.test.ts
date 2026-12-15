import { Response } from 'express';
import { mockRequest } from '../../mocks/mockRequest';
import sinon from 'sinon';
import EditUserCommunicationController from '../../../../main/controllers/system-admin/EditUserCommunicationController';
import { UserCommunicationManagementService } from '../../../../main/service/UserCommunicationManagementService';

const editUserCommunicationController = new EditUserCommunicationController();

const i18n = {
    'edit-user-communication': {
        title: 'Edit User Communication',
    },
};

describe('Edit user communication controller', () => {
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
            cookie: () => {
                return '';
            },
        } as unknown as Response;
    });

    afterEach(() => {
        sinon.restore();
    });

    describe('get', () => {
        it('should render the edit user communication page with data from service if no cookie matches', async () => {
            const responseMock = sinon.mock(response);
            request.query = { id: '1' };
            const mockData = { userCommunicationId: '1', bannerMessage: 'test' };
            sinon.stub(UserCommunicationManagementService.prototype, 'getFormDataById').resolves(mockData);

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/edit-user-communication', sinon.match.has('formData', mockData));

            await editUserCommunicationController.get(request, response);
            responseMock.verify();
        });

        it('should render the edit user communication page with data from cookie if it matches ID', async () => {
            const responseMock = sinon.mock(response);
            request.query = { id: '1' };
            const mockData = { userCommunicationId: '1', bannerMessage: 'cookie' };
            request.cookies = { formCookie: JSON.stringify(mockData) };

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/edit-user-communication', sinon.match.has('formData', mockData));

            await editUserCommunicationController.get(request, response);
            responseMock.verify();
        });

        it('should render error page if no ID in query', async () => {
            const responseMock = sinon.mock(response);
            request.query = {};

            responseMock.expects('render').once().withArgs('error', sinon.match.any);

            await editUserCommunicationController.get(request, response);
            responseMock.verify();
        });
    });

    describe('post', () => {
        it.each([
            { type: 'ALL_USERS', redirectPath: '/edit-user-communication-summary' },
            { type: 'JURISDICTION', redirectPath: '/edit-user-communication-jurisdiction' },
            { type: 'USER_ROLE', redirectPath: '/edit-user-communication-role' },
            { type: 'USER_PROVENANCE', redirectPath: '/edit-user-communication-provenance' },
            { type: 'VENUE', redirectPath: '/edit-user-communication-venue' },
        ])('should redirect to the correct page when $type is selected', async ({ type, redirectPath }) => {
            const responseMock = sinon.mock(response);
            request.query = { id: '1' };
            request.body = {
                bannerMessage: 'test',
                typeOfCommunication: type,
            };

            sinon
                .stub(UserCommunicationManagementService.prototype, 'getFormDataById')
                .resolves({ userCommunicationId: '1' });

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs(redirectPath);

            await editUserCommunicationController.post(request, response);
            responseMock.verify();
        });

        it('should render error page if no ID in query on post', async () => {
            const responseMock = sinon.mock(response);
            request.query = {};

            responseMock.expects('render').once().withArgs('error', sinon.match.any);

            await editUserCommunicationController.post(request, response);
            responseMock.verify();
        });
    });
});
