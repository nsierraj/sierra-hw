import { gs } from '@servicenow/glide'
import { BUSINESS_FIELDS, SYSTEM_FIELDS, updateError } from '../domain/policy.ts'
import { logEvent } from '../services/audit.ts'
import { text } from '../services/records.ts'

const changedFields = (current: any, fields: string[]): string[] =>
    fields.filter((field) => current.getElement(field).changes())

function abort(current: any, message: string): void {
    gs.addErrorMessage(message)
    current.setAbortAction(true)
}

/** before update: lock non-draft BOLs, and drop stale validation results on edit. */
export function guardBolUpdate(current: any, previous: any): void {
    const changed = changedFields(current, BUSINESS_FIELDS.concat(SYSTEM_FIELDS))
    const from = text(previous, 'status')
    const error = updateError(from, text(current, 'status'), changed, text(current, 'void_reason'))
    if (error) return abort(current, error)

    if (from === 'draft' && changed.some((field) => BUSINESS_FIELDS.indexOf(field) !== -1)) {
        current.setValue('validation_status', 'not_run')
        current.setValue('validation_checked_at', '')
        if (changed.indexOf('carrier_usdot') !== -1) {
            current.setValue('carrier_authority_status', 'not_checked')
            current.setValue('carrier_checked_at', '')
        }
    }
}

/** before delete: finalized and voided BOLs are kept forever. */
export function guardBolDelete(current: any): void {
    if (text(current, 'status') !== 'draft') {
        return abort(current, 'Finalized and voided BOLs cannot be deleted. Void a finalized BOL instead.')
    }
    logEvent(current, 'deleted', 'Draft deleted')
}

/** before insert: a BOL is always born a draft, whatever the caller sent. */
export function initializeBol(current: any): void {
    current.setValue('status', 'draft')
    current.setValue('validation_status', 'not_run')
    current.setValue('carrier_authority_status', 'not_checked')
    ;[
        'finalized_by',
        'finalized_at',
        'voided_by',
        'voided_at',
        'void_reason',
        'validation_checked_at',
        'carrier_checked_at',
    ].forEach((field) => current.setValue(field, ''))
    ;['total_handling_units', 'total_packages', 'total_weight'].forEach((field) => current.setValue(field, 0))
}

export function logBolCreated(current: any): void {
    logEvent(current, 'created')
}

export function logBolEdited(current: any): void {
    const changed = changedFields(current, BUSINESS_FIELDS)
    if (changed.length > 0) logEvent(current, 'edited', `Changed: ${changed.join(', ')}`)
}
