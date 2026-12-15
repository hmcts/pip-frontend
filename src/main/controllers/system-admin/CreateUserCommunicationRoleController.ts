import UserCommunicationSelectionController from './UserCommunicationSelectionController';

export default class CreateUserCommunicationRoleController extends UserCommunicationSelectionController {
    constructor() {
        super(
            'system-admin/create-user-communication-role',
            'create-user-communication-role',
            'userRoles',
            '/create-user-communication-summary'
        );
    }
}
