import { gs, GlideDateTime, GlideRecord } from '@servicenow/glide'
import { RESTMessageV2 } from '@servicenow/glide/sn_ws'
import { interpretCarrierResponse } from '../domain/fmcsa.ts'
import type { CarrierStatus } from '../domain/types.ts'
import { BOL, nowValue, text } from './records.ts'

const CACHE_SECONDS = 15 * 60

export interface CarrierResult {
    status: CarrierStatus
    /** When FMCSA was actually asked; empty if it was not. */
    checkedAt: string
}

/** A real answer for this carrier from the last 15 minutes, from any BOL. */
function cached(usdot: string): CarrierResult | null {
    const since = new GlideDateTime()
    since.addSeconds(-CACHE_SECONDS)
    const gr: any = new GlideRecord(BOL)
    gr.addQuery('carrier_usdot', usdot)
    gr.addQuery('carrier_checked_at', '>=', since.getValue())
    gr.addQuery('carrier_authority_status', 'IN', 'active,inactive,out_of_service,not_found')
    gr.orderByDesc('carrier_checked_at')
    gr.setLimit(1)
    gr.query()
    if (!gr.next()) return null
    return {
        status: text(gr, 'carrier_authority_status') as CarrierStatus,
        checkedAt: text(gr, 'carrier_checked_at'),
    }
}

export function checkCarrier(usdot: string): CarrierResult {
    const unable: CarrierResult = { status: 'unable_to_verify', checkedAt: '' }
    const skipped: CarrierResult = { status: 'not_checked', checkedAt: '' }
    if (!/^\d{1,8}$/.test(usdot)) return skipped
    // Switched off on purpose: no warning. Enabled without a key is still "unable to verify".
    if (gs.getProperty('x_8897_hello_world.fmcsa.enabled', 'false') !== 'true') return skipped

    const hit = cached(usdot)
    if (hit) return hit

    const webKey = String(gs.getProperty('x_8897_hello_world.fmcsa.webkey', '') || '')
    if (!webKey) return unable

    try {
        const request = new (RESTMessageV2 as any)('FMCSA QCMobile', 'get_carrier')
        request.setStringParameterNoEscape('dot', usdot)
        request.setStringParameterNoEscape('webKey', webKey)
        request.setHttpTimeout(Number(gs.getProperty('x_8897_hello_world.fmcsa.timeout_ms', '5000')) || 5000)
        const response: any = request.execute()
        const code = Number(response.getStatusCode())
        const status = interpretCarrierResponse(code, String(response.getBody() || ''))
        if (status === 'unable_to_verify') {
            // Only the status code is logged: the request URL contains the key.
            gs.warn(`FMCSA lookup for USDOT ${usdot} was not conclusive (HTTP ${code}).`)
            return unable
        }
        return { status, checkedAt: nowValue() }
    } catch (e) {
        gs.warn(`FMCSA lookup for USDOT ${usdot} failed.`)
        return unable
    }
}
