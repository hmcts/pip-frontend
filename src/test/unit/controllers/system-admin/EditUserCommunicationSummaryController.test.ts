import { Response } from 'express';
import { mockRequest } from '../../mocks/mockRequest';
import sinon from 'sinon';
import EditUserCommunicationSummaryController from '../../../../main/controllers/system-admin/EditUserCommunicationSummaryController';
import { UserCommunicationManagementService } from '../../../../main/service/UserCommunicationManagementService';
import { expect } from 'chai';

const editUserCommunicationSummaryController = new EditUserCommunicationSummaryController();

const i18n = {
    'edit-user-communication-summary': {
        title: 'Edit Summary',
        confirmButton: 'Confirm',
        cancelButton: 'Cancel',
        typeOfCommunicationValues: {
            ALL_USERS: 'All users',
        },
        roles: { ROLE: 'Role' },
        provenances: { PROV: 'Provenance' },
    },
};

describe('Edit user communication summary controller', () => {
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
        it('should render the edit user communication summary page', async () => {
            request.cookies = { formCookie: JSON.stringify({ bannerMessage: 'test', userCommunicationId: '123' }) };
            const responseMock = sinon.mock(response);

            const getSummaryStub = sinon
                .stub(UserCommunicationManagementService.prototype, 'getSummaryViewData')
                .resolves({ viewData: 'test' });

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/edit-user-communication-summary', { viewData: 'test' });

            await editUserCommunicationSummaryController.get(request, response);
            expect(getSummaryStub.calledWith(sinon.match.any, i18n['edit-user-communication-summary'])).to.be.true;
            responseMock.verify();
        });
    });

    describe('post', () => {
        it('should redirect to success page on successful update', async () => {
            const formData = { bannerMessage: 'test', userCommunicationId: '123', typeOfCommunication: 'ALL_USERS' };
            request.cookies = { formCookie: JSON.stringify(formData) };
            request.query = {}; // No ID in query
            const responseMock = sinon.mock(response);

            const updateStub = sinon
                .stub(UserCommunicationManagementService.prototype, 'updateUserCommunication')
                .resolves(true);

            responseMock.expects('redirect').once().withArgs('/edit-user-communication-success');

            await editUserCommunicationSummaryController.post(request, response);

            expect(updateStub.calledWith(formData, '123', '123')).to.be.true;
            responseMock.verify();
        });

        it('should render error if update fails', async () => {
            const formData = { bannerMessage: 'test', userCommunicationId: '123', typeOfCommunication: 'ALL_USERS' };
            request.cookies = { formCookie: JSON.stringify(formData) };
            request.query = {};
            const responseMock = sinon.mock(response);

            sinon.stub(UserCommunicationManagementService.prototype, 'updateUserCommunication').resolves(false);
            const getSummaryStub = sinon
                .stub(UserCommunicationManagementService.prototype, 'getSummaryViewData')
                .resolves({ viewData: 'test error' });

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/edit-user-communication-summary', { viewData: 'test error' });

            await editUserCommunicationSummaryController.post(request, response);
            expect(getSummaryStub.calledWith(sinon.match.any, i18n['edit-user-communication-summary'], true)).to.be
                .true;
            responseMock.verify();
        });

        it('should render error if update fails for VENUE', async () => {
            const formData = {
                bannerMessage: 'test',
                userCommunicationId: '123',
                typeOfCommunication: 'VENUE',
                venues: ['1'],
            };
            request.cookies = { formCookie: JSON.stringify(formData) };
            const responseMock = sinon.mock(response);

            sinon.stub(UserCommunicationManagementService.prototype, 'updateUserCommunication').resolves(false);
            const getSummaryStub = sinon
                .stub(UserCommunicationManagementService.prototype, 'getSummaryViewData')
                .resolves({ viewData: 'test venue error' });

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/edit-user-communication-summary', { viewData: 'test venue error' });

            await editUserCommunicationSummaryController.post(request, response);
            expect(getSummaryStub.calledWith(sinon.match.any, i18n['edit-user-communication-summary'], true)).to.be
                .true;
            responseMock.verify();
        });

        it('should render error page if no ID in formData', async () => {
            request.cookies = { formCookie: JSON.stringify({ bannerMessage: 'test' }) };
            const responseMock = sinon.mock(response);

            responseMock.expects('render').once().withArgs('error', sinon.match.any);

            await editUserCommunicationSummaryController.post(request, response);
            responseMock.verify();
        });
    });
});
