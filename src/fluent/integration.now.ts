import { Acl, RestApi, RestMessage } from '@servicenow/sdk/core'
import { coordinatorRole } from './security/roles.now'
import {
    getAudit,
    getDashboard,
    getDetail,
    getMe,
    postDuplicate,
    postFinalize,
    postPdf,
    postPreview,
    postValidate,
    postVoid,
} from '../server/rest/handlers'

const apiAccess = Acl({
    $id: Now.ID['acl-rest-compliance'],
    type: 'rest_endpoint',
    name: 'x_8897_hello_world_compliance',
    operation: 'execute',
    roles: [coordinatorRole],
})

// URL: /api/x_8897_hello_world/v1/compliance
RestApi({
    $id: Now.ID['rest-compliance'],
    name: 'Compliance Docs',
    serviceId: 'compliance',
    consumes: 'application/json',
    produces: 'application/json',
    enforceAcl: [apiAccess],
    versions: [{ $id: Now.ID['rest-compliance-v1'], version: 1, isDefault: true }],
    routes: [
        {
            $id: Now.ID['route-me'],
            name: 'me',
            method: 'GET',
            path: '/me',
            script: getMe,
            version: 1,
        },
        {
            $id: Now.ID['route-detail'],
            name: 'detail',
            method: 'GET',
            path: '/bol/{id}',
            script: getDetail,
            version: 1,
        },
        {
            $id: Now.ID['route-validate'],
            name: 'validate',
            method: 'POST',
            path: '/bol/{id}/validate',
            script: postValidate,
            version: 1,
        },
        {
            $id: Now.ID['route-preview'],
            name: 'preview',
            method: 'POST',
            path: '/bol/{id}/preview',
            script: postPreview,
            version: 1,
        },
        {
            $id: Now.ID['route-finalize'],
            name: 'finalize',
            method: 'POST',
            path: '/bol/{id}/finalize',
            script: postFinalize,
            version: 1,
        },
        {
            $id: Now.ID['route-void'],
            name: 'void',
            method: 'POST',
            path: '/bol/{id}/void',
            script: postVoid,
            version: 1,
        },
        {
            $id: Now.ID['route-duplicate'],
            name: 'duplicate',
            method: 'POST',
            path: '/bol/{id}/duplicate',
            script: postDuplicate,
            version: 1,
        },
        {
            $id: Now.ID['route-pdf'],
            name: 'pdf',
            method: 'POST',
            path: '/bol/{id}/pdf',
            script: postPdf,
            version: 1,
        },
        {
            $id: Now.ID['route-dashboard'],
            name: 'dashboard',
            method: 'GET',
            path: '/dashboard',
            script: getDashboard,
            version: 1,
        },
        {
            $id: Now.ID['route-audit'],
            name: 'audit',
            method: 'GET',
            path: '/audit',
            script: getAudit,
            version: 1,
        },
    ],
})

// FMCSA QCMobile carrier lookup. The key is supplied at runtime from a system property.
RestMessage({
    $id: Now.ID['fmcsa-message'],
    name: 'FMCSA QCMobile',
    endpoint: 'https://mobile.fmcsa.dot.gov/qc/services',
    description: 'Carrier operating status by USDOT number.',
    functions: [
        {
            name: 'get_carrier',
            httpMethod: 'GET',
            endpoint: 'https://mobile.fmcsa.dot.gov/qc/services/carriers/${dot}',
            variables: [
                { $id: Now.ID['fmcsa-var-dot'], name: 'dot' },
                { $id: Now.ID['fmcsa-var-webkey'], name: 'webKey' },
            ],
            queryParams: [{ $id: Now.ID['fmcsa-query-webkey'], name: 'webKey', value: '${webKey}' }],
        },
    ],
})
