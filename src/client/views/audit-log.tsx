import React, { useState } from 'react'
import Events from '../components/events'
import { Loading, Message, Panel } from '../components/ui'
import { api } from '../services/api'
import { useLoad } from '../services/use-load'
import type { ViewProps } from '../app'

const TYPES = ['created', 'edited', 'validated', 'finalized', 'pdf_generated', 'voided', 'duplicated', 'deleted']

export default function AuditLog({ navigate }: ViewProps) {
    const [type, setType] = useState('')
    const [number, setNumber] = useState('')
    const { data, error } = useLoad(() => api.audit(type, number), `${type}:${number}`)

    return (
        <Panel title="Audit log (latest 200 events)">
            <div className="cd-filters">
                <label>
                    BOL number
                    <input value={number} onChange={(e) => setNumber(e.target.value)} />
                </label>
                <label>
                    Event
                    <select value={type} onChange={(e) => setType(e.target.value)}>
                        <option value="">Any</option>
                        {TYPES.map((value) => (
                            <option key={value} value={value}>
                                {value.replace('_', ' ')}
                            </option>
                        ))}
                    </select>
                </label>
            </div>
            <Message text={error} />
            {data ? <Events events={data.events} onOpen={(id) => navigate('bol', { id })} /> : !error && <Loading />}
        </Panel>
    )
}
