import { Acl } from '@servicenow/sdk/core'
import { adminRole, coordinatorRole } from './roles.now'

// Business rules, not these ACLs, enforce retention: system admins override ACLs.

Acl({
    $id: Now.ID['acl-bol-read'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    operation: 'read',
    roles: [coordinatorRole],
})

Acl({
    $id: Now.ID['acl-bol-create'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    operation: 'create',
    roles: [coordinatorRole],
})

Acl({
    $id: Now.ID['acl-bol-write'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    operation: 'write',
    roles: [coordinatorRole],
})

Acl({
    $id: Now.ID['acl-bol-delete'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    operation: 'delete',
    roles: [coordinatorRole],
    condition: 'status=draft',
})

Acl({
    $id: Now.ID['acl-bol_line-read'],
    type: 'record',
    table: 'x_8897_hello_world_bol_line',
    operation: 'read',
    roles: [coordinatorRole],
})

Acl({
    $id: Now.ID['acl-bol_line-create'],
    type: 'record',
    table: 'x_8897_hello_world_bol_line',
    operation: 'create',
    roles: [coordinatorRole],
})

Acl({
    $id: Now.ID['acl-bol_line-write'],
    type: 'record',
    table: 'x_8897_hello_world_bol_line',
    operation: 'write',
    roles: [coordinatorRole],
})

Acl({
    $id: Now.ID['acl-bol_line-delete'],
    type: 'record',
    table: 'x_8897_hello_world_bol_line',
    operation: 'delete',
    roles: [coordinatorRole],
})

Acl({
    $id: Now.ID['acl-finding-read'],
    type: 'record',
    table: 'x_8897_hello_world_finding',
    operation: 'read',
    roles: [coordinatorRole],
})

Acl({
    $id: Now.ID['acl-bol_event-read'],
    type: 'record',
    table: 'x_8897_hello_world_bol_event',
    operation: 'read',
    roles: [adminRole],
})

Acl({
    $id: Now.ID['acl-frt_class-read'],
    type: 'record',
    table: 'x_8897_hello_world_frt_class',
    operation: 'read',
    roles: [coordinatorRole],
})

Acl({
    $id: Now.ID['acl-frt_class-create'],
    type: 'record',
    table: 'x_8897_hello_world_frt_class',
    operation: 'create',
    roles: [adminRole],
})

Acl({
    $id: Now.ID['acl-frt_class-write'],
    type: 'record',
    table: 'x_8897_hello_world_frt_class',
    operation: 'write',
    roles: [adminRole],
})

Acl({
    $id: Now.ID['acl-frt_class-delete'],
    type: 'record',
    table: 'x_8897_hello_world_frt_class',
    operation: 'delete',
    roles: [adminRole],
})

// System-managed BOL fields: only server code (which bypasses ACLs) may set them.

Acl({
    $id: Now.ID['acl-bol-system-number'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    field: 'number',
    operation: 'write',
    adminOverrides: false,
    script: 'answer = false;',
})

Acl({
    $id: Now.ID['acl-bol-system-status'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    field: 'status',
    operation: 'write',
    adminOverrides: false,
    script: 'answer = false;',
})

Acl({
    $id: Now.ID['acl-bol-system-finalized_by'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    field: 'finalized_by',
    operation: 'write',
    adminOverrides: false,
    script: 'answer = false;',
})

Acl({
    $id: Now.ID['acl-bol-system-finalized_at'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    field: 'finalized_at',
    operation: 'write',
    adminOverrides: false,
    script: 'answer = false;',
})

Acl({
    $id: Now.ID['acl-bol-system-voided_by'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    field: 'voided_by',
    operation: 'write',
    adminOverrides: false,
    script: 'answer = false;',
})

Acl({
    $id: Now.ID['acl-bol-system-voided_at'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    field: 'voided_at',
    operation: 'write',
    adminOverrides: false,
    script: 'answer = false;',
})

Acl({
    $id: Now.ID['acl-bol-system-void_reason'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    field: 'void_reason',
    operation: 'write',
    adminOverrides: false,
    script: 'answer = false;',
})

Acl({
    $id: Now.ID['acl-bol-system-validation_status'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    field: 'validation_status',
    operation: 'write',
    adminOverrides: false,
    script: 'answer = false;',
})

Acl({
    $id: Now.ID['acl-bol-system-carrier_authority_status'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    field: 'carrier_authority_status',
    operation: 'write',
    adminOverrides: false,
    script: 'answer = false;',
})

Acl({
    $id: Now.ID['acl-bol-system-validation_checked_at'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    field: 'validation_checked_at',
    operation: 'write',
    adminOverrides: false,
    script: 'answer = false;',
})

Acl({
    $id: Now.ID['acl-bol-system-carrier_checked_at'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    field: 'carrier_checked_at',
    operation: 'write',
    adminOverrides: false,
    script: 'answer = false;',
})

Acl({
    $id: Now.ID['acl-bol-system-total_handling_units'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    field: 'total_handling_units',
    operation: 'write',
    adminOverrides: false,
    script: 'answer = false;',
})

Acl({
    $id: Now.ID['acl-bol-system-total_packages'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    field: 'total_packages',
    operation: 'write',
    adminOverrides: false,
    script: 'answer = false;',
})

Acl({
    $id: Now.ID['acl-bol-system-total_weight'],
    type: 'record',
    table: 'x_8897_hello_world_bol',
    field: 'total_weight',
    operation: 'write',
    adminOverrides: false,
    script: 'answer = false;',
})
