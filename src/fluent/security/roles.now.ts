import { Role } from '@servicenow/sdk/core'

export const coordinatorRole = Role({
    $id: Now.ID['role-coordinator'],
    name: 'x_8897_hello_world.coordinator',
    description: 'Logistics Coordinator: creates, validates, finalizes and voids Bills of Lading.',
})

export const adminRole = Role({
    $id: Now.ID['role-admin'],
    name: 'x_8897_hello_world.admin',
    description: 'Compliance Admin: coordinator access plus reference data, settings and the audit log.',
    containsRoles: [coordinatorRole],
})
