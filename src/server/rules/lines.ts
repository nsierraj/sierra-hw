import { gs, GlideRecord } from '@servicenow/glide'
import { density, suggestClass, totals } from '../domain/freight.ts'
import { logEvent } from '../services/audit.ts'
import { getBol, LINE, loadClasses, loadLines, text, toLine } from '../services/records.ts'

/** True when every BOL this line belongs to (now or before) is still a draft. */
function parentsAreDraft(current: any, previous: any): boolean {
    const ids = [text(current, 'bol')]
    if (previous) ids.push(text(previous, 'bol'))
    return ids.every((id) => {
        const bol = getBol(id)
        return !bol || text(bol, 'status') === 'draft'
    })
}

function abort(current: any): void {
    gs.addErrorMessage('Line items of a finalized or voided BOL cannot be changed.')
    current.setAbortAction(true)
}

function nextLineNumber(bolId: string): number {
    const gr: any = new GlideRecord(LINE)
    gr.addQuery('bol', bolId)
    gr.orderByDesc('line_no')
    gr.setLimit(1)
    gr.query()
    return gr.next() ? Number(text(gr, 'line_no') || 0) + 1 : 1
}

/** before insert/update: lock, number the line, and derive density and suggested class. */
export function prepareLine(current: any, previous: any): void {
    const isNew = current.isNewRecord()
    if (!parentsAreDraft(current, isNew ? null : previous)) return abort(current)
    if (!text(current, 'line_no')) current.setValue('line_no', nextLineNumber(text(current, 'bol')))

    const value = density(toLine(current))
    current.setValue('density', value === null ? '' : value)
    current.setValue('suggested_class', suggestClass(value, loadClasses()) || '')
}

export function guardLineDelete(current: any): void {
    if (!parentsAreDraft(current, null)) abort(current)
}

function rollUp(bolId: string, details: string): void {
    const bol = getBol(bolId)
    if (!bol || text(bol, 'status') !== 'draft') return

    const sum = totals(loadLines(bolId))
    bol.setValue('total_handling_units', sum.handlingUnits)
    bol.setValue('total_packages', sum.packages)
    bol.setValue('total_weight', sum.weight)
    bol.setValue('validation_status', 'not_run')
    bol.setValue('validation_checked_at', '')
    bol.update()
    logEvent(bol, 'edited', details)
}

/** after insert/update/delete: totals, stale validation and the audit trail follow the lines. */
export function afterLineChange(current: any, previous: any): void {
    const details = `Line ${text(current, 'line_no')} ${String(current.operation() || 'changed')}`
    const bolId = text(current, 'bol')
    rollUp(bolId, details)
    const before = previous ? text(previous, 'bol') : ''
    if (before && before !== bolId) rollUp(before, `Line ${text(current, 'line_no')} moved to another BOL`)
}
