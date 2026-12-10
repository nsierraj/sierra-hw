import React from 'react'
import type { BolDetail } from '../types'
import { Chip, Panel } from './ui'

const ORDER = { error: 0, warning: 1, info: 2 }

export default function Findings({ bol, busy }: { bol: BolDetail; busy: boolean }) {
    const findings = [...bol.findings].sort((a, b) => ORDER[a.severity] - ORDER[b.severity])
    return (
        <Panel title="Validation">
            <div className="cd-row">
                <span>Result</span>
                <Chip value={bol.validationStatus} />
                <span>Carrier authority</span>
                <Chip value={bol.carrierStatus} />
                <span className="cd-muted">{busy ? 'Validating…' : bol.checkedAt && `Checked ${bol.checkedAt}`}</span>
            </div>
            {findings.length > 0 && (
                <div className="cd-scroll">
                    <table className="cd-table">
                        <tbody>
                            {findings.map((finding, index) => (
                                <tr key={index}>
                                    <td>
                                        <Chip value={finding.severity} />
                                    </td>
                                    <td>{finding.message}</td>
                                    <td className="cd-muted">{finding.ruleCode}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            <p className="cd-muted">Results are advisory and never block saving or finalizing.</p>
        </Panel>
    )
}
