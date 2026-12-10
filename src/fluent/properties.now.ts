import { Property } from '@servicenow/sdk/core'

// installMethod 'once': an upgrade must not blank a key or setting changed on the instance.
Property({
    $id: Now.ID['prop-fmcsa-webkey'],
    $meta: { installMethod: 'once' },
    name: 'x_8897_hello_world.fmcsa.webkey',
    type: 'string',
    value: '',
    isPrivate: true,
    description: 'FMCSA QCMobile webKey. Set on each instance; never commit it.',
    roles: { read: ['x_8897_hello_world.admin'], write: ['x_8897_hello_world.admin'] },
})

Property({
    $id: Now.ID['prop-fmcsa-timeout'],
    $meta: { installMethod: 'once' },
    name: 'x_8897_hello_world.fmcsa.timeout_ms',
    type: 'integer',
    value: 5000,
    description: 'Timeout for the FMCSA carrier lookup, in milliseconds.',
    roles: { read: ['x_8897_hello_world.admin'], write: ['x_8897_hello_world.admin'] },
})

Property({
    $id: Now.ID['prop-fmcsa-enabled'],
    $meta: { installMethod: 'once' },
    name: 'x_8897_hello_world.fmcsa.enabled',
    type: 'boolean',
    value: false,
    description: 'Turns the FMCSA carrier check on. When false, carriers show "Not checked" with no warning.',
    roles: { read: ['x_8897_hello_world.admin'], write: ['x_8897_hello_world.admin'] },
})
