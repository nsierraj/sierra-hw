import { ClientScript } from '@servicenow/sdk/core'

// Inline checks while typing (FR-7). They only show a message and never block a save.

ClientScript({
    $id: Now.ID['cs-shipper-zip'],
    name: 'Check shipper ZIP',
    table: 'x_8897_hello_world_bol',
    type: 'onChange',
    field: 'shipper_zip',
    uiType: 'all',
    script: `function onChange(control, oldValue, newValue, isLoading) {
    g_form.hideFieldMsg('shipper_zip', true);
    if (!isLoading && newValue && !/^[0-9]{5}(-[0-9]{4})?$/.test(newValue)) {
        g_form.showFieldMsg('shipper_zip', 'ZIP code must be ##### or #####-####.', 'error');
    }
}`,
})

ClientScript({
    $id: Now.ID['cs-consignee-zip'],
    name: 'Check consignee ZIP',
    table: 'x_8897_hello_world_bol',
    type: 'onChange',
    field: 'consignee_zip',
    uiType: 'all',
    script: `function onChange(control, oldValue, newValue, isLoading) {
    g_form.hideFieldMsg('consignee_zip', true);
    if (!isLoading && newValue && !/^[0-9]{5}(-[0-9]{4})?$/.test(newValue)) {
        g_form.showFieldMsg('consignee_zip', 'ZIP code must be ##### or #####-####.', 'error');
    }
}`,
})

ClientScript({
    $id: Now.ID['cs-bill_to-zip'],
    name: 'Check bill_to ZIP',
    table: 'x_8897_hello_world_bol',
    type: 'onChange',
    field: 'bill_to_zip',
    uiType: 'all',
    script: `function onChange(control, oldValue, newValue, isLoading) {
    g_form.hideFieldMsg('bill_to_zip', true);
    if (!isLoading && newValue && !/^[0-9]{5}(-[0-9]{4})?$/.test(newValue)) {
        g_form.showFieldMsg('bill_to_zip', 'ZIP code must be ##### or #####-####.', 'error');
    }
}`,
})

ClientScript({
    $id: Now.ID['cs-carrier-usdot'],
    name: 'Check carrier USDOT',
    table: 'x_8897_hello_world_bol',
    type: 'onChange',
    field: 'carrier_usdot',
    uiType: 'all',
    script: `function onChange(control, oldValue, newValue, isLoading) {
    g_form.hideFieldMsg('carrier_usdot', true);
    if (!isLoading && newValue && !/^[0-9]{1,8}$/.test(newValue)) {
        g_form.showFieldMsg('carrier_usdot', 'USDOT number must be 1 to 8 digits.', 'error');
    }
}`,
})
