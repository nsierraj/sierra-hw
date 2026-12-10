import { test } from 'node:test'
import assert from 'node:assert/strict'
import { density, suggestClass, totals } from '../src/server/domain/freight'
import { carrierFindings, summarize, validateBol } from '../src/server/domain/rules'
import { interpretCarrierResponse } from '../src/server/domain/fmcsa'
import { barcodeHtml, code128Values, code128Widths } from '../src/server/domain/code128'
import { renderBolHtml } from '../src/server/domain/bol-html'
import { BUSINESS_FIELDS, updateError } from '../src/server/domain/policy'
import { carriersWithIssues, weeklyCounts } from '../src/server/domain/dashboard'
import type { Bol, ClassBand, Line, Party } from '../src/server/domain/types'

const classes: ClassBand[] = [
    { classValue: '50', minDensity: 50, maxDensity: null },
    { classValue: '70', minDensity: 15, maxDensity: 22.5 },
    { classValue: '77.5', minDensity: null, maxDensity: null },
    { classValue: '85', minDensity: 12, maxDensity: 15 },
    { classValue: '400', minDensity: 0, maxDensity: 1 },
]

const party: Party = {
    name: 'Acme', street: '1 Main St', street2: '', city: 'Atlanta', state: 'GA', zip: '30301', contact: '', phone: '',
}
const empty: Party = { name: '', street: '', street2: '', city: '', state: '', zip: '', contact: '', phone: '' }
const bol: Bol = {
    number: 'BOL0001001', proNumber: 'PRO123', bolType: 'vics', freightTerms: 'prepaid',
    shipDate: '2026-12-15', deliveryDate: '2026-12-18', shipper: party, consignee: party, billTo: empty,
    carrierName: 'Fast Freight', carrierUsdot: '44110', carrierMc: '', carrierScac: '',
    specialInstructions: '', declaredValue: '',
}
// 48x40x48 in = 53.33 ft3; 960 lb on one pallet = 18 lb/ft3 = class 70.
const line: Line = {
    lineNo: 1, handlingUnitQty: 1, handlingUnitType: 'pallet', packageQty: 10, packageType: 'carton',
    weight: 960, length: 48, width: 40, height: 48, description: 'Widgets', nmfcItem: '', freightClass: '70',
}
const context = { today: '2026-12-10', classes }
const codes = (b: Bol, lines: Line[]) => validateBol(b, lines, context).map((f) => f.ruleCode)

test('density uses the total cube of all handling units', () => {
    assert.equal(density(line), 18)
    assert.equal(density({ ...line, handlingUnitQty: 2 }), 9)
    assert.equal(density({ ...line, height: 0 }), null)
})

test('density bands include the minimum and exclude the maximum', () => {
    assert.equal(suggestClass(15, classes), '70')
    assert.equal(suggestClass(14.99, classes), '85')
    assert.equal(suggestClass(0.5, classes), '400')
    assert.equal(suggestClass(80, classes), '50')
    assert.equal(suggestClass(30, classes), null)
})

test('totals add the line quantities', () => {
    assert.deepEqual(totals([line, line]), { handlingUnits: 2, packages: 20, weight: 1920 })
})

test('a complete BOL has no findings', () => {
    assert.deepEqual(validateBol(bol, [line], context), [])
    assert.equal(summarize([]), 'pass')
})

test('required fields and formats are reported', () => {
    assert.ok(codes(bol, []).includes('REQ_LINES'))
    assert.ok(codes({ ...bol, shipper: empty }, [line]).includes('REQ_PARTY'))
    assert.ok(codes({ ...bol, consignee: { ...party, zip: '3030' } }, [line]).includes('FMT_ZIP'))
    assert.ok(codes({ ...bol, consignee: { ...party, state: 'ON' } }, [line]).includes('FMT_STATE'))
    assert.ok(codes({ ...bol, carrierUsdot: 'MC123' }, [line]).includes('FMT_USDOT'))
    assert.ok(codes({ ...bol, shipDate: '2026-12-09' }, [line]).includes('SHIP_DATE_PAST'))
    assert.ok(codes(bol, [{ ...line, weight: 0 }]).includes('REQ_WEIGHT'))
})

test('bill-to is required only for third-party terms', () => {
    assert.ok(!codes(bol, [line]).includes('REQ_PARTY'))
    assert.ok(codes({ ...bol, freightTerms: 'third_party' }, [line]).includes('REQ_PARTY'))
})

test('freight class is checked against the reference list and density', () => {
    assert.ok(codes(bol, [{ ...line, freightClass: '72' }]).includes('CLASS_INVALID'))
    assert.ok(codes(bol, [{ ...line, freightClass: '85' }]).includes('CLASS_DENSITY'))
    assert.equal(summarize(validateBol(bol, [{ ...line, freightClass: '85' }], context)), 'warnings')
})

test('carrier findings carry the right severity', () => {
    assert.equal(carrierFindings('out_of_service', '1')[0].severity, 'error')
    assert.equal(carrierFindings('unable_to_verify', '1')[0].severity, 'warning')
    assert.equal(carrierFindings('active', '1')[0].severity, 'info')
    assert.deepEqual(carrierFindings('not_checked', '1'), [])
})

