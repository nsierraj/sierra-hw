import { gs } from '@servicenow/glide'
import { duplicate, finalize, preview, regeneratePdf, voidBol, type ActionResult } from '../services/actions.ts'
import { getBol, text } from '../services/records.ts'
import { runValidation } from '../services/validate.ts'
import { auditLog, bolDetail, dashboard } from '../services/views.ts'

const isCoordinator = (): boolean => gs.hasRole('x_8897_hello_world.coordinator')
const isAdmin = (): boolean => gs.hasRole('x_8897_hello_world.admin')

function error(response: any, status: number, message: string): void {
    response.setStatus(status)
    response.setBody({ error: message })
}

const param = (request: any, name: string): string => {
    const value = request.queryParams[name]
    return value ? String(Array.isArray(value) ? value[0] : value) : ''
}

/** Runs `handle` for a coordinator and an existing BOL. */
function withBol(request: any, response: any, handle: (bol: any) => void): void {
    if (!isCoordinator()) return error(response, 403, 'You do not have access to Compliance Docs.')
    const bol = getBol(String(request.pathParams.id || ''))
    if (!bol) return error(response, 404, 'Bill of Lading not found.')
    handle(bol)
}

function action(response: any, result: ActionResult): void {
    if (!result.ok) return error(response, 409, result.message)
    response.setBody(result)
}

export function getMe(request: any, response: any): void {
    response.setBody({ isCoordinator: isCoordinator(), isAdmin: isAdmin() })
}

export function getDetail(request: any, response: any): void {
    withBol(request, response, (bol) => response.setBody(bolDetail(bol)))
}

export function postValidate(request: any, response: any): void {
    withBol(request, response, (bol) => {
        if (text(bol, 'status') !== 'draft') return error(response, 409, 'Only a draft can be validated.')
        response.setBody(runValidation(bol))
    })
}

export function postPreview(request: any, response: any): void {
    withBol(request, response, (bol) => action(response, preview(bol)))
}

export function postFinalize(request: any, response: any): void {
    withBol(request, response, (bol) => action(response, finalize(bol)))
}

export function postVoid(request: any, response: any): void {
    withBol(request, response, (bol) => {
        const body = request.body && request.body.data
        action(response, voidBol(bol, body ? String(body.reason || '') : ''))
    })
}

export function postDuplicate(request: any, response: any): void {
    withBol(request, response, (bol) => action(response, duplicate(bol)))
}

export function postPdf(request: any, response: any): void {
    withBol(request, response, (bol) => action(response, regeneratePdf(bol)))
}

export function getDashboard(request: any, response: any): void {
    if (!isCoordinator()) return error(response, 403, 'You do not have access to Compliance Docs.')
    response.setBody(dashboard())
}

export function getAudit(request: any, response: any): void {
    if (!isAdmin()) return error(response, 403, 'The audit log is for compliance admins.')
    response.setBody({ events: auditLog(param(request, 'type'), param(request, 'number')) })
}
