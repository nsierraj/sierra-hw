import '@servicenow/sdk/global'
import { UiPage } from '@servicenow/sdk/core'
import page from '../client/index.html'

UiPage({
    $id: Now.ID['ui-page-compliance'],
    endpoint: 'x_8897_hello_world_compliance.do',
    html: page,
    direct: true,
})
