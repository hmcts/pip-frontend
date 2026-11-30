import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { cloneDeep } from 'lodash';
import { UserCommunicationManagementService } from '../../service/UserCommunicationManagementService';
import { UserManagementService } from '../../service/UserManagementService';
import { LocationService } from '../../service/LocationService';

/**
 * Controller for Delete user communication page
 */
const userCommunicationManagementService = new UserCommunicationManagementService();
const userManagementService = new UserManagementService();
const locationService = new LocationService();

export default class DeleteUserCommunicationController {
    public async get(req: PipRequest, res: Response): Promise<void> {
        const userCommunicationId = req.query.id as string;

        if (userCommunicationId) {
            const formData = await userCommunicationManagementService.getFormDataById(
                userCommunicationId,
                req.user['userId']
            );
            if (Object.keys(formData).length > 0) {
                const i18n = req.i18n.getDataByLanguage(req.lng)['delete-user-communication'];

                const venueMap = {};
                if (formData.typeOfCommunication === 'VENUE') {
                    const venues = await locationService.fetchAllLocations(req.lng);
                    venues.forEach(v => {
                        venueMap[v.locationId] = v.name;
                    });
                }

                res.render('system-admin/delete-user-communication', {
                    ...cloneDeep(i18n),
                    header: userCommunicationManagementService.getTableHeaders().slice(0, 3),
                    userCommunicationData: userCommunicationManagementService
                        .fetchUserCommunicationSummary(formData, req.lng, i18n['typeOfCommunicationValues'], {
                            roles: i18n['roles'],
                            provenances: i18n['provenances'],
                            venues: venueMap,
                        })
                        .map(row => row.slice(0, 3)),
                    userCommunicationId,
                    displayError: false,
                });
                return;
            }
        }
        res.render('error', req.i18n.getDataByLanguage(req.lng).error);
    }

    public async post(req: PipRequest, res: Response): Promise<void> {
        const formData = req.body;
        const userCommunicationId = formData.userCommunicationId;

        if (!userCommunicationId) {
            res.render('error', req.i18n.getDataByLanguage(req.lng).error);
            return;
        }

        const userCommunication = await userCommunicationManagementService.getFormDataById(
            userCommunicationId,
            req.user['userId']
        );

        const i18n = req.i18n.getDataByLanguage(req.lng)['delete-user-communication'];

        switch (formData['delete-choice']) {
            case 'yes': {
                const response = await userCommunicationManagementService.deleteUserCommunication(
                    userCommunicationId,
                    req.user['userId']
                );
                if (response) {
                    await userManagementService.auditAction(
                        req.user,
                        'USER_COMMUNICATION_DELETE',
                        `User communication deleted for: ${userCommunication.typeOfCommunication}`
                    );
                    res.redirect('/delete-user-communication-success');
                } else {
                    const venueMap = {};
                    if (userCommunication.typeOfCommunication === 'VENUE') {
                        const venues = await locationService.fetchAllLocations(req.lng);
                        venues.forEach(v => {
                            venueMap[v.locationId] = v.name;
                        });
                    }

                    res.render('system-admin/delete-user-communication', {
                        ...cloneDeep(i18n),
                        header: userCommunicationManagementService.getTableHeaders().slice(0, 3),
                        userCommunicationData: userCommunicationManagementService
                            .fetchUserCommunicationSummary(
                                userCommunication,
                                req.lng,
                                i18n['typeOfCommunicationValues'],
                                {
                                    roles: i18n['roles'],
                                    provenances: i18n['provenances'],
                                    venues: venueMap,
                                }
                            )
                            .map(row => row.slice(0, 3)),
                        userCommunicationId,
                        displayError: true,
                    });
                }
                break;
            }
            case 'no': {
                res.redirect('/user-communication-management');
                break;
            }
            default: {
                const venueMap = {};
                if (userCommunication.typeOfCommunication === 'VENUE') {
                    const venues = await locationService.fetchAllLocations(req.lng);
                    venues.forEach(v => {
                        venueMap[v.locationId] = v.name;
                    });
                }
                res.render('system-admin/delete-user-communication', {
                    ...cloneDeep(i18n),
                    header: userCommunicationManagementService.getTableHeaders().slice(0, 3),
                    userCommunicationData: userCommunicationManagementService
                        .fetchUserCommunicationSummary(userCommunication, req.lng, i18n['typeOfCommunicationValues'], {
                            roles: i18n['roles'],
                            provenances: i18n['provenances'],
                            venues: venueMap,
                        })
                        .map(row => row.slice(0, 3)),
                    userCommunicationId,
                    displayError: true,
                });
            }
        }
    }
}
