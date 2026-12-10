import React from 'react'

const LABELS: { [value: string]: [string, string] } = {
    draft: ['Draft', 'cd-neutral'],
    finalized: ['Finalized', 'cd-good'],
    voided: ['Voided', 'cd-bad'],
    not_run: ['Not run', 'cd-neutral'],
    pass: ['Pass', 'cd-good'],
    warnings: ['Warnings', 'cd-warn'],
    errors: ['Errors', 'cd-bad'],
    not_checked: ['Not checked', 'cd-neutral'],
    active: ['Active', 'cd-good'],
    inactive: ['Inactive', 'cd-bad'],
    out_of_service: ['Out of service', 'cd-bad'],
    not_found: ['Not found', 'cd-bad'],
    unable_to_verify: ['Unable to verify', 'cd-warn'],
    error: ['Error', 'cd-bad'],
    warning: ['Warning', 'cd-warn'],
    info: ['Info', 'cd-neutral'],
}

export function Chip({ value }: { value: string }) {
    const [label, tone] = LABELS[value] || [value, 'cd-neutral']
    return <span className={`cd-chip ${tone}`}>{label}</span>
}

export function Panel({ title, children }: { title?: string; children: React.ReactNode }) {
    return (
        <section className="cd-panel">
            {title && <h2>{title}</h2>}
            {children}
        </section>
    )
}

export function Message({ text, tone = 'cd-bad' }: { text: string; tone?: string }) {
    if (!text) return null
    return (
        <div className={`cd-message ${tone}`} role={tone === 'cd-bad' ? 'alert' : 'status'}>
            {text}
        </div>
    )
}

export const Loading = () => <p className="cd-muted">Loading…</p>
