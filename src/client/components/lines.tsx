import React from 'react'
import { Button } from '@servicenow/react-components/Button'
import type { BolDetail } from '../types'
import { Panel } from './ui'

interface Props {
    bol: BolDetail
    onEdit: (lineId: string) => void
    onDelete: (lineId: string) => void
}

export default function Lines({ bol, onEdit, onDelete }: Props) {
    const draft = bol.status === 'draft'
    return (
        <Panel title="Line items">
            <div className="cd-scroll">
                <table className="cd-table">
                    <thead>
                        <tr>
                            <th>Line</th>
                            <th>Description</th>
                            <th>Handling units</th>
                            <th>Packages</th>
                            <th>Weight (lb)</th>
                            <th>Class</th>
                            <th>Density / suggested</th>
                            {draft && <th>Actions</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {bol.lines.map((line) => (
                            <tr key={line.sysId}>
                                <td>{line.lineNo}</td>
                                <td>{line.description || '—'}</td>
                                <td>{line.handlingUnitQty}</td>
                                <td>{line.packageQty}</td>
                                <td>{line.weight}</td>
                                <td>{line.freightClass || '—'}</td>
                                <td>{line.density ? `${line.density} / ${line.suggestedClass || '—'}` : '—'}</td>
                                {draft && (
                                    <td className="cd-row">
                                        <button className="cd-link" onClick={() => onEdit(line.sysId)}>
                                            Edit
                                        </button>
                                        <button className="cd-link" onClick={() => onDelete(line.sysId)}>
                                            Remove
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))}
                        <tr>
                            <th colSpan={2}>Totals</th>
                            <th>{bol.totals.handlingUnits || 0}</th>
                            <th>{bol.totals.packages || 0}</th>
                            <th>{bol.totals.weight || 0}</th>
                            <th colSpan={draft ? 3 : 2}></th>
                        </tr>
                    </tbody>
                </table>
            </div>
            {draft && <Button label="Add line" icon="plus-outline" onClicked={() => onEdit('-1')} />}
        </Panel>
    )
}
