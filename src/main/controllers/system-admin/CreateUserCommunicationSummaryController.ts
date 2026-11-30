import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { cloneDeep } from 'lodash';
import { UserCommunicationManagementService } from '../../service/UserCommunicationManagementService';
import { UserManagementService } from '../../service/UserManagementService';
import { LocationService } from '../../service/LocationService';

/**
 * Controller for create user communication summary page
 */
const userCommunicationManagementService = new UserCommunicationManagementService();
const userManagementService = new UserManagementService();
const locationService = new LocationService();

export default class CreateUserCommunicationSummaryController {
    public async get(req: PipRequest, res: Response): Promise<void> {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        const i18n = req.i18n.getDataByLanguage(req.lng)['create-user-communication-summary'];

        const venueMap = {};
        if (formData.typeOfCommunication === 'VENUE') {
            const venues = await locationService.fetchAllLocations(req.lng);
            venues.forEach(v => {
                venueMap[v.locationId] = v.name;
            });
        }

        res.render('system-admin/create-user-communication-summary', {
            ...cloneDeep(i18n),
            header: userCommunicationManagementService.getTableHeaders(),
            userCommunicationData: userCommunicationManagementService.fetchUserCommunicationSummary(
                formData,
                req.lng,
                i18n['typeOfCommunicationValues'],
                {
                    roles: i18n['roles'],
                    provenances: i18n['provenances'],
                    venues: venueMap,
                }
            ),
            displayError: false,
        });
    }

    public async post(req: PipRequest, res: Response): Promise<void> {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        const response = await userCommunicationManagementService.createUserCommunication(formData, req.user['userId']);

        if (response) {
            await userManagementService.auditAction(
                req.user,
                'USER_COMMUNICATION_CREATION',
                `User communication created for: ${formData.typeOfCommunication}`
            );
            res.redirect('/create-user-communication-success');
        } else {
            const i18n = req.i18n.getDataByLanguage(req.lng)['create-user-communication-summary'];

            const venueMap = {};
            if (formData.typeOfCommunication === 'VENUE') {
                const venues = await locationService.fetchAllLocations(req.lng);
                venues.forEach(v => {
                    venueMap[v.locationId] = v.name;
                });
            }

            res.render('system-admin/create-user-communication-summary', {
                ...cloneDeep(i18n),
                header: userCommunicationManagementService.getTableHeaders(),
                userCommunicationData: userCommunicationManagementService.fetchUserCommunicationSummary(
                    formData,
                    req.lng,
                    i18n['typeOfCommunicationValues'],
                    {
                        roles: i18n['roles'],
                        provenances: i18n['provenances'],
                        venues: venueMap,
                    }
                ),
                displayError: true,
            });
        }
    }
}
