import type { CarrierStatus } from './types.ts'

/**
 * FMCSA QCMobile documents the element names (allowToOperate, outOfService,
 * outOfServiceDate) but not the JSON nesting, and says an element only appears
 * when it has a value. So the carrier object is searched for, both documented
 * and commonly seen spellings are read, and anything unrecognized is
 * "unable_to_verify". It is never read as "active".
 */
const ALLOWED_KEYS = ['allowToOperate', 'allowedToOperate']
const OOS_FLAG_KEYS = ['outOfService']
const OOS_DATE_KEYS = ['outOfServiceDate', 'oosDate']
const CARRIER_KEYS = ['dotNumber', 'legalName'].concat(ALLOWED_KEYS)

type Json = { [key: string]: unknown }

function findCarrier(node: unknown, depth: number): Json | null {
    if (!node || typeof node !== 'object' || depth > 4) return null
    const object = node as Json
    if (!Array.isArray(object) && CARRIER_KEYS.some((key) => object[key] !== undefined)) return object
    const keys = Object.keys(object)
    for (let i = 0; i < keys.length; i++) {
        const found = findCarrier(object[keys[i]], depth + 1)
        if (found) return found
    }
    return null
}

function read(carrier: Json, keys: string[]): string {
    for (let i = 0; i < keys.length; i++) {
        const value = carrier[keys[i]]
        if (value !== undefined && value !== null && value !== '') return String(value).toUpperCase()
    }
    return ''
}

function isEmpty(content: unknown): boolean {
    return content === null || (Array.isArray(content) && content.length === 0)
}

export function interpretCarrierResponse(statusCode: number, body: string): CarrierStatus {
    if (statusCode === 404) return 'not_found'
    if (statusCode !== 200) return 'unable_to_verify'

    let parsed: unknown
    try {
        parsed = JSON.parse(body)
    } catch (e) {
        return 'unable_to_verify'
    }

    const carrier = findCarrier(parsed, 0)
    if (!carrier) {
        // Only an explicitly empty result means "no such carrier".
        const content = parsed && typeof parsed === 'object' ? (parsed as Json).content : undefined
        return isEmpty(content) ? 'not_found' : 'unable_to_verify'
    }

    const allowed = read(carrier, ALLOWED_KEYS)
    if (read(carrier, OOS_FLAG_KEYS) === 'Y' || read(carrier, OOS_DATE_KEYS) !== '') return 'out_of_service'
    if (allowed === 'N') return 'inactive'
    if (allowed === 'Y') return 'active'
    return 'unable_to_verify'
}
