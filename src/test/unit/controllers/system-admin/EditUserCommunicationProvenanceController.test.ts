import { Response } from 'express';
import { mockRequest } from '../../mocks/mockRequest';
import sinon from 'sinon';
import EditUserCommunicationProvenanceController from '../../../../main/controllers/system-admin/EditUserCommunicationProvenanceController';

const editUserCommunicationProvenanceController = new EditUserCommunicationProvenanceController();

const i18n = {
    'edit-user-communication-provenance': {
        title: 'Provenance Selection',
    },
};

describe('Edit user communication provenance controller', () => {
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
        it('should render the provenance selection page', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ userProvenances: ['SSO'] }) };

            responseMock
                .expects('render')
                .once()
                .withArgs(
                    'system-admin/edit-user-communication-provenance',
                    sinon.match.has('userProvenances', ['SSO'])
                );

            await editUserCommunicationProvenanceController.get(request, response);
            responseMock.verify();
        });

        it('should render the provenance selection page with empty userProvenances if no cookie', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = {};

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/edit-user-communication-provenance', sinon.match.has('userProvenances', []));

            await editUserCommunicationProvenanceController.get(request, response);
            responseMock.verify();
        });
    });

    describe('post', () => {
        it('should redirect to summary page when provenances are selected', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'USER_PROVENANCE' }) };
            request.body = {
                userProvenances: 'SSO',
            };

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/edit-user-communication-summary');

            await editUserCommunicationProvenanceController.post(request, response);
            responseMock.verify();
        });

        it('should redirect to summary page when multiple provenances are selected', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'USER_PROVENANCE' }) };
            request.body = {
                userProvenances: ['SSO', 'B2C'],
            };

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/edit-user-communication-summary');

            await editUserCommunicationProvenanceController.post(request, response);
            responseMock.verify();
        });

        it('should render page with error if no provenances are selected', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'USER_PROVENANCE' }) };
            request.body = {};

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/edit-user-communication-provenance', sinon.match.has('displayError', true));

            await editUserCommunicationProvenanceController.post(request, response);
            responseMock.verify();
        });
    });
});
