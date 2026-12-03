import UserCommunicationSelectionController from './UserCommunicationSelectionController';

export default class CreateUserCommunicationProvenanceController extends UserCommunicationSelectionController {
    constructor() {
        super(
            'system-admin/create-user-communication-provenance',
            'create-user-communication-provenance',
            'userProvenances',
            '/create-user-communication-summary'
        );
    }
}
