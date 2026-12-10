import { pickDocuments } from '../utils/documents'
import type { BolDetail, Dashboard, EventRow } from '../types'

const BASE = '/api/x_8897_hello_world/v1/compliance'

async function send(url: string, method = 'GET', body?: object): Promise<Response> {
    return fetch(url, {
        method,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-UserToken': (window as any).g_ck,
        },
        body: body ? JSON.stringify(body) : undefined,
    })
}

async function call<T>(path: string, method = 'GET', body?: object): Promise<T> {
    const response = await send(`${BASE}${path}`, method, body)
    const json = await response.json().catch(() => null)
    if (!response.ok || !json) {
        const error = json && (json.result?.error || json.error?.message)
        throw new Error(error || `Request failed (${response.status}).`)
    }
    return json.result as T
}

/** The attachment id of each BOL's current PDF. A failure only hides the links. */
async function documentsFor(rows: { [field: string]: { value: string; display_value: string } }[]) {
    if (rows.length === 0) return {}
    const params = new URLSearchParams({
        sysparm_query: `table_name=x_8897_hello_world_bol^table_sys_idIN${rows.map((row) => row.sys_id.value).join(',')}`,
    })
    const response = await send(`/api/now/attachment?${params.toString()}`)
    if (!response.ok) return {}
    return pickDocuments(
        rows.map((row) => ({ sysId: row.sys_id.value, number: row.number.value, status: row.status.value })),
        (await response.json()).result
    )
}

export const api = {
    me: () => call<{ isAdmin: boolean; isCoordinator: boolean }>('/me'),
    dashboard: () => call<Dashboard>('/dashboard'),
    detail: (id: string) => call<BolDetail>(`/bol/${id}`),
    action: (id: string, name: 'validate' | 'preview' | 'finalize' | 'void' | 'duplicate' | 'pdf', body?: object) =>
        call<{ message?: string; sysId?: string }>(`/bol/${id}/${name}`, 'POST', body || {}),
    audit: (type: string, number: string) =>
        call<{ events: EventRow[] }>(`/audit?${new URLSearchParams({ type, number }).toString()}`),
    async deleteLine(sysId: string): Promise<void> {
        const response = await send(`/api/now/table/x_8897_hello_world_bol_line/${sysId}`, 'DELETE')
        if (!response.ok) throw new Error('The line could not be deleted.')
    },
    async listBols(query: string, offset: number, limit: number) {
        const params = new URLSearchParams({
            sysparm_query: query,
            sysparm_display_value: 'all',
            sysparm_limit: String(limit),
            sysparm_offset: String(offset),
            sysparm_fields:
                'sys_id,number,pro_number,shipper_name,consignee_name,carrier_name,ship_date,status,validation_status,carrier_authority_status',
        })
        const response = await send(`/api/now/table/x_8897_hello_world_bol?${params.toString()}`)
        if (!response.ok) throw new Error(`The list could not be loaded (${response.status}).`)
        const json = await response.json()
        const rows = json.result as { [field: string]: { value: string; display_value: string } }[]
        return {
            rows,
            documents: await documentsFor(rows),
            total: Number(response.headers.get('X-Total-Count') || json.result.length),
        }
    },
}
