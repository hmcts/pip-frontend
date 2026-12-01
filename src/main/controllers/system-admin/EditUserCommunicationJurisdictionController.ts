import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { UserCommunicationManagementService } from '../../service/UserCommunicationManagementService';
import welshJurisdictionLookup from '../../resources/welshJurisdictionLookup.json';

const userCommunicationManagementService = new UserCommunicationManagementService();

export default class EditUserCommunicationJurisdictionController {
    public get(req: PipRequest, res: Response): void {
        const i18n = req.i18n.getDataByLanguage(req.lng)['edit-user-communication-jurisdiction'];
        res.render(
            'system-admin/edit-user-communication-jurisdiction',
            userCommunicationManagementService.getSelectionViewData(req, i18n, 'subJurisdictions', {
                jurisdictionLookup: userCommunicationManagementService.getSortedJurisdictionLookup(req.lng),
                welshJurisdictionLookup,
            })
        );
    }

    public post(req: PipRequest, res: Response): void {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        const i18n = req.i18n.getDataByLanguage(req.lng)['edit-user-communication-jurisdiction'];
        const subJurisdictions = userCommunicationManagementService.generateSubJurisdictions(req.body);

        if (subJurisdictions.length === 0) {
            res.render('system-admin/edit-user-communication-jurisdiction', {
                ...userCommunicationManagementService.getSelectionViewData(req, i18n, 'subJurisdictions', {
                    jurisdictionLookup: userCommunicationManagementService.getSortedJurisdictionLookup(req.lng),
                    welshJurisdictionLookup,
                }),
                displayError: true,
            });
        } else {
            formData.subJurisdictions = userCommunicationManagementService.sortSubJurisdictions(
                subJurisdictions,
                req.lng
            );
            res.cookie('formCookie', JSON.stringify(formData), { secure: true, httpOnly: true });
            res.redirect('/edit-user-communication-summary');
        }
    }
}
