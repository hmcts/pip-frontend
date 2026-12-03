import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { UserCommunicationManagementService } from '../../service/UserCommunicationManagementService';

/**
 * Controller for edit user communication summary page
 */
const userCommunicationManagementService = new UserCommunicationManagementService();

export default class EditUserCommunicationSummaryController {
    public async get(req: PipRequest, res: Response): Promise<void> {
        const i18n = req.i18n.getDataByLanguage(req.lng)['edit-user-communication-summary'];
        res.render(
            'system-admin/edit-user-communication-summary',
            await userCommunicationManagementService.getSummaryViewData(req, i18n)
        );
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
            res.redirect('/edit-user-communication-success');
        } else {
            const i18n = req.i18n.getDataByLanguage(req.lng)['edit-user-communication-summary'];
            res.render(
                'system-admin/edit-user-communication-summary',
                await userCommunicationManagementService.getSummaryViewData(req, i18n, true)
            );
        }
    }
}
