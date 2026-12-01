import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { cloneDeep } from 'lodash';

export default class EditUserCommunicationRoleController {
    public get(req: PipRequest, res: Response): void {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        const userRoles = formData.userRoles || [];

        res.render('system-admin/edit-user-communication-role', {
            ...cloneDeep(req.i18n.getDataByLanguage(req.lng)['edit-user-communication-role']),
            userRoles,
        });
    }

    public post(req: PipRequest, res: Response): void {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        const body = req.body;

        let userRoles = [];
        if (body.userRoles) {
            userRoles = Array.isArray(body.userRoles) ? body.userRoles : [body.userRoles];
        }

        if (userRoles.length === 0) {
            res.render('system-admin/edit-user-communication-role', {
                ...cloneDeep(req.i18n.getDataByLanguage(req.lng)['edit-user-communication-role']),
                userRoles: [],
                displayError: true,
            });
        } else {
            formData.userRoles = userRoles;
            res.cookie('formCookie', JSON.stringify(formData), { secure: true, httpOnly: true });
            res.redirect('/edit-user-communication-summary');
        }
    }
}
