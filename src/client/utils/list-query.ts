import type { Params } from './route'

export const FILTER_KEYS = ['number', 'pro', 'shipper', 'consignee', 'carrier', 'from', 'to', 'status', 'validation', 'authority']

// "^" separates conditions in an encoded query, so it is removed from user input.
const clean = (value: string | undefined): string => (value || '').replace(/\^/g, '').trim()

export function buildListQuery(filters: Params): string {
    const parts: string[] = []
    const add = (key: string, make: (value: string) => string) => {
        const value = clean(filters[key])
        if (value) parts.push(make(value))
    }
    add('number', (v) => `numberLIKE${v}`)
    add('pro', (v) => `pro_numberLIKE${v}`)
    add('shipper', (v) => `shipper_nameLIKE${v}`)
    add('consignee', (v) => `consignee_nameLIKE${v}`)
    add('carrier', (v) => `carrier_nameLIKE${v}^ORcarrier_usdot=${v}`)
    add('from', (v) => `ship_date>=${v}`)
    add('to', (v) => `ship_date<=${v}`)
    add('status', (v) => `status=${v}`)
    add('validation', (v) => (v === 'open' ? 'validation_statusINerrors,warnings^status!=voided' : `validation_status=${v}`))
    add('authority', (v) => `carrier_authority_status=${v}`)
    parts.push('ORDERBYDESCnumber')
    return parts.join('^')
}
