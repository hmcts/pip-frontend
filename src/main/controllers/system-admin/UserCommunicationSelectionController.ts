import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { UserCommunicationManagementService } from '../../service/UserCommunicationManagementService';

const userCommunicationManagementService = new UserCommunicationManagementService();

export default class UserCommunicationSelectionController {
    constructor(
        private readonly viewPath: string,
        private readonly i18nKey: string,
        private readonly propertyName: string,
        private readonly redirectUrl: string,
        private readonly isVenue = false,
        private readonly isJurisdiction = false
    ) {}

    public async get(req: PipRequest, res: Response): Promise<void> {
        const i18n = req.i18n.getDataByLanguage(req.lng)[this.i18nKey];
        const viewData = await this.getViewData(req, i18n);
        res.render(this.viewPath, viewData);
    }

    public async post(req: PipRequest, res: Response): Promise<void> {
        const i18n = req.i18n.getDataByLanguage(req.lng)[this.i18nKey];
        const values = this.isJurisdiction
            ? userCommunicationManagementService.getJurisdictionSelections(req)
            : userCommunicationManagementService.getSelectedValues(req.body, this.propertyName);

        if (values.length === 0) {
            const viewData = await this.getViewData(req, i18n);
            res.render(this.viewPath, {
                ...viewData,
                displayError: true,
            });
        } else {
            userCommunicationManagementService.updateFormDataCookie(req, res, this.propertyName, values);
            res.redirect(this.redirectUrl);
        }
    }

    private async getViewData(req: PipRequest, i18n: any): Promise<any> {
        if (this.isJurisdiction) {
            return userCommunicationManagementService.getJurisdictionViewData(req, i18n);
        }
        if (this.isVenue) {
            return await userCommunicationManagementService.getVenueViewData(req, i18n);
        }
        return userCommunicationManagementService.getSelectionViewData(req, i18n, this.propertyName);
    }
}
