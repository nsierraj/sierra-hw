import React from 'react'
import { Chip, Loading, Message, Panel } from '../components/ui'
import { api } from '../services/api'
import { useLoad } from '../services/use-load'
import type { ViewProps } from '../app'

export default function Dashboard({ navigate }: ViewProps) {
    const { data, error } = useLoad(api.dashboard, 'dashboard')
    if (!data) return error ? <Message text={error} /> : <Loading />

    const stats: [string, number, { [key: string]: string }][] = [
        ['Drafts', data.counts.draft, { status: 'draft' }],
        ['Finalized', data.counts.finalized, { status: 'finalized' }],
        ['Voided', data.counts.voided, { status: 'voided' }],
        ['With open findings', data.open.total, { validation: 'open' }],
    ]
    const peak = Math.max(1, ...data.weekly.map((week) => week.count))

    return (
        <>
            <div className="cd-stats">
                {stats.map(([label, count, filter]) => (
                    <button key={label} className="cd-stat" onClick={() => navigate('list', filter)}>
                        <strong>{count}</strong>
                        {label}
                    </button>
                ))}
            </div>
            <Panel title="Finalized per week">
                <div className="cd-bars">
                    {data.weekly.map((week) => (
                        <div key={week.weekStart} className="cd-bar" title={`Week of ${week.weekStart}: ${week.count}`}>
                            <span>{week.count}</span>
                            <span className="cd-fill" style={{ height: `${(week.count / peak) * 6}rem` }} />
                            <span className="cd-muted">{week.weekStart.slice(5)}</span>
                        </div>
                    ))}
                </div>
            </Panel>
            <Panel title="Carriers with authority issues">
                {data.carriers.length === 0 && <p className="cd-muted">None found in the latest checks.</p>}
                {data.carriers.map((carrier) => (
                    <div key={carrier.usdot} className="cd-row">
                        <button className="cd-link" onClick={() => navigate('list', { carrier: carrier.usdot })}>
                            {carrier.name || 'Unnamed carrier'} (USDOT {carrier.usdot})
                        </button>
                        <Chip value={carrier.status} />
                        <span className="cd-muted">{carrier.bols} BOL(s)</span>
                    </div>
                ))}
            </Panel>
            <Panel title="Open findings">
                {data.open.rows.length === 0 && <p className="cd-muted">No BOLs with errors or warnings.</p>}
                {data.open.rows.map((row) => (
                    <div key={row.sysId} className="cd-row">
                        <button className="cd-link" onClick={() => navigate('bol', { id: row.sysId })}>
                            {row.number}
                        </button>
                        <Chip value={row.status} />
                        <Chip value={row.validationStatus} />
                        <span className="cd-muted">{row.carrier}</span>
                    </div>
                ))}
                {data.open.total > data.open.rows.length && (
                    <button className="cd-link" onClick={() => navigate('list', { validation: 'open' })}>
                        View all {data.open.total}
                    </button>
                )}
            </Panel>
        </>
    )
}
