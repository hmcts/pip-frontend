import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { UserCommunicationManagementService } from '../../service/UserCommunicationManagementService';

const userCommunicationManagementService = new UserCommunicationManagementService();

export default class EditUserCommunicationProvenanceController {
    public get(req: PipRequest, res: Response): void {
        const i18n = req.i18n.getDataByLanguage(req.lng)['edit-user-communication-provenance'];
        res.render(
            'system-admin/edit-user-communication-provenance',
            userCommunicationManagementService.getSelectionViewData(req, i18n, 'userProvenances')
        );
    }

    public post(req: PipRequest, res: Response): void {
        const i18n = req.i18n.getDataByLanguage(req.lng)['edit-user-communication-provenance'];
        const userProvenances = userCommunicationManagementService.getSelectedValues(req.body, 'userProvenances');

        if (userProvenances.length === 0) {
            res.render('system-admin/edit-user-communication-provenance', {
                ...userCommunicationManagementService.getSelectionViewData(req, i18n, 'userProvenances'),
                displayError: true,
            });
        } else {
            const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
            formData.userProvenances = userProvenances;
            res.cookie('formCookie', JSON.stringify(formData), { secure: true, httpOnly: true });
            res.redirect('/edit-user-communication-summary');
        }
    }
}
