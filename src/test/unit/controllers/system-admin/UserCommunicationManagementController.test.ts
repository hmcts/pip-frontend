import { Response } from 'express';
import { mockRequest } from '../../mocks/mockRequest';
import sinon from 'sinon';
import UserCommunicationManagementController from '../../../../main/controllers/system-admin/UserCommunicationManagementController';
import { UserCommunicationManagementService } from '../../../../main/service/UserCommunicationManagementService';
import { LocationService } from '../../../../main/service/LocationService';
import { expect } from 'chai';

const userCommunicationManagementController = new UserCommunicationManagementController();

const i18n = {
    'user-communication-management': {
        typeOfCommunicationValues: {
            USER_ROLE: 'User Role',
        },
        roles: { ROLE_A: 'Role A' },
        provenances: { PROV_A: 'Prov A' },
    },
};

describe('User communication management controller', () => {
    let request;
    let response;

    beforeEach(() => {
        request = mockRequest(i18n);
        response = {
            render: () => {
                return '';
            },
            clearCookie: () => {
                return '';
            },
        } as unknown as Response;
    });

    afterEach(() => {
        sinon.restore();
    });

    it('should render the user communication management page', async () => {
        const responseMock = sinon.mock(response);

        sinon.stub(UserCommunicationManagementService.prototype, 'getTableHeaders').returns(['header1']);
        const fetchAllLocationsStub = sinon
            .stub(LocationService.prototype, 'fetchAllLocations')
            .resolves([{ locationId: 1, name: 'Venue 1' } as any]);
        const fetchAllUserCommunicationStub = sinon
            .stub(UserCommunicationManagementService.prototype, 'fetchAllUserCommunication')
            .resolves([['data1']]);

        responseMock.expects('clearCookie').once().withArgs('formCookie');
        responseMock
            .expects('render')
            .once()
            .withArgs('system-admin/user-communication-management', sinon.match.has('header', ['header1']));

        await userCommunicationManagementController.get(request, response);
        expect(fetchAllLocationsStub.calledOnce).to.be.true;
        expect(
            fetchAllUserCommunicationStub.calledWith(
                'en',
                i18n['user-communication-management'].typeOfCommunicationValues,
                sinon.match.has('venues', { '1': 'Venue 1' })
            )
        ).to.be.true;
        responseMock.verify();
    });
});
