import { gs } from '@servicenow/glide'
import { getBol, text } from '../services/records.ts'

/** The audit log is append-only for everyone, including system admins. */
export function guardEvent(current: any): void {
    gs.addErrorMessage('Audit events cannot be changed or deleted.')
    current.setAbortAction(true)
}

/** Documents of finalized and voided BOLs are part of the record. */
export function guardAttachmentDelete(current: any): void {
    const bol = getBol(text(current, 'table_sys_id'))
    if (bol && text(bol, 'status') !== 'draft') {
        gs.addErrorMessage('Documents of a finalized or voided BOL cannot be deleted.')
        current.setAbortAction(true)
    }
}
