import React, { useEffect, useState } from 'react'
import { Button } from '@servicenow/react-components/Button'
import type { Params } from '../utils/route'

const TEXT: [string, string, string][] = [
    ['number', 'BOL number', 'text'],
    ['pro', 'PRO number', 'text'],
    ['shipper', 'Shipper', 'text'],
    ['consignee', 'Consignee', 'text'],
    ['carrier', 'Carrier name or USDOT', 'text'],
    ['from', 'Ship date from', 'date'],
    ['to', 'Ship date to', 'date'],
]

const CHOICES: [string, string, [string, string][]][] = [
    ['status', 'Status', [['draft', 'Draft'], ['finalized', 'Finalized'], ['voided', 'Voided']]],
    ['validation', 'Validation', [['open', 'Errors or warnings'], ['errors', 'Errors'], ['warnings', 'Warnings'], ['pass', 'Pass'], ['not_run', 'Not run']]],
    ['authority', 'Carrier authority', [['active', 'Active'], ['inactive', 'Inactive'], ['out_of_service', 'Out of service'], ['not_found', 'Not found'], ['unable_to_verify', 'Unable to verify'], ['not_checked', 'Not checked']]],
]

export default function Filters({ applied, onApply }: { applied: Params; onApply: (filters: Params) => void }) {
    const [draft, setDraft] = useState<Params>(applied)
    useEffect(() => setDraft(applied), [JSON.stringify(applied)])
    const set = (key: string, value: string) => setDraft((current) => ({ ...current, [key]: value }))

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault()
                onApply(draft)
            }}
        >
            <div className="cd-filters">
                {TEXT.map(([key, label, type]) => (
                    <label key={key}>
                        {label}
                        <input type={type} value={draft[key] || ''} onChange={(e) => set(key, e.target.value)} />
                    </label>
                ))}
                {CHOICES.map(([key, label, options]) => (
                    <label key={key}>
                        {label}
                        <select value={draft[key] || ''} onChange={(e) => set(key, e.target.value)}>
                            <option value="">Any</option>
                            {options.map(([value, text]) => (
                                <option key={value} value={value}>
                                    {text}
                                </option>
                            ))}
                        </select>
                    </label>
                ))}
            </div>
            <div className="cd-row" style={{ marginTop: '0.75rem' }}>
                {/* The hidden submit makes Enter work; the visible button is a web component. */}
                <button type="submit" hidden />
                <Button label="Search" variant="primary" onClicked={() => onApply(draft)} />
                <Button label="Clear" onClicked={() => onApply({})} />
            </div>
        </form>
    )
}
