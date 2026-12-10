import {
    BooleanColumn,
    ChoiceColumn,
    DateTimeColumn,
    DecimalColumn,
    ReferenceColumn,
    StringColumn,
    Table,
} from '@servicenow/sdk/core'

export const x_8897_hello_world_frt_class = Table({
    name: 'x_8897_hello_world_frt_class',
    label: 'Freight Class',
    display: 'class_value',
    allowWebServiceAccess: true,
    schema: {
        class_value: StringColumn({ label: 'Class', maxLength: 10 }),
        min_density: DecimalColumn({ label: 'Minimum density (lb/ft³, inclusive)' }),
        max_density: DecimalColumn({ label: 'Maximum density (lb/ft³, exclusive)' }),
        active: BooleanColumn({ label: 'Active', default: true }),
    },
})

export const x_8897_hello_world_finding = Table({
    name: 'x_8897_hello_world_finding',
    label: 'Validation Finding',
    allowWebServiceAccess: true,
    schema: {
        bol: ReferenceColumn({
            label: 'Bill of Lading',
            referenceTable: 'x_8897_hello_world_bol',
            cascadeRule: 'cascade',
        }),
        rule_code: StringColumn({ label: 'Rule', maxLength: 40 }),
        severity: ChoiceColumn({
            label: 'Severity',
            dropdown: 'dropdown_without_none',
            choices: { error: 'Error', warning: 'Warning', info: 'Info' },
        }),
        field: StringColumn({ label: 'Field', maxLength: 40 }),
        message: StringColumn({ label: 'Message', maxLength: 500 }),
        checked_at: DateTimeColumn({ label: 'Checked at' }),
    },
})

// Append-only. Events keep the BOL number so they stay readable if a draft is deleted.
export const x_8897_hello_world_bol_event = Table({
    name: 'x_8897_hello_world_bol_event',
    label: 'BOL Event',
    allowWebServiceAccess: true,
    schema: {
        bol: ReferenceColumn({ label: 'Bill of Lading', referenceTable: 'x_8897_hello_world_bol', cascadeRule: 'none' }),
        bol_number: StringColumn({ label: 'BOL number', maxLength: 20 }),
        event_type: ChoiceColumn({
            label: 'Event',
            dropdown: 'dropdown_without_none',
            choices: {
                created: 'Created',
                edited: 'Edited',
                validated: 'Validated',
                finalized: 'Finalized',
                pdf_generated: 'PDF generated',
                voided: 'Voided',
                duplicated: 'Duplicated',
                deleted: 'Draft deleted',
            },
        }),
        user: ReferenceColumn({ label: 'User', referenceTable: 'sys_user' }),
        details: StringColumn({ label: 'Details', maxLength: 1000 }),
    },
})
