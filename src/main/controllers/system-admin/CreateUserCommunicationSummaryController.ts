import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { UserCommunicationManagementService } from '../../service/UserCommunicationManagementService';

/**
 * Controller for create user communication summary page
 */
const userCommunicationManagementService = new UserCommunicationManagementService();

export default class CreateUserCommunicationSummaryController {
    public async get(req: PipRequest, res: Response): Promise<void> {
        const i18n = req.i18n.getDataByLanguage(req.lng)['create-user-communication-summary'];
        res.render(
            'system-admin/create-user-communication-summary',
            await userCommunicationManagementService.getSummaryViewData(req, i18n)
        );
    }

    public async post(req: PipRequest, res: Response): Promise<void> {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        const response = await userCommunicationManagementService.createUserCommunication(formData, req.user['userId']);

        if (response) {
            res.redirect('/create-user-communication-success');
        } else {
            const i18n = req.i18n.getDataByLanguage(req.lng)['create-user-communication-summary'];
            res.render(
                'system-admin/create-user-communication-summary',
                await userCommunicationManagementService.getSummaryViewData(req, i18n, true)
            );
        }
    }
}