test('FMCSA responses map to a status', () => {
    const body = (carrier: object) => JSON.stringify({ content: { carrier } })
    assert.equal(interpretCarrierResponse(200, body({ dotNumber: 1, allowedToOperate: 'Y' })), 'active')
    assert.equal(interpretCarrierResponse(200, body({ dotNumber: 1, allowToOperate: 'N' })), 'inactive')
    assert.equal(interpretCarrierResponse(200, body({ allowToOperate: 'Y', outOfService: 'Y' })), 'out_of_service')
    assert.equal(interpretCarrierResponse(200, body({ allowToOperate: 'N', oosDate: '01/02/2026' })), 'out_of_service')
    assert.equal(interpretCarrierResponse(404, ''), 'not_found')
    assert.equal(interpretCarrierResponse(200, '{"content":null}'), 'not_found')
    assert.equal(interpretCarrierResponse(200, '{"content":[]}'), 'not_found')
})

test('an unrecognized FMCSA response is never read as active', () => {
    assert.equal(interpretCarrierResponse(200, '{"content":{"carrier":{"dotNumber":1}}}'), 'unable_to_verify')
    assert.equal(interpretCarrierResponse(200, '{"message":"Webkey not found"}'), 'unable_to_verify')
    assert.equal(interpretCarrierResponse(200, '<html></html>'), 'unable_to_verify')
    assert.equal(interpretCarrierResponse(401, ''), 'unable_to_verify')
    assert.equal(interpretCarrierResponse(500, ''), 'unable_to_verify')
    assert.equal(interpretCarrierResponse(0, ''), 'unable_to_verify')
})

test('Code 128 B adds start, checksum and stop', () => {
    // 104 + 33*1 + 34*2 + 35*3 = 310; 310 % 103 = 1
    assert.deepEqual(code128Values('ABC'), [104, 33, 34, 35, 1, 106])
    // 11 modules per symbol plus the 13-module stop.
    assert.equal(code128Widths('ABC').reduce((a, b) => a + b, 0), 5 * 11 + 13)
    assert.match(barcodeHtml('ABC'), /^<table/)
})

test('PDF HTML escapes user text and shows the stamp', () => {
    const html = renderBolHtml({ ...bol, carrierName: '<script>x</script>' }, [line], 'VOID', 'wrong "dock"')
    assert.ok(!html.includes('<script>'))
    assert.ok(html.includes('&lt;script&gt;'))
    assert.ok(html.includes('VOID — wrong &quot;dock&quot;'))
    assert.ok(!renderBolHtml(bol, [line], '').includes('class="stamp"'))
})

test('only drafts can be edited; finalized BOLs can only be voided with a reason', () => {
    assert.equal(updateError('draft', 'draft', ['pro_number'], ''), '')
    assert.equal(updateError('draft', 'finalized', ['status'], ''), '')
    assert.notEqual(updateError('draft', 'voided', ['status'], 'x'), '')
    assert.notEqual(updateError('finalized', 'finalized', ['pro_number'], ''), '')
    assert.notEqual(updateError('finalized', 'draft', ['status'], ''), '')
    assert.notEqual(updateError('finalized', 'voided', ['status'], '  '), '')
    assert.notEqual(updateError('finalized', 'voided', ['status', 'pro_number'], 'x'), '')
    assert.equal(updateError('finalized', 'voided', ['status', 'void_reason', 'voided_at'], 'wrong dock'), '')
    assert.notEqual(updateError('voided', 'voided', ['void_reason'], 'new'), '')
    assert.equal(updateError('voided', 'voided', [], 'x'), '')
    assert.ok(BUSINESS_FIELDS.includes('bill_to_zip'))
    assert.equal(new Set(BUSINESS_FIELDS).size, BUSINESS_FIELDS.length)
})

test('weekly counts use Monday weeks', () => {
    // 2026-12-10 is a Thursday; its week starts 2026-12-07.
    const weeks = weeklyCounts(['2026-12-07', '2026-12-10', '2026-12-06', '2020-01-01'], '2026-12-10', 2)
    assert.deepEqual(weeks, [
        { weekStart: '2026-11-30', count: 1 },
        { weekStart: '2026-12-07', count: 2 },
    ])
})

test('a later active check clears a carrier issue', () => {
    const check = (usdot: string, status: string) => ({ usdot, name: usdot, status })
    const result = carriersWithIssues([
        check('1', 'active'),
        check('2', 'unable_to_verify'),
        check('2', 'out_of_service'),
        check('1', 'inactive'),
        check('2', 'out_of_service'),
    ])
    assert.deepEqual(result, [{ usdot: '2', name: '2', status: 'out_of_service', bols: 2 }])
})

test('PDF omits a unit type that has no quantity', () => {
    const html = renderBolHtml(bol, [{ ...line, packageQty: 0 }], '')
    assert.ok(!html.includes('carton'))
    assert.ok(html.includes('1 pallet'))
})
