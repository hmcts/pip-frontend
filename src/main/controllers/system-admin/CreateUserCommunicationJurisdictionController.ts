import UserCommunicationSelectionController from './UserCommunicationSelectionController';

export default class CreateUserCommunicationJurisdictionController extends UserCommunicationSelectionController {
    constructor() {
        super(
            'system-admin/create-user-communication-jurisdiction',
            'create-user-communication-jurisdiction',
            'subJurisdictions',
            '/create-user-communication-summary',
            false,
            true
        );
    }
}
