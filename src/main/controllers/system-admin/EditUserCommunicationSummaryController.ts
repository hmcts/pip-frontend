import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { cloneDeep } from 'lodash';
import { UserCommunicationManagementService } from '../../service/UserCommunicationManagementService';
import { UserManagementService } from '../../service/UserManagementService';
import { LocationService } from '../../service/LocationService';

/**
 * Controller for edit user communication summary page
 */
const userCommunicationManagementService = new UserCommunicationManagementService();
const userManagementService = new UserManagementService();
const locationService = new LocationService();

export default class EditUserCommunicationSummaryController {
    public async get(req: PipRequest, res: Response): Promise<void> {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        const i18n = req.i18n.getDataByLanguage(req.lng)['edit-user-communication-summary'];

        const venueMap = {};
        if (formData.typeOfCommunication === 'VENUE') {
            const venues = await locationService.fetchAllLocations(req.lng);
            venues.forEach(v => {
                venueMap[v.locationId] = v.name;
            });
        }

        res.render('system-admin/edit-user-communication-summary', {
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
        const userCommunicationId = formData.userCommunicationId;

        if (!userCommunicationId) {
            res.render('error', req.i18n.getDataByLanguage(req.lng).error);
            return;
        }

        const response = await userCommunicationManagementService.updateUserCommunication(
            formData,
            userCommunicationId,
            req.user['userId']
        );

        if (response) {
            await userManagementService.auditAction(
                req.user,
                'USER_COMMUNICATION_UPDATE',
                `User communication updated for: ${formData.typeOfCommunication}`
            );
            res.redirect('/edit-user-communication-success');
        } else {
            const i18n = req.i18n.getDataByLanguage(req.lng)['edit-user-communication-summary'];

            const venueMap = {};
            if (formData.typeOfCommunication === 'VENUE') {
                const venues = await locationService.fetchAllLocations(req.lng);
                venues.forEach(v => {
                    venueMap[v.locationId] = v.name;
                });
            }

            res.render('system-admin/edit-user-communication-summary', {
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
