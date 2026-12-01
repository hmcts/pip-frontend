import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { cloneDeep } from 'lodash';

/**
 * Controller for edit user communication success page
 */
export default class EditUserCommunicationSuccessController {
    public get(req: PipRequest, res: Response): void {
        res.clearCookie('formCookie');
        res.render('system-admin/edit-user-communication-success', {
            ...cloneDeep(req.i18n.getDataByLanguage(req.lng)['edit-user-communication-success']),
        });
    }
}
