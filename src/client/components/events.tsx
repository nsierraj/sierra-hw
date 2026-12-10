import React from 'react'
import type { EventRow } from '../types'

interface Props {
    events: EventRow[]
    onOpen?: (bolId: string) => void
}

/** Lifecycle events, newest first. With `onOpen`, also shows which BOL each belongs to. */
export default function Events({ events, onOpen }: Props) {
    if (events.length === 0) return <p className="cd-muted">No events.</p>
    return (
        <div className="cd-scroll">
            <table className="cd-table">
                <thead>
                    <tr>
                        <th>When</th>
                        {onOpen && <th>BOL</th>}
                        <th>Event</th>
                        <th>User</th>
                        <th>Details</th>
                    </tr>
                </thead>
                <tbody>
                    {events.map((event) => (
                        <tr key={event.sysId}>
                            <td>{event.at}</td>
                            {onOpen && (
                                <td>
                                    <button className="cd-link" onClick={() => onOpen(event.bolId)}>
                                        {event.bolNumber}
                                    </button>
                                </td>
                            )}
                            <td>{event.type}</td>
                            <td>{event.user || '—'}</td>
                            <td>{event.details}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
