import { Response } from 'express';
import { mockRequest } from '../../mocks/mockRequest';
import sinon from 'sinon';
import CreateUserCommunicationJurisdictionController from '../../../../main/controllers/system-admin/CreateUserCommunicationJurisdictionController';

const createUserCommunicationJurisdictionController = new CreateUserCommunicationJurisdictionController();

const i18n = {
    'create-user-communication-jurisdiction': {
        title: 'Jurisdiction Selection',
    },
};

describe('Create user communication jurisdiction controller', () => {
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
        it('should render the jurisdiction selection page', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ subJurisdictions: ['Crime'] }) };

            responseMock
                .expects('render')
                .once()
                .withArgs(
                    'system-admin/create-user-communication-jurisdiction',
                    sinon.match.has('subJurisdictions', ['Crime'])
                );

            await createUserCommunicationJurisdictionController.get(request, response);
            responseMock.verify();
        });

        it('should render the jurisdiction selection page with empty subJurisdictions if no cookie', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = {};

            responseMock
                .expects('render')
                .once()
                .withArgs(
                    'system-admin/create-user-communication-jurisdiction',
                    sinon.match.has('subJurisdictions', [])
                );

            await createUserCommunicationJurisdictionController.get(request, response);
            responseMock.verify();
        });
    });

    describe('post', () => {
        it('should redirect to summary page when jurisdictions are selected', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'JURISDICTION' }) };
            request.body = {
                Jurisdiction: 'Crime',
                Crime: ['Crown Court', 'Magistrates Court'],
            };

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/create-user-communication-summary');

            await createUserCommunicationJurisdictionController.post(request, response);
            responseMock.verify();
        });

        it('should redirect to summary page when multiple jurisdictions are selected', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'JURISDICTION' }) };
            request.body = {
                Jurisdiction: ['Crime', 'Civil'],
                Crime: 'Crown Court',
                Civil: 'High Court',
            };

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/create-user-communication-summary');

            await createUserCommunicationJurisdictionController.post(request, response);
            responseMock.verify();
        });

        it('should render page with error if no jurisdictions are selected', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'JURISDICTION' }) };
            request.body = {};

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/create-user-communication-jurisdiction', sinon.match.has('displayError', true));

            await createUserCommunicationJurisdictionController.post(request, response);
            responseMock.verify();
        });
    });
});
