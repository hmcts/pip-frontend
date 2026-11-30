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
        it('should redirect to summary page when all users is selected', async () => {
            const responseMock = sinon.mock(response);
            request.query = { id: '1' };
            request.body = {
                bannerMessage: 'test',
                typeOfCommunication: 'ALL_USERS',
            };

            sinon
                .stub(UserCommunicationManagementService.prototype, 'getFormDataById')
                .resolves({ userCommunicationId: '1' });

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/edit-user-communication-summary');

            await editUserCommunicationController.post(request, response);
            responseMock.verify();
        });

        it('should redirect to jurisdiction page when jurisdiction is selected', async () => {
            const responseMock = sinon.mock(response);
            request.query = { id: '1' };
            request.body = {
                bannerMessage: 'test',
                typeOfCommunication: 'JURISDICTION',
            };

            sinon
                .stub(UserCommunicationManagementService.prototype, 'getFormDataById')
                .resolves({ userCommunicationId: '1' });

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/edit-user-communication-jurisdiction');

            await editUserCommunicationController.post(request, response);
            responseMock.verify();
        });

        it('should redirect to role page when role is selected', async () => {
            const responseMock = sinon.mock(response);
            request.query = { id: '1' };
            request.body = {
                bannerMessage: 'test',
                typeOfCommunication: 'USER_ROLE',
            };

            sinon
                .stub(UserCommunicationManagementService.prototype, 'getFormDataById')
                .resolves({ userCommunicationId: '1' });

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/edit-user-communication-role');

            await editUserCommunicationController.post(request, response);
            responseMock.verify();
        });

        it('should redirect to provenance page when provenance is selected', async () => {
            const responseMock = sinon.mock(response);
            request.query = { id: '1' };
            request.body = {
                bannerMessage: 'test',
                typeOfCommunication: 'USER_PROVENANCE',
            };

            sinon
                .stub(UserCommunicationManagementService.prototype, 'getFormDataById')
                .resolves({ userCommunicationId: '1' });

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/edit-user-communication-provenance');

            await editUserCommunicationController.post(request, response);
            responseMock.verify();
        });

        it('should redirect to venue page when venue is selected', async () => {
            const responseMock = sinon.mock(response);
            request.query = { id: '1' };
            request.body = {
                bannerMessage: 'test',
                typeOfCommunication: 'VENUE',
            };

            sinon
                .stub(UserCommunicationManagementService.prototype, 'getFormDataById')
                .resolves({ userCommunicationId: '1' });

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/edit-user-communication-venue');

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
