import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildListQuery } from '../src/client/utils/list-query'
import { readRoute, routePath } from '../src/client/utils/route'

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
