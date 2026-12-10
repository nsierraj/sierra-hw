import { gs, GlideDateTime, GlideRecord } from '@servicenow/glide'
import type { Bol, ClassBand, Line, Party } from '../domain/types.ts'

export const BOL = 'x_8897_hello_world_bol'
export const LINE = 'x_8897_hello_world_bol_line'
export const FINDING = 'x_8897_hello_world_finding'
export const EVENT = 'x_8897_hello_world_bol_event'
export const FREIGHT_CLASS = 'x_8897_hello_world_frt_class'

export const text = (gr: any, field: string): string => String(gr.getValue(field) || '')
const numeric = (gr: any, field: string): number => Number(gr.getValue(field) || 0)

export const nowValue = (): string => new GlideDateTime().getValue()
export const today = (): string => String(new GlideDateTime().getLocalDate().getByFormat('yyyy-MM-dd'))
export const userId = (): string => String(gs.getUserID())

export function getBol(sysId: string): any {
    const gr: any = new GlideRecord(BOL)
    return sysId && gr.get(sysId) ? gr : null
}

function party(gr: any, prefix: string): Party {
    return {
        name: text(gr, `${prefix}_name`),
        street: text(gr, `${prefix}_street`),
        street2: text(gr, `${prefix}_street2`),
        city: text(gr, `${prefix}_city`),
        state: text(gr, `${prefix}_state`),
        zip: text(gr, `${prefix}_zip`),
        contact: text(gr, `${prefix}_contact`),
        phone: text(gr, `${prefix}_phone`),
    }
}

export function toBol(gr: any): Bol {
    return {
        number: text(gr, 'number'),
        proNumber: text(gr, 'pro_number'),
        bolType: text(gr, 'bol_type'),
        freightTerms: text(gr, 'freight_terms'),
        shipDate: text(gr, 'ship_date'),
        deliveryDate: text(gr, 'delivery_date'),
        shipper: party(gr, 'shipper'),
        consignee: party(gr, 'consignee'),
        billTo: party(gr, 'bill_to'),
        carrierName: text(gr, 'carrier_name'),
        carrierUsdot: text(gr, 'carrier_usdot'),
        carrierMc: text(gr, 'carrier_mc'),
        carrierScac: text(gr, 'carrier_scac'),
        specialInstructions: text(gr, 'special_instructions'),
        declaredValue: text(gr, 'declared_value'),
    }
}

export function toLine(gr: any): Line {
    return {
        lineNo: numeric(gr, 'line_no'),
        handlingUnitQty: numeric(gr, 'handling_unit_qty'),
        handlingUnitType: text(gr, 'handling_unit_type'),
        packageQty: numeric(gr, 'package_qty'),
        packageType: text(gr, 'package_type'),
        weight: numeric(gr, 'weight'),
        length: numeric(gr, 'length'),
        width: numeric(gr, 'width'),
        height: numeric(gr, 'height'),
        description: text(gr, 'description'),
        nmfcItem: text(gr, 'nmfc_item'),
        freightClass: text(gr, 'freight_class') ? String(gr.freight_class.class_value || '') : '',
    }
}

/** Calls `each` for every line of a BOL, in line order. */
export function forEachLine(bolId: string, each: (gr: any) => void): void {
    const gr: any = new GlideRecord(LINE)
    gr.addQuery('bol', bolId)
    gr.orderBy('line_no')
    gr.query()
    while (gr.next()) each(gr)
}

export function loadLines(bolId: string): Line[] {
    const lines: Line[] = []
    forEachLine(bolId, (gr) => lines.push(toLine(gr)))
    return lines
}

export function loadClasses(): ClassBand[] {
    const bands: ClassBand[] = []
    const gr: any = new GlideRecord(FREIGHT_CLASS)
    gr.addQuery('active', true)
    gr.query()
    const optional = (field: string): number | null => (text(gr, field) === '' ? null : Number(text(gr, field)))
    while (gr.next()) {
        bands.push({
            classValue: text(gr, 'class_value'),
            minDensity: optional('min_density'),
            maxDensity: optional('max_density'),
        })
    }
    return bands
}
