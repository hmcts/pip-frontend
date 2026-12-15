import { Response } from 'express';
import { mockRequest } from '../../mocks/mockRequest';
import sinon from 'sinon';
import CreateUserCommunicationVenueController from '../../../../main/controllers/system-admin/CreateUserCommunicationVenueController';
import { LocationService } from '../../../../main/service/LocationService';

const createUserCommunicationVenueController = new CreateUserCommunicationVenueController();

const i18n = {
    'create-user-communication-venue': {
        title: 'Venue Selection',
    },
};

const mockAlphabetisedList = {
    A: {
        'Court A': { id: 1 },
    },
};

describe('Create user communication venue controller', () => {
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
        sinon.stub(LocationService.prototype, 'generateAlphabetisedAllCourtList').resolves(mockAlphabetisedList);
    });

    afterEach(() => {
        sinon.restore();
    });

    describe('get', () => {
        it('should render the venue selection page', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ venues: ['1'] }) };

            responseMock
                .expects('render')
                .once()
                .withArgs(
                    'system-admin/create-user-communication-venue',
                    sinon.match.has('venues', ['1']).and(sinon.match.has('alphabetisedList', mockAlphabetisedList))
                );

            await createUserCommunicationVenueController.get(request, response);
            responseMock.verify();
        });

        it('should render the venue selection page with empty venues if no cookie', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = {};

            responseMock
                .expects('render')
                .once()
                .withArgs(
                    'system-admin/create-user-communication-venue',
                    sinon.match.has('venues', []).and(sinon.match.has('alphabetisedList', mockAlphabetisedList))
                );

            await createUserCommunicationVenueController.get(request, response);
            responseMock.verify();
        });
    });

    describe('post', () => {
        it('should redirect to summary page when venues are selected', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'VENUE' }) };
            request.body = {
                venues: '1',
            };

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/create-user-communication-summary');

            await createUserCommunicationVenueController.post(request, response);
            responseMock.verify();
        });

        it('should redirect to summary page when multiple venues are selected', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'VENUE' }) };
            request.body = {
                venues: ['1', '2'],
            };

            responseMock.expects('cookie').once();
            responseMock.expects('redirect').once().withArgs('/create-user-communication-summary');

            await createUserCommunicationVenueController.post(request, response);
            responseMock.verify();
        });

        it('should render page with error if no venues are selected', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'VENUE' }) };
            request.body = {};

            responseMock
                .expects('render')
                .once()
                .withArgs(
                    'system-admin/create-user-communication-venue',
                    sinon.match.has('displayError', true).and(sinon.match.has('alphabetisedList', mockAlphabetisedList))
                );

            await createUserCommunicationVenueController.post(request, response);
            responseMock.verify();
        });
    });
});
