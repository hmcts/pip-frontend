import UserCommunicationSelectionController from './UserCommunicationSelectionController';

export default class EditUserCommunicationRoleController extends UserCommunicationSelectionController {
    constructor() {
        super(
            'system-admin/edit-user-communication-role',
            'edit-user-communication-role',
            'userRoles',
            '/edit-user-communication-summary'
        );
    }
}
