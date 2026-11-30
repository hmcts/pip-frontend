import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { cloneDeep } from 'lodash';

import jurisdictionLookup from '../../resources/jurisdictionTypeLookup.json';
import welshJurisdictionLookup from '../../resources/welshJurisdictionLookup.json';

export default class EditUserCommunicationJurisdictionController {
    public async get(req: PipRequest, res: Response): Promise<void> {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        const subJurisdictions = formData.subJurisdictions || [];

        res.render('system-admin/edit-user-communication-jurisdiction', {
            ...cloneDeep(req.i18n.getDataByLanguage(req.lng)['edit-user-communication-jurisdiction']),
            jurisdictionLookup: this.sortJurisdictionLookup(req.lng),
            welshJurisdictionLookup,
            subJurisdictions,
        });
    }

    public post(req: PipRequest, res: Response): void {
        const formData = req.cookies?.formCookie ? JSON.parse(req.cookies['formCookie']) : {};
        const body = req.body;

        const selectedJurisdictions = body.Jurisdiction
            ? Array.isArray(body.Jurisdiction)
                ? body.Jurisdiction
                : [body.Jurisdiction]
            : [];
        const subJurisdictions = [];

        // Add main jurisdictions to the list
        selectedJurisdictions.forEach(j => subJurisdictions.push(j));

        // Add sub-jurisdictions for each selected main jurisdiction
        selectedJurisdictions.forEach(j => {
            const subs = body[j];
            if (subs) {
                if (Array.isArray(subs)) {
                    subs.forEach(s => subJurisdictions.push(s));
                } else {
                    subJurisdictions.push(subs);
                }
            }
        });

        if (subJurisdictions.length === 0) {
            res.render('system-admin/edit-user-communication-jurisdiction', {
                ...cloneDeep(req.i18n.getDataByLanguage(req.lng)['edit-user-communication-jurisdiction']),
                jurisdictionLookup: this.sortJurisdictionLookup(req.lng),
                welshJurisdictionLookup,
                subJurisdictions: [],
                displayError: true,
            });
        } else {
            formData.subJurisdictions = subJurisdictions.sort((a, b) => {
                const labelA = req.lng === 'cy' && welshJurisdictionLookup[a] ? welshJurisdictionLookup[a] : a;
                const labelB = req.lng === 'cy' && welshJurisdictionLookup[b] ? welshJurisdictionLookup[b] : b;
                return labelA.localeCompare(labelB, req.lng);
            });
            res.cookie('formCookie', JSON.stringify(formData), { secure: true, httpOnly: true });
            res.redirect('/edit-user-communication-summary');
        }
    }

    private sortJurisdictionLookup(language: string): object {
        const sortedLookup = {};
        const keys = Object.keys(jurisdictionLookup).sort((a, b) => {
            const labelA = language === 'cy' && welshJurisdictionLookup[a] ? welshJurisdictionLookup[a] : a;
            const labelB = language === 'cy' && welshJurisdictionLookup[b] ? welshJurisdictionLookup[b] : b;
            return labelA.localeCompare(labelB, language);
        });

        keys.forEach(key => {
            sortedLookup[key] = cloneDeep(jurisdictionLookup[key]).sort((a, b) => {
                const labelA = language === 'cy' && welshJurisdictionLookup[a] ? welshJurisdictionLookup[a] : a;
                const labelB = language === 'cy' && welshJurisdictionLookup[b] ? welshJurisdictionLookup[b] : b;
                return labelA.localeCompare(labelB, language);
            });
        });
        return sortedLookup;
    }
}
