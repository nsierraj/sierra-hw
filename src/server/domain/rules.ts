import { density, suggestClass } from './freight.ts'
import type { Bol, CarrierStatus, ClassBand, Finding, Line, Party, Severity, ValidationStatus } from './types.ts'

export const US_STATES = (
    'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH ' +
    'NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY AS GU MP PR VI'
).split(' ')

const ZIP = /^\d{5}(-\d{4})?$/
const USDOT = /^\d{1,8}$/

export interface RuleContext {
    /** Today in the user's time zone, yyyy-mm-dd. */
    today: string
    /** Active freight classes from the reference table. */
    classes: ClassBand[]
}

function finding(ruleCode: string, severity: Severity, field: string, message: string): Finding {
    return { ruleCode, severity, field, message }
}

function partyFindings(party: Party, prefix: string, label: string, required: boolean): Finding[] {
    const out: Finding[] = []
    const used = !!(party.name || party.street || party.city || party.state || party.zip)
    if (!required && !used) return out

    const fields: [keyof Party, string, string][] = [
        ['name', 'name', 'name'],
        ['street', 'street', 'street address'],
        ['city', 'city', 'city'],
        ['state', 'state', 'state'],
        ['zip', 'zip', 'ZIP code'],
    ]
    fields.forEach(([key, column, text]) => {
        if (!party[key]) out.push(finding('REQ_PARTY', 'error', `${prefix}_${column}`, `${label} ${text} is missing.`))
    })
    if (party.zip && !ZIP.test(party.zip)) {
        out.push(finding('FMT_ZIP', 'error', `${prefix}_zip`, `${label} ZIP code must be ##### or #####-####.`))
    }
    if (party.state && US_STATES.indexOf(party.state) === -1) {
        out.push(finding('FMT_STATE', 'error', `${prefix}_state`, `${label} state is not a US state or territory.`))
    }
    return out
}

function lineFindings(line: Line, context: RuleContext): Finding[] {
    const out: Finding[] = []
    const label = `Line ${line.lineNo}`
    if (!line.description) out.push(finding('REQ_DESCRIPTION', 'error', 'lines', `${label}: description is missing.`))
    if (!(line.weight > 0)) out.push(finding('REQ_WEIGHT', 'error', 'lines', `${label}: weight must be above 0.`))
    if (!(line.handlingUnitQty > 0)) {
        out.push(finding('REQ_HANDLING_UNITS', 'warning', 'lines', `${label}: handling unit count is missing.`))
    }

    if (!line.freightClass) {
        out.push(finding('REQ_CLASS', 'error', 'lines', `${label}: freight class is missing.`))
        return out
    }
    if (!context.classes.some((band) => band.classValue === line.freightClass)) {
        out.push(
            finding('CLASS_INVALID', 'error', 'lines', `${label}: ${line.freightClass} is not an active freight class.`)
        )
    }
    const value = density(line)
    const suggested = suggestClass(value, context.classes)
    if (suggested !== null && suggested !== line.freightClass) {
        out.push(
            finding(
                'CLASS_DENSITY',
                'warning',
                'lines',
                `${label}: density ${value} lb/ft³ suggests class ${suggested}, not ${line.freightClass}.`
            )
        )
    }
    return out
}

export function validateBol(bol: Bol, lines: Line[], context: RuleContext): Finding[] {
    let out: Finding[] = []
    out = out.concat(partyFindings(bol.shipper, 'shipper', 'Shipper', true))
    out = out.concat(partyFindings(bol.consignee, 'consignee', 'Consignee', true))
    out = out.concat(partyFindings(bol.billTo, 'bill_to', 'Bill-to', bol.freightTerms === 'third_party'))

    if (!bol.freightTerms) out.push(finding('REQ_TERMS', 'error', 'freight_terms', 'Freight terms are missing.'))
    if (!bol.carrierName) out.push(finding('REQ_CARRIER', 'error', 'carrier_name', 'Carrier name is missing.'))
    if (!bol.carrierUsdot) {
        out.push(finding('REQ_USDOT', 'error', 'carrier_usdot', 'Carrier USDOT number is missing.'))
    } else if (!USDOT.test(bol.carrierUsdot)) {
        out.push(finding('FMT_USDOT', 'error', 'carrier_usdot', 'USDOT number must be 1 to 8 digits.'))
    }

    if (!bol.shipDate) {
        out.push(finding('REQ_SHIP_DATE', 'error', 'ship_date', 'Ship date is missing.'))
    } else if (bol.shipDate < context.today) {
        out.push(finding('SHIP_DATE_PAST', 'warning', 'ship_date', 'Ship date is in the past.'))
    }
    if (bol.shipDate && bol.deliveryDate && bol.deliveryDate < bol.shipDate) {
        out.push(finding('DATE_ORDER', 'warning', 'delivery_date', 'Delivery date is before the ship date.'))
    }

    if (lines.length === 0) out.push(finding('REQ_LINES', 'error', 'lines', 'Add at least one line item.'))
    lines.forEach((line) => {
        out = out.concat(lineFindings(line, context))
    })
    return out
}

export function carrierFindings(status: CarrierStatus, usdot: string): Finding[] {
    const messages: Partial<Record<CarrierStatus, [Severity, string]>> = {
        inactive: ['error', `FMCSA reports that USDOT ${usdot} is not allowed to operate.`],
        out_of_service: ['error', `FMCSA reports that USDOT ${usdot} is out of service.`],
        not_found: ['error', `FMCSA has no carrier with USDOT ${usdot}.`],
        unable_to_verify: ['warning', `Unable to verify USDOT ${usdot} with FMCSA.`],
        active: ['info', `FMCSA reports that USDOT ${usdot} is allowed to operate.`],
    }
    const entry = messages[status]
    return entry ? [finding(`CARRIER_${status.toUpperCase()}`, entry[0], 'carrier_usdot', entry[1])] : []
}

export function summarize(findings: Finding[]): ValidationStatus {
    if (findings.some((f) => f.severity === 'error')) return 'errors'
    if (findings.some((f) => f.severity === 'warning')) return 'warnings'
    return 'pass'
}

export function countBySeverity(findings: Finding[]): { error: number; warning: number; info: number } {
    const counts = { error: 0, warning: 0, info: 0 }
    findings.forEach((f) => {
        counts[f.severity]++
    })
    return counts
}
