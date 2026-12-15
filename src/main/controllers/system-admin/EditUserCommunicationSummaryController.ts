import UserCommunicationSummaryController from './UserCommunicationSummaryController';

export default class EditUserCommunicationSummaryController extends UserCommunicationSummaryController {
    constructor() {
        super('system-admin/edit-user-communication-summary', 'edit-user-communication-summary', true);
    }
}
