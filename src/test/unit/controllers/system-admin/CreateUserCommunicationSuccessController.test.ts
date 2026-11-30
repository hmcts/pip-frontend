import { Response } from 'express';
import { mockRequest } from '../../mocks/mockRequest';
import sinon from 'sinon';
import CreateUserCommunicationSuccessController from '../../../../main/controllers/system-admin/CreateUserCommunicationSuccessController';

const createUserCommunicationSuccessController = new CreateUserCommunicationSuccessController();

describe('Create user communication success controller', () => {
    const i18n = {
        'create-user-communication-success': {},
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
            .withArgs('system-admin/create-user-communication-success', i18n['create-user-communication-success']);

        await createUserCommunicationSuccessController.get(request, response);
        responseMock.verify();
    });
});
