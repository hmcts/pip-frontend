import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { UserCommunicationManagementService } from '../../service/UserCommunicationManagementService';

const userCommunicationManagementService = new UserCommunicationManagementService();

export default class CreateUserCommunicationJurisdictionController {
    public get(req: PipRequest, res: Response): void {
        const i18n = req.i18n.getDataByLanguage(req.lng)['create-user-communication-jurisdiction'];
        res.render(
            'system-admin/create-user-communication-jurisdiction',
            userCommunicationManagementService.getJurisdictionViewData(req, i18n)
        );
    }

    public post(req: PipRequest, res: Response): void {
        const i18n = req.i18n.getDataByLanguage(req.lng)['create-user-communication-jurisdiction'];
        const subJurisdictions = userCommunicationManagementService.getJurisdictionSelections(req);

        if (subJurisdictions.length === 0) {
            res.render('system-admin/create-user-communication-jurisdiction', {
                ...userCommunicationManagementService.getJurisdictionViewData(req, i18n),
                displayError: true,
            });
        } else {
            userCommunicationManagementService.updateFormDataCookie(req, res, 'subJurisdictions', subJurisdictions);
            res.redirect('/create-user-communication-summary');
        }
    }
}
