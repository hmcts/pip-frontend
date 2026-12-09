import sinon from 'sinon';
import request from 'supertest';
import { app } from '../../../../main/app';
import { expect } from 'chai';
import { UserCommunicationManagementService } from '../../../../main/service/UserCommunicationManagementService';
import { LocationService } from '../../../../main/service/LocationService';
import { request as expressRequest } from 'express';

const PAGE_URL = '/user-communication-management';
const headingClass = 'govuk-heading-l';
const tableHeaderClass = 'govuk-table__header';
const bodyClass = 'govuk-body';

let htmlRes: Document;

const stubLocation = sinon.stub(LocationService.prototype, 'fetchAllLocations');
stubLocation.resolves([{ locationId: 1, name: 'Venue 1' }]);

const stubTableHeaders = sinon.stub(UserCommunicationManagementService.prototype, 'getTableHeaders');
stubTableHeaders.returns([{ text: 'Header 1' }, { text: 'Header 2' }]);

const stubFetchData = sinon.stub(UserCommunicationManagementService.prototype, 'fetchAllUserCommunication');

describe('User Communication Management Page', () => {
    describe('with results', () => {
        beforeAll(async () => {
            expressRequest['user'] = { roles: 'SYSTEM_ADMIN' };
            stubFetchData.resolves([
                [
                    { text: 'Comm 1' },
                    { text: 'Role 1' }
                ]
            ]);

            await request(app)
                .get(PAGE_URL)
                .then(res => {
                    htmlRes = new DOMParser().parseFromString(res.text, 'text/html');
                });
        });

        it('should display heading', () => {
            const header = htmlRes.getElementsByClassName(headingClass);
            expect(header[0].innerHTML).contains('User Communication Management', 'Could not find the header');
        });

        it('should display add communication button', () => {
            const button = htmlRes.getElementById('create-user-communication');
            expect(button.innerHTML).contains('Add new communication', 'Could not find the button');
        });

        it('should display table headers', () => {
            const tableHeader = htmlRes.getElementsByClassName(tableHeaderClass);
            expect(tableHeader[0].innerHTML).contains('Header 1', 'Could not find the header');
            expect(tableHeader[1].innerHTML).contains('Header 2', 'Could not find the header');
        });

        it('should display table data', () => {
            const tableCell = htmlRes.getElementsByClassName('govuk-table__cell');
            expect(tableCell[0].innerHTML).contains('Comm 1', 'Could not find the cell data');
        });
    });

    describe('without results', () => {
        beforeAll(async () => {
            expressRequest['user'] = { roles: 'SYSTEM_ADMIN' };
            stubFetchData.resolves([]);

            await request(app)
                .get(PAGE_URL)
                .then(res => {
                    htmlRes = new DOMParser().parseFromString(res.text, 'text/html');
                });
        });

        it('should display no results message', () => {
            const main = htmlRes.getElementsByTagName('main')[0];
            const body = main.getElementsByClassName(bodyClass);
            expect(body[0].innerHTML).contains('No user communications could be found.', 'Could not find the no results message');
        });

        it('should not display the error summary', () => {
            const errorSummary = htmlRes.getElementsByClassName('govuk-error-summary');
            expect(errorSummary.length).to.equal(0, 'Error summary should not be displayed');
        });
    });
});
