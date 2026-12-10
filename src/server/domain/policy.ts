/** Which BOL changes are allowed, and which fields count as a user edit. */

const PARTIES = ['shipper', 'consignee', 'bill_to']
const PARTY_FIELDS = ['name', 'street', 'street2', 'city', 'state', 'zip', 'contact', 'phone']

export const BUSINESS_FIELDS: string[] = [
    'pro_number',
    'bol_type',
    'freight_terms',
    'ship_date',
    'delivery_date',
    'declared_value',
    'carrier_name',
    'carrier_usdot',
    'carrier_mc',
    'carrier_scac',
    'special_instructions',
].concat(...PARTIES.map((party) => PARTY_FIELDS.map((field) => `${party}_${field}`)))

export const SYSTEM_FIELDS = [
    'number',
    'status',
    'finalized_by',
    'finalized_at',
    'voided_by',
    'voided_at',
    'void_reason',
    'validation_status',
    'carrier_authority_status',
    'validation_checked_at',
    'carrier_checked_at',
    'total_handling_units',
    'total_packages',
    'total_weight',
]

const VOID_FIELDS = ['status', 'voided_by', 'voided_at', 'void_reason']

/**
 * A draft can change freely, or move to finalized. A finalized BOL can only be
 * voided, with a reason. A voided BOL cannot change at all.
 */
export function updateError(from: string, to: string, changed: string[], voidReason: string): string {
    if (from === 'draft') {
        return to === 'voided' ? 'Only a finalized BOL can be voided.' : ''
    }
    if (changed.length === 0) return ''
    if (from === 'finalized' && to === 'voided') {
        if (!voidReason.trim()) return 'A reason is required to void a BOL.'
        if (changed.some((field) => VOID_FIELDS.indexOf(field) === -1)) return 'Voiding cannot change other fields.'
        return ''
    }
    return `A ${from} BOL cannot be changed.`
}
