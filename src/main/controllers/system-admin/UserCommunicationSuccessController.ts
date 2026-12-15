import { PipRequest } from 'models/request/PipRequest';
import { Response } from 'express';
import { cloneDeep } from 'lodash';

export default class UserCommunicationSuccessController {
    constructor(
        private readonly viewPath: string,
        private readonly i18nKey: string
    ) {}

    public get(req: PipRequest, res: Response): void {
        res.clearCookie('formCookie');
        res.render(this.viewPath, {
            ...cloneDeep(req.i18n.getDataByLanguage(req.lng)[this.i18nKey]),
        });
    }
}
