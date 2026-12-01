import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { UserCommunicationManagementService } from '../../service/UserCommunicationManagementService';
import { LocationService } from '../../service/LocationService';

const userCommunicationManagementService = new UserCommunicationManagementService();
const locationService = new LocationService();

export default class EditUserCommunicationVenueController {
    public async get(req: PipRequest, res: Response): Promise<void> {
        const i18n = req.i18n.getDataByLanguage(req.lng)['edit-user-communication-venue'];
        const alphabetisedList = await locationService.generateAlphabetisedAllCourtList(req.lng);

        res.render(
            'system-admin/edit-user-communication-venue',
            userCommunicationManagementService.getSelectionViewData(req, i18n, 'venues', {
                alphabetisedList,
            })
        );
    }

    public async post(req: PipRequest, res: Response): Promise<void> {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        const i18n = req.i18n.getDataByLanguage(req.lng)['edit-user-communication-venue'];
        const venues = userCommunicationManagementService.getSelectedValues(req.body, 'venues');

        if (venues.length === 0) {
            const alphabetisedList = await locationService.generateAlphabetisedAllCourtList(req.lng);
            res.render('system-admin/edit-user-communication-venue', {
                ...userCommunicationManagementService.getSelectionViewData(req, i18n, 'venues', { alphabetisedList }),
                displayError: true,
            });
        } else {
            formData.venues = venues;
            res.cookie('formCookie', JSON.stringify(formData), { secure: true, httpOnly: true });
            res.redirect('/edit-user-communication-summary');
        }
    }
}
