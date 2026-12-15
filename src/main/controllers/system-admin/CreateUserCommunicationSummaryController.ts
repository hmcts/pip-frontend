import UserCommunicationSummaryController from './UserCommunicationSummaryController';

export default class CreateUserCommunicationSummaryController extends UserCommunicationSummaryController {
    constructor() {
        super('system-admin/create-user-communication-summary', 'create-user-communication-summary', false);
    }
}
