import React from 'react'
import { RecordProvider } from '@servicenow/react-components/RecordContext'
import { FormActionBar } from '@servicenow/react-components/FormActionBar'
import { FormColumnLayout } from '@servicenow/react-components/FormColumnLayout'
import DirtyWatcher from './dirty-watcher'

interface Props {
    table: string
    sysId: string
    readOnly: boolean
    query?: string
    onDirty: (dirty: boolean) => void
    onSaved: (sysId: string) => void
}

/** A platform record form with its save actions and unsaved-change tracking. */
export default function RecordForm({ table, sysId, readOnly, query, onDirty, onSaved }: Props) {
    return (
        <RecordProvider
            table={table}
            sysId={sysId}
            query={query}
            isReadOnly={readOnly}
            onFormSubmitCompleted={(event: any) => {
                const payload = event.detail?.payload
                if (!payload || payload.status === 'failure') return
                onDirty(false)
                onSaved(payload.sysId || sysId)
            }}
        >
            <DirtyWatcher onDirty={onDirty} />
            {!readOnly && (
                <div style={{ width: '100%' }}>
                    <FormActionBar />
                </div>
            )}
            <FormColumnLayout />
        </RecordProvider>
    )
}
