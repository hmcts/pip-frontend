import UserCommunicationSelectionController from './UserCommunicationSelectionController';

export default class EditUserCommunicationVenueController extends UserCommunicationSelectionController {
    constructor() {
        super(
            'system-admin/edit-user-communication-venue',
            'edit-user-communication-venue',
            'venues',
            '/edit-user-communication-summary',
            true
        );
    }
}
