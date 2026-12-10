import { GlideRecord } from '@servicenow/glide'
import { carrierFindings, countBySeverity, summarize, validateBol } from '../domain/rules.ts'
import type { CarrierStatus, Finding, ValidationStatus } from '../domain/types.ts'
import { logEvent } from './audit.ts'
import { checkCarrier } from './fmcsa-client.ts'
import { FINDING, loadClasses, loadLines, nowValue, toBol, today } from './records.ts'

export interface ValidationResult {
    findings: Finding[]
    validationStatus: ValidationStatus
    carrierStatus: CarrierStatus
    counts: { error: number; warning: number; info: number }
}

function replaceFindings(bolId: string, findings: Finding[], checkedAt: string): void {
    const old: any = new GlideRecord(FINDING)
    old.addQuery('bol', bolId)
    old.query()
    old.deleteMultiple()

    findings.forEach((finding) => {
        const gr: any = new GlideRecord(FINDING)
        gr.initialize()
        gr.setValue('bol', bolId)
        gr.setValue('rule_code', finding.ruleCode)
        gr.setValue('severity', finding.severity)
        gr.setValue('field', finding.field)
        gr.setValue('message', finding.message.substring(0, 500))
        gr.setValue('checked_at', checkedAt)
        gr.insert()
    })
}

/** Runs every rule on a draft BOL and stores the findings and summary. Never blocks anything. */
export function runValidation(bol: any): ValidationResult {
    const bolId = String(bol.getUniqueValue())
    const data = toBol(bol)
    const carrier = checkCarrier(data.carrierUsdot)
    const findings = validateBol(data, loadLines(bolId), { today: today(), classes: loadClasses() }).concat(
        carrierFindings(carrier.status, data.carrierUsdot)
    )
    const checkedAt = nowValue()
    replaceFindings(bolId, findings, checkedAt)

    const validationStatus = summarize(findings)
    bol.setValue('validation_status', validationStatus)
    bol.setValue('carrier_authority_status', carrier.status)
    bol.setValue('carrier_checked_at', carrier.checkedAt)
    bol.setValue('validation_checked_at', checkedAt)
    bol.update()

    const counts = countBySeverity(findings)
    logEvent(bol, 'validated', `${counts.error} errors, ${counts.warning} warnings; carrier ${carrier.status}`)
    return { findings, validationStatus, carrierStatus: carrier.status, counts }
}
