import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { UserCommunicationManagementService } from '../../service/UserCommunicationManagementService';

const userCommunicationManagementService = new UserCommunicationManagementService();

export default class EditUserCommunicationVenueController {
    public async get(req: PipRequest, res: Response): Promise<void> {
        const i18n = req.i18n.getDataByLanguage(req.lng)['edit-user-communication-venue'];
        res.render(
            'system-admin/edit-user-communication-venue',
            await userCommunicationManagementService.getVenueViewData(req, i18n)
        );
    }

    public async post(req: PipRequest, res: Response): Promise<void> {
        const i18n = req.i18n.getDataByLanguage(req.lng)['edit-user-communication-venue'];
        const venues = userCommunicationManagementService.getSelectedValues(req.body, 'venues');

        if (venues.length === 0) {
            res.render('system-admin/edit-user-communication-venue', {
                ...(await userCommunicationManagementService.getVenueViewData(req, i18n)),
                displayError: true,
            });
        } else {
            const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
            formData.venues = venues;
            res.cookie('formCookie', JSON.stringify(formData), { secure: true, httpOnly: true });
            res.redirect('/edit-user-communication-summary');
        }
    }
}
