import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { cloneDeep } from 'lodash';
import { UserCommunicationManagementService } from '../../service/UserCommunicationManagementService';
import { LocationService } from '../../service/LocationService';

/**
 * Controller for handling user communication management page
 */
const userCommunicationManagementService = new UserCommunicationManagementService();
const locationService = new LocationService();

export default class UserCommunicationManagementController {
    public async get(req: PipRequest, res: Response): Promise<void> {
        res.clearCookie('formCookie');
        const i18n = req.i18n.getDataByLanguage(req.lng)['user-communication-management'];
        const venues = await locationService.fetchAllLocations(req.lng);
        const venueMap = {};
        venues.forEach(v => {
            venueMap[v.locationId] = v.name;
        });

        const userCommunicationData = await userCommunicationManagementService.fetchAllUserCommunication(
            req.lng,
            i18n['typeOfCommunicationValues'],
            {
                roles: i18n['roles'],
                provenances: i18n['provenances'],
                venues: venueMap,
            }
        );

        res.render('system-admin/user-communication-management', {
            ...cloneDeep(i18n),
            header: userCommunicationManagementService.getTableHeaders(),
            userCommunicationData: userCommunicationData,
        });
    }
}
