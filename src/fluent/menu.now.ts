import { ApplicationMenu, Record } from '@servicenow/sdk/core'
import { coordinatorRole } from './security/roles.now'

export const complianceMenu = ApplicationMenu({
    $id: Now.ID['menu-compliance'],
    title: 'Compliance Docs',
    hint: 'Bills of Lading and compliance records',
    roles: [coordinatorRole],
    active: true,
})

Record({
    $id: Now.ID['module-dashboard'],
    table: 'sys_app_module',
    data: {
        title: 'Dashboard',
        application: complianceMenu,
        link_type: 'DIRECT',
        query: 'x_8897_hello_world_compliance.do?view=dashboard',
        roles: ['x_8897_hello_world.coordinator'],
        order: 100,
        active: true,
    },
})

Record({
    $id: Now.ID['module-list'],
    table: 'sys_app_module',
    data: {
        title: 'Bills of Lading',
        application: complianceMenu,
        link_type: 'DIRECT',
        query: 'x_8897_hello_world_compliance.do?view=list',
        roles: ['x_8897_hello_world.coordinator'],
        order: 200,
        active: true,
    },
})

Record({
    $id: Now.ID['module-new'],
    table: 'sys_app_module',
    data: {
        title: 'New Bill of Lading',
        application: complianceMenu,
        link_type: 'DIRECT',
        query: 'x_8897_hello_world_compliance.do?view=new',
        roles: ['x_8897_hello_world.coordinator'],
        order: 300,
        active: true,
    },
})

Record({
    $id: Now.ID['module-classes'],
    table: 'sys_app_module',
    data: {
        title: 'Freight Classes',
        application: complianceMenu,
        link_type: 'LIST',
        name: 'x_8897_hello_world_frt_class',
        roles: ['x_8897_hello_world.admin'],
        order: 400,
        active: true,
    },
})

Record({
    $id: Now.ID['module-audit'],
    table: 'sys_app_module',
    data: {
        title: 'Audit Log',
        application: complianceMenu,
        link_type: 'DIRECT',
        query: 'x_8897_hello_world_compliance.do?view=audit',
        roles: ['x_8897_hello_world.admin'],
        order: 500,
        active: true,
    },
})
