import { GlideAggregate, GlideRecord } from '@servicenow/glide'
import { carriersWithIssues, weeklyCounts, type CarrierCheck } from '../domain/dashboard.ts'
import { listPdfs } from './pdf.ts'
import { BOL, EVENT, FINDING, forEachLine, text, today, toLine } from './records.ts'

const display = (gr: any, field: string): string => String(gr.getDisplayValue(field) || '')

function events(configure: (gr: any) => void, limit: number) {
    const out: object[] = []
    const gr: any = new GlideRecord(EVENT)
    configure(gr)
    gr.orderByDesc('sys_created_on')
    gr.setLimit(limit)
    gr.query()
    while (gr.next()) {
        out.push({
            sysId: String(gr.getUniqueValue()),
            bolId: text(gr, 'bol'),
            bolNumber: text(gr, 'bol_number'),
            type: display(gr, 'event_type'),
            user: display(gr, 'user'),
            at: display(gr, 'sys_created_on'),
            details: text(gr, 'details'),
        })
    }
    return out
}

export function bolDetail(bol: any) {
    const bolId = String(bol.getUniqueValue())
    const lines: object[] = []
    forEachLine(bolId, (gr) => {
        lines.push({
            ...toLine(gr),
            sysId: String(gr.getUniqueValue()),
            density: text(gr, 'density'),
            suggestedClass: text(gr, 'suggested_class'),
        })
    })

    const findings: object[] = []
    const gr: any = new GlideRecord(FINDING)
    gr.addQuery('bol', bolId)
    gr.query()
    while (gr.next()) {
        findings.push({
            ruleCode: text(gr, 'rule_code'),
            severity: text(gr, 'severity'),
            field: text(gr, 'field'),
            message: text(gr, 'message'),
        })
    }

    return {
        sysId: bolId,
        number: text(bol, 'number'),
        status: text(bol, 'status'),
        validationStatus: text(bol, 'validation_status'),
        carrierStatus: text(bol, 'carrier_authority_status'),
        checkedAt: display(bol, 'validation_checked_at'),
        voidReason: text(bol, 'void_reason'),
        totals: {
            handlingUnits: text(bol, 'total_handling_units'),
            packages: text(bol, 'total_packages'),
            weight: text(bol, 'total_weight'),
        },
        lines,
        findings,
        events: events((query) => query.addQuery('bol', bolId), 100),
        pdfs: listPdfs(bolId),
    }
}

export function auditLog(eventType: string, bolNumber: string) {
    return events((query) => {
        if (eventType) query.addQuery('event_type', eventType)
        if (bolNumber) query.addQuery('bol_number', 'CONTAINS', bolNumber)
    }, 200)
}

function statusCounts() {
    const counts: { [status: string]: number } = { draft: 0, finalized: 0, voided: 0 }
    const aggregate: any = new GlideAggregate(BOL)
    aggregate.addAggregate('COUNT')
    aggregate.groupBy('status')
    aggregate.query()
    while (aggregate.next()) counts[String(aggregate.getValue('status'))] = Number(aggregate.getAggregate('COUNT'))
    return counts
}

function openFindings() {
    const rows: object[] = []
    let total = 0
    const gr: any = new GlideRecord(BOL)
    gr.addQuery('validation_status', 'IN', 'errors,warnings')
    gr.addQuery('status', '!=', 'voided')
    gr.orderByDesc('validation_checked_at')
    gr.query()
    while (gr.next()) {
        total++
        if (rows.length < 10) {
            rows.push({
                sysId: String(gr.getUniqueValue()),
                number: text(gr, 'number'),
                carrier: text(gr, 'carrier_name'),
                validationStatus: text(gr, 'validation_status'),
                status: text(gr, 'status'),
            })
        }
    }
    return { total, rows }
}

function carrierChecks(): CarrierCheck[] {
    const checks: CarrierCheck[] = []
    const gr: any = new GlideRecord(BOL)
    gr.addNotNullQuery('carrier_checked_at')
    gr.orderByDesc('carrier_checked_at')
    gr.setLimit(2000)
    gr.query()
    while (gr.next()) {
        checks.push({
            usdot: text(gr, 'carrier_usdot'),
            name: text(gr, 'carrier_name'),
            status: text(gr, 'carrier_authority_status'),
        })
    }
    return checks
}

function finalizedDates(): string[] {
    const dates: string[] = []
    const gr: any = new GlideRecord(BOL)
    gr.addNotNullQuery('finalized_at')
    gr.orderByDesc('finalized_at')
    gr.setLimit(2000)
    gr.query()
    while (gr.next()) dates.push(text(gr, 'finalized_at').substring(0, 10))
    return dates
}

export function dashboard() {
    return {
        counts: statusCounts(),
        open: openFindings(),
        carriers: carriersWithIssues(carrierChecks()),
        weekly: weeklyCounts(finalizedDates(), today()),
    }
}
