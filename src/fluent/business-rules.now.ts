import { BusinessRule } from '@servicenow/sdk/core'
import {
    guardBolDelete,
    guardBolUpdate,
    initializeBol,
    logBolCreated,
    logBolEdited,
} from '../server/rules/bol'
import { afterLineChange, guardLineDelete, prepareLine } from '../server/rules/lines'
import { guardAttachmentDelete, guardEvent } from '../server/rules/retention'

// These rules, not ACLs, enforce the locks: they apply to system admins too.

BusinessRule({
    $id: Now.ID['br-bol-initialize'],
    name: 'Initialize new BOL',
    table: 'x_8897_hello_world_bol',
    when: 'before',
    action: ['insert'],
    script: initializeBol,
})

BusinessRule({
    $id: Now.ID['br-bol-update-guard'],
    name: 'Guard BOL update',
    table: 'x_8897_hello_world_bol',
    when: 'before',
    action: ['update'],
    script: guardBolUpdate,
})

BusinessRule({
    $id: Now.ID['br-bol-delete-guard'],
    name: 'Guard BOL delete',
    table: 'x_8897_hello_world_bol',
    when: 'before',
    action: ['delete'],
    script: guardBolDelete,
})

BusinessRule({
    $id: Now.ID['br-bol-created'],
    name: 'Audit BOL created',
    table: 'x_8897_hello_world_bol',
    when: 'after',
    action: ['insert'],
    script: logBolCreated,
})

BusinessRule({
    $id: Now.ID['br-bol-edited'],
    name: 'Audit BOL edited',
    table: 'x_8897_hello_world_bol',
    when: 'after',
    action: ['update'],
    script: logBolEdited,
})

BusinessRule({
    $id: Now.ID['br-line-prepare'],
    name: 'Prepare BOL line',
    table: 'x_8897_hello_world_bol_line',
    when: 'before',
    action: ['insert', 'update'],
    script: prepareLine,
})

BusinessRule({
    $id: Now.ID['br-line-delete-guard'],
    name: 'Guard BOL line delete',
    table: 'x_8897_hello_world_bol_line',
    when: 'before',
    action: ['delete'],
    script: guardLineDelete,
})

BusinessRule({
    $id: Now.ID['br-line-after'],
    name: 'Roll up BOL lines',
    table: 'x_8897_hello_world_bol_line',
    when: 'after',
    action: ['insert', 'update', 'delete'],
    script: afterLineChange,
})

BusinessRule({
    $id: Now.ID['br-event-guard'],
    name: 'Audit log is append-only',
    table: 'x_8897_hello_world_bol_event',
    when: 'before',
    action: ['update', 'delete'],
    script: guardEvent,
})

BusinessRule({
    $id: Now.ID['br-attachment-guard'],
    name: 'Keep BOL documents',
    table: 'sys_attachment',
    when: 'before',
    action: ['delete'],
    script: guardAttachmentDelete,
    filterCondition: 'table_name=x_8897_hello_world_bol^EQ',
})
