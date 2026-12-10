import React, { useState } from 'react'
import { Button } from '@servicenow/react-components/Button'
import type { BolDetail } from '../types'
import Confirm from './confirm'

export type ActionName = 'validate' | 'preview' | 'finalize' | 'void' | 'duplicate' | 'pdf'

interface Props {
    bol: BolDetail
    busy: boolean
    dirty: boolean
    /** Validates first, so the finalize dialog lists the current findings. */
    onPrepareFinalize: () => Promise<boolean>
    onRun: (name: ActionName, body?: object) => void
}

export default function BolActions({ bol, busy, dirty, onPrepareFinalize, onRun }: Props) {
    const [dialog, setDialog] = useState<'' | 'finalize' | 'void'>('')
    const [reason, setReason] = useState('')
    const blocked = busy || dirty
    const open = bol.findings.filter((finding) => finding.severity !== 'info')
    const hasPdf = bol.pdfs.some((pdf) => !/-DRAFT(\.pdf)?$/.test(pdf.fileName))
    const hasVoidPdf = bol.pdfs.some((pdf) => /-VOID(\.pdf)?$/.test(pdf.fileName))
    const missingPdf = bol.status === 'voided' ? !hasVoidPdf : bol.status === 'finalized' && !hasPdf
    const close = () => setDialog('')

    return (
        <div className="cd-row">
            {bol.status === 'draft' && (
                <>
                    <Button label="Validate" disabled={blocked} onClicked={() => onRun('validate')} />
                    <Button label="Preview PDF" disabled={blocked} onClicked={() => onRun('preview')} />
                    <Button
                        label="Finalize"
                        variant="primary"
                        disabled={blocked}
                        onClicked={() => onPrepareFinalize().then((ready) => ready && setDialog('finalize'))}
                    />
                </>
            )}
            {bol.status === 'finalized' && (
                <Button label="Void" variant="secondary-negative" disabled={busy} onClicked={() => setDialog('void')} />
            )}
            {bol.status === 'voided' && (
                <Button label="Duplicate as new draft" disabled={busy} onClicked={() => onRun('duplicate')} />
            )}
            {missingPdf && <Button label="Generate PDF" disabled={busy} onClicked={() => onRun('pdf')} />}
            {dirty && <span className="cd-muted">Save your changes to use these actions.</span>}

            {dialog === 'finalize' && (
                <Confirm
                    title={`Finalize ${bol.number}?`}
                    confirmLabel="Finalize"
                    onCancel={close}
                    onConfirm={() => {
                        close()
                        onRun('finalize')
                    }}
                >
                    <p>A finalized BOL cannot be edited. It can only be voided.</p>
                    {open.length > 0 && (
                        <>
                            <p className="cd-bad">These findings are still open:</p>
                            <ul>
                                {open.map((finding, index) => (
                                    <li key={index}>{finding.message}</li>
                                ))}
                            </ul>
                        </>
                    )}
                </Confirm>
            )}
            {dialog === 'void' && (
                <Confirm
                    title={`Void ${bol.number}?`}
                    confirmLabel="Void BOL"
                    destructive
                    onCancel={close}
                    onConfirm={() => {
                        if (!reason.trim()) return
                        close()
                        onRun('void', { reason })
                    }}
                >
                    <label>
                        Reason (required)
                        <textarea
                            className="cd-textarea"
                            maxLength={500}
                            value={reason}
                            onChange={(event) => setReason(event.target.value)}
                        />
                    </label>
                    <p className="cd-muted">The record and its original PDF are kept.</p>
                </Confirm>
            )}
        </div>
    )
}
