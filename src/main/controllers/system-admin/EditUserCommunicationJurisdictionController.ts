import UserCommunicationSelectionController from './UserCommunicationSelectionController';

export default class EditUserCommunicationJurisdictionController extends UserCommunicationSelectionController {
    constructor() {
        super(
            'system-admin/edit-user-communication-jurisdiction',
            'edit-user-communication-jurisdiction',
            'subJurisdictions',
            '/edit-user-communication-summary',
            false,
            true
        );
    }
}
