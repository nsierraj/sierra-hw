import { barcodeHtml } from './code128.ts'
import { totals } from './freight.ts'
import type { Bol, Line, Party } from './types.ts'

export type Stamp = '' | 'DRAFT' | 'VOID'

const TERMS: { [key: string]: string } = { prepaid: 'Prepaid', collect: 'Collect', third_party: 'Third Party' }
const TYPES: { [key: string]: string } = { vics: 'VICS Standard Bill of Lading', straight: 'Straight Bill of Lading' }

export function escapeHtml(value: unknown): string {
    return String(value === undefined || value === null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
}

function partyBlock(title: string, party: Party): string {
    const cityLine = [party.city, [party.state, party.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ')
    const contact = [party.contact, party.phone].filter(Boolean).join(' · ')
    const rows = [party.name, party.street, party.street2, cityLine, contact]
        .filter(Boolean)
        .map(escapeHtml)
        .join('<br/>')
    return `<td class="box"><div class="label">${title}</div>${rows || '—'}</td>`
}

/** A default unit type means nothing without a quantity. */
const units = (quantity: number, type: string): string => (quantity ? `${escapeHtml(quantity)} ${escapeHtml(type)}` : '')

function lineRow(line: Line): string {
    return `<tr>
<td>${units(line.handlingUnitQty, line.handlingUnitType)}</td>
<td>${units(line.packageQty, line.packageType)}</td>
<td class="num">${escapeHtml(line.weight || '')}</td>
<td>${escapeHtml(line.description)}</td>
<td>${escapeHtml(line.nmfcItem)}</td>
<td class="num">${escapeHtml(line.freightClass)}</td>
</tr>`
}

function barcodeBlock(label: string, value: string): string {
    if (!value) return ''
    return `<td style="vertical-align:top;padding-right:24px"><div class="label">${label}</div>${barcodeHtml(
        value
    )}<div style="margin-top:4px">${escapeHtml(value)}</div></td>`
}

export function renderBolHtml(bol: Bol, lines: Line[], stamp: Stamp, voidReason = ''): string {
    const sum = totals(lines)
    const banner = stamp
        ? `<div class="stamp">${stamp}${stamp === 'VOID' && voidReason ? ` — ${escapeHtml(voidReason)}` : ''}</div>`
        : ''
    return `<!DOCTYPE html>
<html><head><meta charset="utf-8"/><style>
body{font-family:Helvetica,Arial,sans-serif;font-size:10px;color:#111}
h1{font-size:16px;margin:0 0 4px}
table.grid{width:100%;border-collapse:collapse;margin-top:8px}
table.grid td,table.grid th{border:1px solid #444;padding:4px;vertical-align:top;text-align:left}
td.box{width:33%}
.label{font-size:8px;text-transform:uppercase;color:#555;margin-bottom:2px}
.num{text-align:right}
.stamp{border:3px solid #c00;color:#c00;font-size:22px;font-weight:bold;text-align:center;padding:6px;margin:6px 0}
</style></head><body>
${banner}
<h1>${escapeHtml(TYPES[bol.bolType] || 'Bill of Lading')}</h1>
<table><tr>${barcodeBlock('BOL number', bol.number)}${barcodeBlock('PRO number', bol.proNumber)}</tr></table>
<table class="grid"><tr>
<td><div class="label">Ship date</div>${escapeHtml(bol.shipDate)}</td>
<td><div class="label">Requested delivery</div>${escapeHtml(bol.deliveryDate)}</td>
<td><div class="label">Freight terms</div>${escapeHtml(TERMS[bol.freightTerms] || bol.freightTerms)}</td>
<td><div class="label">Declared value (USD)</div>${escapeHtml(bol.declaredValue)}</td>
</tr></table>
<table class="grid"><tr>${partyBlock('Shipper (ship from)', bol.shipper)}${partyBlock(
        'Consignee (ship to)',
        bol.consignee
    )}${partyBlock('Third-party bill to', bol.billTo)}</tr></table>
<table class="grid"><tr>
<td><div class="label">Carrier</div>${escapeHtml(bol.carrierName)}</td>
<td><div class="label">USDOT</div>${escapeHtml(bol.carrierUsdot)}</td>
<td><div class="label">MC</div>${escapeHtml(bol.carrierMc)}</td>
<td><div class="label">SCAC</div>${escapeHtml(bol.carrierScac)}</td>
</tr></table>
<table class="grid">
<tr><th>Handling units</th><th>Packages</th><th>Weight (lb)</th><th>Description</th><th>NMFC item</th><th>Class</th></tr>
${lines.map(lineRow).join('\n')}
<tr><th>${sum.handlingUnits}</th><th>${sum.packages}</th><th class="num">${sum.weight}</th><th colspan="3">Totals</th></tr>
</table>
<table class="grid"><tr><td><div class="label">Special instructions</div>${escapeHtml(
        bol.specialInstructions
    ).replace(/\n/g, '<br/>')}</td></tr></table>
<table class="grid"><tr>
<td style="height:60px"><div class="label">Shipper signature / date</div></td>
<td><div class="label">Carrier (driver) signature / date</div></td>
<td><div class="label">Consignee signature / date</div></td>
</tr></table>
<p style="font-size:8px;color:#555">Demonstration document. Validation results are not legal or regulatory advice.</p>
${banner}
</body></html>`
}
