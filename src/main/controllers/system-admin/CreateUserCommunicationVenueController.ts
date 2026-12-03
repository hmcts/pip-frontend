import UserCommunicationSelectionController from './UserCommunicationSelectionController';

export default class CreateUserCommunicationVenueController extends UserCommunicationSelectionController {
    constructor() {
        super(
            'system-admin/create-user-communication-venue',
            'create-user-communication-venue',
            'venues',
            '/create-user-communication-summary',
            true
        );
    }
}
