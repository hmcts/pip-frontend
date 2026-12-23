import { Response } from 'express';
import { mockRequest } from '../../mocks/mockRequest';
import sinon from 'sinon';
import EditUserCommunicationSuccessController from '../../../../main/controllers/system-admin/EditUserCommunicationSuccessController';

const editUserCommunicationSuccessController = new EditUserCommunicationSuccessController();

describe('Edit user communication success controller', () => {
    const i18n = {
        'edit-user-communication-success': {},
    };

    it('should render the success page and clear the cookie', async () => {
        const response = {
            render: () => {
                return '';
            },
            clearCookie: () => {
                return '';
            },
        } as unknown as Response;
        const request = mockRequest(i18n);
        const responseMock = sinon.mock(response);

        responseMock.expects('clearCookie').once().withArgs('formCookie');
        responseMock
            .expects('render')
            .once()
            .withArgs('system-admin/edit-user-communication-success', i18n['edit-user-communication-success']);

        await editUserCommunicationSuccessController.get(request, response);
        responseMock.verify();
    });
});
