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
        let subJurisdictions = userCommunicationManagementService.generateSubJurisdictions(req.body);

        if (subJurisdictions.length > 0) {
            subJurisdictions = userCommunicationManagementService.sortSubJurisdictions(subJurisdictions, req.lng);
        }

        if (subJurisdictions.length === 0) {
            res.render('system-admin/create-user-communication-jurisdiction', {
                ...userCommunicationManagementService.getJurisdictionViewData(req, i18n),
                displayError: true,
            });
        } else {
            const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
            formData.subJurisdictions = subJurisdictions;
            res.cookie('formCookie', JSON.stringify(formData), { secure: true, httpOnly: true });
            res.redirect('/create-user-communication-summary');
        }
    }
}
