import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { cloneDeep } from 'lodash';
import { LocationService } from '../../service/LocationService';

const locationService = new LocationService();

export default class EditUserCommunicationVenueController {
    public async get(req: PipRequest, res: Response): Promise<void> {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        const venues = formData.venues || [];
        const alphabetisedList = await locationService.generateAlphabetisedAllCourtList(req.lng);

        res.render('system-admin/edit-user-communication-venue', {
            ...cloneDeep(req.i18n.getDataByLanguage(req.lng)['edit-user-communication-venue']),
            venues,
            alphabetisedList,
        });
    }

    public async post(req: PipRequest, res: Response): Promise<void> {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        const body = req.body;

        let venues = [];
        if (body.venues) {
            venues = Array.isArray(body.venues) ? body.venues : [body.venues];
        }

        if (venues.length === 0) {
            const alphabetisedList = await locationService.generateAlphabetisedAllCourtList(req.lng);
            res.render('system-admin/edit-user-communication-venue', {
                ...cloneDeep(req.i18n.getDataByLanguage(req.lng)['edit-user-communication-venue']),
                venues: [],
                alphabetisedList,
                displayError: true,
            });
        } else {
            formData.venues = venues;
            res.cookie('formCookie', JSON.stringify(formData), { secure: true, httpOnly: true });
            res.redirect('/edit-user-communication-summary');
        }
    }
}
