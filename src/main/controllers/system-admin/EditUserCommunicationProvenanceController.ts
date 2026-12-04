import UserCommunicationSelectionController from './UserCommunicationSelectionController';

export default class EditUserCommunicationProvenanceController extends UserCommunicationSelectionController {
    constructor() {
        super(
            'system-admin/edit-user-communication-provenance',
            'edit-user-communication-provenance',
            'userProvenances',
            '/edit-user-communication-summary'
        );
    }
}
