import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { UserCommunicationManagementService } from '../../service/UserCommunicationManagementService';

/**
 * Controller for Delete user communication page
 */
const userCommunicationManagementService = new UserCommunicationManagementService();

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
                res.render(
                    'system-admin/delete-user-communication',
                    await userCommunicationManagementService.buildDeleteViewData(formData, req.lng, i18n)
                );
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
                    res.redirect('/delete-user-communication-success');
                } else {
                    res.render(
                        'system-admin/delete-user-communication',
                        await userCommunicationManagementService.buildDeleteViewData(
                            userCommunication,
                            req.lng,
                            i18n,
                            true
                        )
                    );
                }
                break;
            }
            case 'no': {
                res.redirect('/user-communication-management');
                break;
            }
            default: {
                res.render(
                    'system-admin/delete-user-communication',
                    await userCommunicationManagementService.buildDeleteViewData(userCommunication, req.lng, i18n, true)
                );
            }
        }
    }
}
