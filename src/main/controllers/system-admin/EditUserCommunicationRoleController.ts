import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { UserCommunicationManagementService } from '../../service/UserCommunicationManagementService';

const userCommunicationManagementService = new UserCommunicationManagementService();

export default class EditUserCommunicationRoleController {
    public get(req: PipRequest, res: Response): void {
        const i18n = req.i18n.getDataByLanguage(req.lng)['edit-user-communication-role'];
        res.render(
            'system-admin/edit-user-communication-role',
            userCommunicationManagementService.getSelectionViewData(req, i18n, 'userRoles')
        );
    }

    public post(req: PipRequest, res: Response): void {
        const i18n = req.i18n.getDataByLanguage(req.lng)['edit-user-communication-role'];
        const userRoles = userCommunicationManagementService.getSelectedValues(req.body, 'userRoles');

        if (userRoles.length === 0) {
            res.render('system-admin/edit-user-communication-role', {
                ...userCommunicationManagementService.getSelectionViewData(req, i18n, 'userRoles'),
                displayError: true,
            });
        } else {
            const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
            formData.userRoles = userRoles;
            res.cookie('formCookie', JSON.stringify(formData), { secure: true, httpOnly: true });
            res.redirect('/edit-user-communication-summary');
        }
    }
}
