import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildListQuery } from '../src/client/utils/list-query'
import { readRoute, routePath } from '../src/client/utils/route'
import { pickDocuments } from '../src/client/utils/documents'

test('list filters become an encoded query that user input cannot extend', () => {
    assert.equal(buildListQuery({}), 'ORDERBYDESCnumber')
    assert.equal(
        buildListQuery({ shipper: 'Acme^ORstatus=voided', status: 'draft' }),
        'shipper_nameLIKEAcmeORstatus=voided^status=draft^ORDERBYDESCnumber'
    )
    assert.equal(
        buildListQuery({ carrier: '44110', from: '2026-12-01' }),
        'carrier_nameLIKE44110^ORcarrier_usdot=44110^ship_date>=2026-12-01^ORDERBYDESCnumber'
    )
})

test('routes keep filters in the URL', () => {
    assert.equal(routePath('/x.do', 'list', { status: 'draft', pro: '' }), '/x.do?view=list&status=draft')
    assert.deepEqual(readRoute('?view=list&status=draft'), { view: 'list', params: { status: 'draft' } })
    assert.deepEqual(readRoute(''), { view: 'dashboard', params: {} })
})

test('the list links the PDF that matches each BOL status', () => {
    const file = (sys_id: string, table_sys_id: string, file_name: string) => ({ sys_id, table_sys_id, file_name })
    const files = [
        file('1', 'a', 'BOL1.pdf'),
        file('2', 'b', 'BOL2.pdf'),
        file('3', 'b', 'BOL2-VOID.pdf'),
        file('4', 'c', 'BOL3-DRAFT.pdf'),
    ]
    const bols = [
        { sysId: 'a', number: 'BOL1', status: 'finalized' },
        { sysId: 'b', number: 'BOL2', status: 'voided' },
        { sysId: 'c', number: 'BOL3', status: 'draft' },
    ]
    assert.deepEqual(pickDocuments(bols, files), { a: '1', b: '3' })
})
