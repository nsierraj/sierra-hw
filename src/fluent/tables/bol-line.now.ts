import { ChoiceColumn, DecimalColumn, IntegerColumn, ReferenceColumn, StringColumn, Table } from '@servicenow/sdk/core'

export const x_8897_hello_world_bol_line = Table({
    name: 'x_8897_hello_world_bol_line',
    label: 'BOL Line Item',
    display: 'description',
    allowWebServiceAccess: true,
    schema: {
        bol: ReferenceColumn({
            label: 'Bill of Lading',
            referenceTable: 'x_8897_hello_world_bol',
            cascadeRule: 'cascade',
        }),
        line_no: IntegerColumn({ label: 'Line', readOnly: true }),
        description: StringColumn({ label: 'Description', maxLength: 250 }),
        handling_unit_qty: IntegerColumn({ label: 'Handling units' }),
        handling_unit_type: ChoiceColumn({
            label: 'Handling unit type',
            dropdown: 'dropdown_with_none',
            default: 'pallet',
            choices: { pallet: 'Pallet', skid: 'Skid', crate: 'Crate', drum: 'Drum', other: 'Other' },
        }),
        package_qty: IntegerColumn({ label: 'Packages' }),
        package_type: ChoiceColumn({
            label: 'Package type',
            dropdown: 'dropdown_with_none',
            default: 'carton',
            choices: { carton: 'Carton', bag: 'Bag', roll: 'Roll', bundle: 'Bundle', piece: 'Piece' },
        }),
        weight: DecimalColumn({ label: 'Weight (lb, line total)' }),
        length: DecimalColumn({ label: 'Length (in, per handling unit)' }),
        width: DecimalColumn({ label: 'Width (in, per handling unit)' }),
        height: DecimalColumn({ label: 'Height (in, per handling unit)' }),
        nmfc_item: StringColumn({ label: 'NMFC item', maxLength: 20 }),
        freight_class: ReferenceColumn({
            label: 'Freight class',
            referenceTable: 'x_8897_hello_world_frt_class',
            useReferenceQualifier: 'simple',
            referenceQual: 'active=true',
        }),
        density: DecimalColumn({ label: 'Density (lb/ft³)', readOnly: true }),
        suggested_class: StringColumn({ label: 'Suggested class', maxLength: 10, readOnly: true }),
    },
})
