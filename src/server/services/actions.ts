import { GlideRecord } from '@servicenow/glide'
import { BUSINESS_FIELDS } from '../domain/policy.ts'
import { logEvent } from './audit.ts'
import { deletePdfs, generatePdf, hasPdf } from './pdf.ts'
import { BOL, forEachLine, getBol, LINE, nowValue, text, userId } from './records.ts'
import { runValidation } from './validate.ts'

export interface ActionResult {
    ok: boolean
    message: string
    sysId?: string
}

const fail = (message: string): ActionResult => ({ ok: false, message })
const done = (message: string, sysId?: string): ActionResult => ({ ok: true, message, sysId })
const PDF_FAILED = 'The PDF could not be generated, so nothing was changed. See the system log.'

export function preview(bol: any): ActionResult {
    if (text(bol, 'status') !== 'draft') return fail('Only a draft can be previewed.')
    deletePdfs(bol, 'DRAFT')
    return generatePdf(bol, 'DRAFT') ? done('Draft preview attached.') : fail(PDF_FAILED)
}

export function finalize(bol: any): ActionResult {
    if (text(bol, 'status') !== 'draft') return fail('Only a draft can be finalized.')
    const result = runValidation(bol)
    // PDF first: a finalized BOL always has its document.
    if (!generatePdf(bol, '')) return fail(PDF_FAILED)
    // While still a draft: the retention rule keeps every document of a finalized BOL.
    deletePdfs(bol, 'DRAFT')

    bol.setValue('status', 'finalized')
    bol.setValue('finalized_by', userId())
    bol.setValue('finalized_at', nowValue())
    if (!bol.update()) {
        deletePdfs(bol, '')
        return fail('The BOL could not be finalized.')
    }
    logEvent(bol, 'pdf_generated', 'Final PDF')
    logEvent(bol, 'finalized', `Open findings: ${result.counts.error} errors, ${result.counts.warning} warnings`)
    return done('BOL finalized.')
}

export function voidBol(bol: any, reason: string): ActionResult {
    const trimmed = String(reason || '').trim().substring(0, 500)
    if (text(bol, 'status') !== 'finalized') return fail('Only a finalized BOL can be voided.')
    if (!trimmed) return fail('A reason is required to void a BOL.')
    if (!generatePdf(bol, 'VOID', trimmed)) return fail(PDF_FAILED)

    bol.setValue('status', 'voided')
    bol.setValue('void_reason', trimmed)
    bol.setValue('voided_by', userId())
    bol.setValue('voided_at', nowValue())
    if (!bol.update()) return fail('The BOL could not be voided.')
    logEvent(bol, 'pdf_generated', 'VOID-stamped PDF')
    logEvent(bol, 'voided', trimmed)
    return done('BOL voided.')
}

/** Creates the PDF of a finalized or voided BOL that has none, such as demo data. */
export function regeneratePdf(bol: any): ActionResult {
    const status = text(bol, 'status')
    if (status === 'draft') return fail('Use preview for a draft.')
    const stamp = status === 'voided' ? 'VOID' : ''
    if (hasPdf(bol, stamp)) return fail('This BOL already has its PDF.')
    if (!generatePdf(bol, stamp, text(bol, 'void_reason'))) return fail(PDF_FAILED)
    logEvent(bol, 'pdf_generated', stamp ? 'VOID-stamped PDF' : 'Final PDF')
    return done('PDF generated.')
}

function copyLine(source: any, bolId: string): void {
    const gr: any = new GlideRecord(LINE)
    gr.initialize()
    gr.setValue('bol', bolId)
    ;[
        'line_no',
        'description',
        'handling_unit_qty',
        'handling_unit_type',
        'package_qty',
        'package_type',
        'weight',
        'length',
        'width',
        'height',
        'nmfc_item',
        'freight_class',
    ].forEach((field) => gr.setValue(field, text(source, field)))
    gr.insert()
}

export function duplicate(bol: any): ActionResult {
    if (text(bol, 'status') !== 'voided') return fail('Only a voided BOL can be duplicated.')
    const copy: any = new GlideRecord(BOL)
    copy.initialize()
    BUSINESS_FIELDS.forEach((field) => copy.setValue(field, text(bol, field)))
    const copyId = String(copy.insert() || '')
    if (!copyId) return fail('The new draft could not be created.')
    forEachLine(String(bol.getUniqueValue()), (line) => copyLine(line, copyId))

    const created = getBol(copyId)
    logEvent(bol, 'duplicated', `Duplicated as ${text(created, 'number')}`)
    logEvent(created, 'duplicated', `Duplicated from ${text(bol, 'number')}`)
    return done(`Draft ${text(created, 'number')} created.`, copyId)
}
