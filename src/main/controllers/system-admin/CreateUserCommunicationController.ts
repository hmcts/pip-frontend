import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { cloneDeep } from 'lodash';
import { UserCommunicationManagementService } from '../../service/UserCommunicationManagementService';

/**
 * Controller for create user communication page
 */
const userCommunicationManagementService = new UserCommunicationManagementService();
export default class CreateUserCommunicationController {
    public async get(req: PipRequest, res: Response): Promise<void> {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        res.render('system-admin/create-user-communication', {
            ...cloneDeep(req.i18n.getDataByLanguage(req.lng)['create-user-communication']),
            formData,
        });
    }

    public post(req: PipRequest, res: Response): void {
        const formData = req.body;
        const formErrors = userCommunicationManagementService.fetchUserCommunicationFormErrors(formData);

        if (formErrors) {
            res.render('system-admin/create-user-communication', {
                ...cloneDeep(req.i18n.getDataByLanguage(req.lng)['create-user-communication']),
                formData,
                formErrors,
            });
        } else {
            res.cookie('formCookie', JSON.stringify(formData), { secure: true });
            if (formData.typeOfCommunication === 'JURISDICTION') {
                res.redirect('/create-user-communication-jurisdiction');
            } else if (formData.typeOfCommunication === 'USER_ROLE') {
                res.redirect('/create-user-communication-role');
            } else if (formData.typeOfCommunication === 'USER_PROVENANCE') {
                res.redirect('/create-user-communication-provenance');
            } else if (formData.typeOfCommunication === 'VENUE') {
                res.redirect('/create-user-communication-venue');
            } else {
                res.redirect('/create-user-communication-summary');
            }
        }
    }
}
