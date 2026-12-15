import { Response } from 'express';
import { mockRequest } from '../../mocks/mockRequest';
import sinon from 'sinon';
import CreateUserCommunicationProvenanceController from '../../../../main/controllers/system-admin/CreateUserCommunicationProvenanceController';

const createUserCommunicationProvenanceController = new CreateUserCommunicationProvenanceController();

const i18n = {
    'create-user-communication-provenance': {
        title: 'Provenance Selection',
    },
};

describe('Create user communication provenance controller', () => {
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
            request.cookies = { formCookie: JSON.stringify({ userProvenances: ['CFT_IDAM'] }) };

            responseMock
                .expects('render')
                .once()
                .withArgs(
                    'system-admin/create-user-communication-provenance',
                    sinon.match.has('userProvenances', ['CFT_IDAM'])
                );

            await createUserCommunicationProvenanceController.get(request, response);
            responseMock.verify();
        });

        it('should render the provenance selection page with empty userProvenances if no cookie', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = {};

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/create-user-communication-provenance', sinon.match.has('userProvenances', []));

            await createUserCommunicationProvenanceController.get(request, response);
            responseMock.verify();
        });
    });

    describe('post', () => {
        it('should redirect to summary page when provenances are selected', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'USER_PROVENANCE' }) };
            request.body = {
                userProvenances: 'CFT_IDAM',
            };

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/create-user-communication-summary');

            await createUserCommunicationProvenanceController.post(request, response);
            responseMock.verify();
        });

        it('should redirect to summary page when multiple provenances are selected', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'USER_PROVENANCE' }) };
            request.body = {
                userProvenances: ['CFT_IDAM', 'B2C'],
            };

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/create-user-communication-summary');

            await createUserCommunicationProvenanceController.post(request, response);
            responseMock.verify();
        });

        it('should render page with error if no provenances are selected', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'USER_PROVENANCE' }) };
            request.body = {};

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/create-user-communication-provenance', sinon.match.has('displayError', true));

            await createUserCommunicationProvenanceController.post(request, response);
            responseMock.verify();
        });
    });
});
