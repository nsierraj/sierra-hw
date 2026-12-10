import React, { useEffect, useRef, useState } from 'react'
import BolActions, { type ActionName } from '../components/bol-actions'
import Events from '../components/events'
import Findings from '../components/findings'
import Lines from '../components/lines'
import RecordForm from '../components/record-form'
import { Chip, Loading, Message, Panel } from '../components/ui'
import { api } from '../services/api'
import { useLoad } from '../services/use-load'
import type { ViewProps } from '../app'

export default function BolView({ params, navigate, dirty, setDirty }: ViewProps) {
    const id = params.id
    const { data: bol, error, reload } = useLoad(() => api.detail(id), id)
    const [busy, setBusy] = useState(false)
    const [actionError, setActionError] = useState('')
    const [notice, setNotice] = useState('')
    const autoValidated = useRef('')

    const run = async (work: () => Promise<unknown>): Promise<boolean> => {
        setBusy(true)
        setActionError('')
        setNotice('')
        try {
            await work()
            return true
        } catch (e) {
            setActionError((e as Error).message)
            return false
        } finally {
            await reload()
            setBusy(false)
        }
    }

    const runAction = (name: ActionName, body?: object) =>
        run(async () => {
            const result = await api.action(id, name, body)
            if (name === 'duplicate' && result.sysId) navigate('bol', { id: result.sysId })
            else setNotice(result.message || '')
        })

    // Validate a draft that was just saved: any edit resets its result to "not run".
    useEffect(() => {
        if (!bol || bol.sysId !== id || bol.status !== 'draft' || bol.validationStatus !== 'not_run') return
        const stamp = `${id}:${bol.events.length}`
        if (autoValidated.current === stamp) return
        autoValidated.current = stamp
        run(() => api.action(id, 'validate'))
    }, [bol])

    if (!bol || bol.sysId !== id) return error ? <Message text={error} /> : <Loading />

    return (
        <>
            <Panel>
                <div className="cd-row cd-spread">
                    <div className="cd-row">
                        <strong>{bol.number}</strong>
                        <Chip value={bol.status} />
                    </div>
                    <BolActions
                        bol={bol}
                        busy={busy}
                        dirty={dirty}
                        onRun={runAction}
                        onPrepareFinalize={() => run(() => api.action(id, 'validate'))}
                    />
                </div>
                {bol.voidReason && <p className="cd-bad">Voided: {bol.voidReason}</p>}
                {bol.pdfs.length > 0 && (
                    <div className="cd-row">
                        <span className="cd-muted">Documents</span>
                        {bol.pdfs.map((pdf) => (
                            <a key={pdf.sysId} className="cd-link" href={`/sys_attachment.do?sys_id=${pdf.sysId}`}>
                                {pdf.fileName}
                            </a>
                        ))}
                    </div>
                )}
            </Panel>
            <Message text={actionError || error} />
            <Message text={notice} tone="cd-good" />
            <Findings bol={bol} busy={busy} />
            <Panel>
                <div className="cd-form">
                <RecordForm
                    key={`${id}-${bol.status}`}
                    table="x_8897_hello_world_bol"
                    sysId={id}
                    readOnly={bol.status !== 'draft'}
                    onDirty={setDirty}
                    onSaved={() => reload()}
                />
                </div>
            </Panel>
            <Lines
                bol={bol}
                onEdit={(lineId) => navigate('line', { bol: id, id: lineId })}
                onDelete={(lineId) => run(() => api.deleteLine(lineId))}
            />
            <Panel title="Audit trail">
                <Events events={bol.events} />
            </Panel>
        </>
    )
}
