import { default_view, Form } from '@servicenow/sdk/core'

Form({
    table: 'x_8897_hello_world_bol',
    view: default_view,
    sections: [
        {
            caption: 'Shipment',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { field: 'number', type: 'table_field' },
                        { field: 'bol_type', type: 'table_field' },
                        { field: 'freight_terms', type: 'table_field' },
                        { field: 'pro_number', type: 'table_field' },
                    ],
                    rightElements: [
                        { field: 'status', type: 'table_field' },
                        { field: 'ship_date', type: 'table_field' },
                        { field: 'delivery_date', type: 'table_field' },
                        { field: 'declared_value', type: 'table_field' },
                    ],
                },
                { layout: 'one-column', elements: [{ field: 'special_instructions', type: 'table_field' }] },
            ],
        },
        {
            caption: 'Shipper',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { field: 'shipper_name', type: 'table_field' },
                        { field: 'shipper_street', type: 'table_field' },
                        { field: 'shipper_street2', type: 'table_field' },
                        { field: 'shipper_city', type: 'table_field' },
                    ],
                    rightElements: [
                        { field: 'shipper_state', type: 'table_field' },
                        { field: 'shipper_zip', type: 'table_field' },
                        { field: 'shipper_contact', type: 'table_field' },
                        { field: 'shipper_phone', type: 'table_field' },
                    ],
                },
            ],
        },
        {
            caption: 'Consignee',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { field: 'consignee_name', type: 'table_field' },
                        { field: 'consignee_street', type: 'table_field' },
                        { field: 'consignee_street2', type: 'table_field' },
                        { field: 'consignee_city', type: 'table_field' },
                    ],
                    rightElements: [
                        { field: 'consignee_state', type: 'table_field' },
                        { field: 'consignee_zip', type: 'table_field' },
                        { field: 'consignee_contact', type: 'table_field' },
                        { field: 'consignee_phone', type: 'table_field' },
                    ],
                },
            ],
        },
        {
            caption: 'Carrier',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { field: 'carrier_name', type: 'table_field' },
                        { field: 'carrier_usdot', type: 'table_field' },
                    ],
                    rightElements: [
                        { field: 'carrier_mc', type: 'table_field' },
                        { field: 'carrier_scac', type: 'table_field' },
                    ],
                },
            ],
        },
        {
            caption: 'Third-party bill to',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { field: 'bill_to_name', type: 'table_field' },
                        { field: 'bill_to_street', type: 'table_field' },
                        { field: 'bill_to_street2', type: 'table_field' },
                        { field: 'bill_to_city', type: 'table_field' },
                    ],
                    rightElements: [
                        { field: 'bill_to_state', type: 'table_field' },
                        { field: 'bill_to_zip', type: 'table_field' },
                        { field: 'bill_to_contact', type: 'table_field' },
                        { field: 'bill_to_phone', type: 'table_field' },
                    ],
                },
            ],
        },
    ],
})

Form({
    table: 'x_8897_hello_world_bol_line',
    view: default_view,
    sections: [
        {
            caption: 'Line item',
            content: [
                {
                    layout: 'one-column',
                    elements: [
                        { field: 'bol', type: 'table_field' },
                        { field: 'description', type: 'table_field' },
                    ],
                },
                {
                    layout: 'two-column',
                    leftElements: [
                        { field: 'handling_unit_qty', type: 'table_field' },
                        { field: 'handling_unit_type', type: 'table_field' },
                        { field: 'package_qty', type: 'table_field' },
                        { field: 'package_type', type: 'table_field' },
                        { field: 'nmfc_item', type: 'table_field' },
                        { field: 'freight_class', type: 'table_field' },
                    ],
                    rightElements: [
                        { field: 'weight', type: 'table_field' },
                        { field: 'length', type: 'table_field' },
                        { field: 'width', type: 'table_field' },
                        { field: 'height', type: 'table_field' },
                        { field: 'density', type: 'table_field' },
                        { field: 'suggested_class', type: 'table_field' },
                    ],
                },
            ],
        },
    ],
})

Form({
    table: 'x_8897_hello_world_frt_class',
    view: default_view,
    sections: [
        {
            caption: 'Freight class',
            content: [
                {
                    layout: 'one-column',
                    elements: [
                        { field: 'class_value', type: 'table_field' },
                        { field: 'min_density', type: 'table_field' },
                        { field: 'max_density', type: 'table_field' },
                        { field: 'active', type: 'table_field' },
                    ],
                },
            ],
        },
    ],
})

Form({
    table: 'x_8897_hello_world_finding',
    view: default_view,
    sections: [
        {
            caption: 'Finding',
            content: [
                {
                    layout: 'one-column',
                    elements: [
                        { field: 'bol', type: 'table_field' },
                        { field: 'severity', type: 'table_field' },
                        { field: 'rule_code', type: 'table_field' },
                        { field: 'field', type: 'table_field' },
                        { field: 'message', type: 'table_field' },
                        { field: 'checked_at', type: 'table_field' },
                    ],
                },
            ],
        },
    ],
})

Form({
    table: 'x_8897_hello_world_bol_event',
    view: default_view,
    sections: [
        {
            caption: 'Event',
            content: [
                {
                    layout: 'one-column',
                    elements: [
                        { field: 'bol', type: 'table_field' },
                        { field: 'bol_number', type: 'table_field' },
                        { field: 'event_type', type: 'table_field' },
                        { field: 'user', type: 'table_field' },
                        { field: 'details', type: 'table_field' },
                    ],
                },
            ],
        },
    ],
})
