import { Response } from 'express';
import { mockRequest } from '../../mocks/mockRequest';
import sinon from 'sinon';
import EditUserCommunicationJurisdictionController from '../../../../main/controllers/system-admin/EditUserCommunicationJurisdictionController';

const editUserCommunicationJurisdictionController = new EditUserCommunicationJurisdictionController();

const i18n = {
    'edit-user-communication-jurisdiction': {
        title: 'Jurisdiction Selection',
    },
};

describe('Edit user communication jurisdiction controller', () => {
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
                    'system-admin/edit-user-communication-jurisdiction',
                    sinon.match.has('subJurisdictions', ['Crime'])
                );

            await editUserCommunicationJurisdictionController.get(request, response);
            responseMock.verify();
        });

        it('should render the jurisdiction selection page with sorted jurisdictions', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = {};

            responseMock
                .expects('render')
                .once()
                .withArgs(
                    'system-admin/edit-user-communication-jurisdiction',
                    sinon.match(args => {
                        const keys = Object.keys(args.jurisdictionLookup);
                        const crimeSub = args.jurisdictionLookup['Crime'];
                        return (
                            keys[0] === 'Civil' &&
                            keys[1] === 'Crime' &&
                            keys[2] === 'Family' &&
                            keys[3] === 'Tribunal' &&
                            crimeSub[0] === 'Court of Appeal (Criminal Division)' &&
                            crimeSub[1] === 'Crown Court' &&
                            crimeSub[2] === 'Magistrates Court'
                        );
                    })
                );

            await editUserCommunicationJurisdictionController.get(request, response);
            responseMock.verify();
        });

        it('should render the jurisdiction selection page with sorted jurisdictions in Welsh', async () => {
            const responseMock = sinon.mock(response);
            request.lng = 'cy';
            request.cookies = {};

            responseMock
                .expects('render')
                .once()
                .withArgs(
                    'system-admin/edit-user-communication-jurisdiction',
                    sinon.match(args => {
                        const keys = Object.keys(args.jurisdictionLookup);
                        return (
                            keys[0] === 'Civil' && keys[1] === 'Family' && keys[2] === 'Tribunal' && keys[3] === 'Crime'
                        );
                    })
                );

            await editUserCommunicationJurisdictionController.get(request, response);
            responseMock.verify();
        });

        it('should render the jurisdiction selection page with empty subJurisdictions if no cookie', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = {};

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/edit-user-communication-jurisdiction', sinon.match.has('subJurisdictions', []));

            await editUserCommunicationJurisdictionController.get(request, response);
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
            responseMock.expects('redirect').once().withArgs('/edit-user-communication-summary');

            await editUserCommunicationJurisdictionController.post(request, response);
            responseMock.verify();
        });

        it('should redirect to summary page when multiple jurisdictions are selected and verify they are sorted', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'JURISDICTION' }) };
            request.body = {
                Jurisdiction: ['Crime', 'Civil'],
                Crime: 'Crown Court',
                Civil: 'High Court',
            };

            responseMock
                .expects('cookie')
                .once()
                .withArgs(
                    'formCookie',
                    sinon.match(value => {
                        const parsed = JSON.parse(value);
                        return (
                            parsed.subJurisdictions[0] === 'Civil' &&
                            parsed.subJurisdictions[1] === 'Crime' &&
                            parsed.subJurisdictions[2] === 'Crown Court' &&
                            parsed.subJurisdictions[3] === 'High Court'
                        );
                    }),
                    { secure: true, httpOnly: true }
                );
            responseMock.expects('redirect').once().withArgs('/edit-user-communication-summary');

            await editUserCommunicationJurisdictionController.post(request, response);
            responseMock.verify();
        });

        it('should render page with error if no jurisdictions are selected', async () => {
            const responseMock = sinon.mock(response);
            request.cookies = { formCookie: JSON.stringify({ typeOfCommunication: 'JURISDICTION' }) };
            request.body = {};

            responseMock
                .expects('render')
                .once()
                .withArgs('system-admin/edit-user-communication-jurisdiction', sinon.match.has('displayError', true));

            await editUserCommunicationJurisdictionController.post(request, response);
            responseMock.verify();
        });
    });
});
