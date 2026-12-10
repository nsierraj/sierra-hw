import { Record } from '@servicenow/sdk/core'

// Density bands (min inclusive, max exclusive): the 13-tier scale in effect since 2025-07-19 as
// published by Freightquote (a secondary source; NMFTA's pages could not be read). Verify before
// relying on them. Classes without a band are never suggested. 'once' keeps admin edits on upgrade.

export const classx50 = Record({
    $id: Now.ID['frt-class-50'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '50', min_density: 50, active: true },
})

export const classx55 = Record({
    $id: Now.ID['frt-class-55'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '55', min_density: 35, max_density: 50, active: true },
})

export const classx60 = Record({
    $id: Now.ID['frt-class-60'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '60', min_density: 30, max_density: 35, active: true },
})

export const classx65 = Record({
    $id: Now.ID['frt-class-65'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '65', min_density: 22.5, max_density: 30, active: true },
})

export const classx70 = Record({
    $id: Now.ID['frt-class-70'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '70', min_density: 15, max_density: 22.5, active: true },
})

export const classx77_5 = Record({
    $id: Now.ID['frt-class-77-5'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '77.5', active: true },
})

export const classx85 = Record({
    $id: Now.ID['frt-class-85'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '85', min_density: 12, max_density: 15, active: true },
})

export const classx92_5 = Record({
    $id: Now.ID['frt-class-92-5'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '92.5', min_density: 10, max_density: 12, active: true },
})

export const classx100 = Record({
    $id: Now.ID['frt-class-100'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '100', min_density: 8, max_density: 10, active: true },
})

export const classx110 = Record({
    $id: Now.ID['frt-class-110'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '110', active: true },
})

export const classx125 = Record({
    $id: Now.ID['frt-class-125'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '125', min_density: 6, max_density: 8, active: true },
})

export const classx150 = Record({
    $id: Now.ID['frt-class-150'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '150', active: true },
})

export const classx175 = Record({
    $id: Now.ID['frt-class-175'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '175', min_density: 4, max_density: 6, active: true },
})

export const classx200 = Record({
    $id: Now.ID['frt-class-200'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '200', active: true },
})

export const classx250 = Record({
    $id: Now.ID['frt-class-250'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '250', min_density: 2, max_density: 4, active: true },
})

export const classx300 = Record({
    $id: Now.ID['frt-class-300'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '300', min_density: 1, max_density: 2, active: true },
})

export const classx400 = Record({
    $id: Now.ID['frt-class-400'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '400', min_density: 0, max_density: 1, active: true },
})

export const classx500 = Record({
    $id: Now.ID['frt-class-500'],
    $meta: { installMethod: 'once' },
    table: 'x_8897_hello_world_frt_class',
    data: { class_value: '500', active: true },
})
