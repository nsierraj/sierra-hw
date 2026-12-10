import { GlideRecord } from '@servicenow/glide'
import { EVENT, text, userId } from './records.ts'

/** Appends to the audit log. Server-side GlideRecord is the only way events are written. */
export function logEvent(bol: any, type: string, details = ''): void {
    const event: any = new GlideRecord(EVENT)
    event.initialize()
    event.setValue('bol', String(bol.getUniqueValue()))
    event.setValue('bol_number', text(bol, 'number'))
    event.setValue('event_type', type)
    event.setValue('user', userId())
    event.setValue('details', details.substring(0, 1000))
    event.insert()
}
