import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { cloneDeep } from 'lodash';

export default class EditUserCommunicationProvenanceController {
    public async get(req: PipRequest, res: Response): Promise<void> {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        const userProvenances = formData.userProvenances || [];

        res.render('system-admin/edit-user-communication-provenance', {
            ...cloneDeep(req.i18n.getDataByLanguage(req.lng)['edit-user-communication-provenance']),
            userProvenances,
        });
    }

    public post(req: PipRequest, res: Response): void {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        const body = req.body;

        const userProvenances = body.userProvenances
            ? Array.isArray(body.userProvenances)
                ? body.userProvenances
                : [body.userProvenances]
            : [];

        if (userProvenances.length === 0) {
            res.render('system-admin/edit-user-communication-provenance', {
                ...cloneDeep(req.i18n.getDataByLanguage(req.lng)['edit-user-communication-provenance']),
                userProvenances: [],
                displayError: true,
            });
        } else {
            formData.userProvenances = userProvenances;
            res.cookie('formCookie', JSON.stringify(formData), { secure: true, httpOnly: true });
            res.redirect('/edit-user-communication-summary');
        }
    }
}
