import { PipRequest } from '../../models/request/PipRequest';
import { Response } from 'express';
import { cloneDeep } from 'lodash';

export default class SystemAdminDashboardController {
    public async get(req: PipRequest, res: Response): Promise<void> {
        res.render('system-admin/system-admin-dashboard', {
            ...cloneDeep(req.i18n.getDataByLanguage(req.lng)['system-admin-dashboard']),
            user: req.user,
            activeSystemAdminDashboard: true,
        });
    }
}
