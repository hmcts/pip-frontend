import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { UserCommunicationManagementService } from '../../service/UserCommunicationManagementService';

const userCommunicationManagementService = new UserCommunicationManagementService();

export default class UserCommunicationSummaryController {
    constructor(
        private readonly viewPath: string,
        private readonly i18nKey: string,
        private readonly isEdit: boolean
    ) {}

    public async get(req: PipRequest, res: Response): Promise<void> {
        const i18n = req.i18n.getDataByLanguage(req.lng)[this.i18nKey];
        res.render(this.viewPath, await userCommunicationManagementService.getSummaryViewData(req, i18n));
    }

    public async post(req: PipRequest, res: Response): Promise<void> {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        let response;
        if (this.isEdit) {
            const userCommunicationId = formData.userCommunicationId;
            if (!userCommunicationId) {
                res.render('error', req.i18n.getDataByLanguage(req.lng).error);
                return;
            }
            response = await userCommunicationManagementService.updateUserCommunication(
                formData,
                userCommunicationId,
                req.user['userId']
            );
        } else {
            response = await userCommunicationManagementService.createUserCommunication(formData, req.user['userId']);
        }

        if (response) {
            res.redirect(this.isEdit ? '/edit-user-communication-success' : '/create-user-communication-success');
        } else {
            const i18n = req.i18n.getDataByLanguage(req.lng)[this.i18nKey];
            res.render(this.viewPath, await userCommunicationManagementService.getSummaryViewData(req, i18n, true));
        }
    }
}
