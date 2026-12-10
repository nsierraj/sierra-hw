import React, { useEffect } from 'react'
import { useRecord } from '@servicenow/react-components'
import { RecordProvider } from '@servicenow/react-components/RecordContext'
import { FormActionBar } from '@servicenow/react-components/FormActionBar'
import { FormColumnLayout } from '@servicenow/react-components/FormColumnLayout'
import { Button } from '@servicenow/react-components/Button'
import DirtyWatcher from '../components/dirty-watcher'
import { Panel } from '../components/ui'
import type { ViewProps } from '../app'

/** Fills the parent reference on a new line if the form did not take it from the query. */
function ParentDefault({ bolId }: { bolId: string }) {
    const { form } = useRecord()
    useEffect(() => {
        if (form.gForm && !form.isLoading && !form.gForm.getValue('bol')) form.gForm.setValue('bol', bolId)
    }, [form.gForm, form.isLoading])
    return null
}

export default function LineEdit({ params, navigate, setDirty }: ViewProps) {
    const isNew = params.id === '-1'
    const back = () => navigate('bol', { id: params.bol })
    return (
        <Panel title={isNew ? 'New line item' : 'Edit line item'}>
            <Button label="Back to BOL" icon="arrow-left-outline" onClicked={back} />
            <RecordProvider
                table="x_8897_hello_world_bol_line"
                sysId={params.id}
                query={isNew ? `bol=${params.bol}` : undefined}
                isReadOnly={false}
                onFormSubmitCompleted={(event: any) => {
                    if (event.detail?.payload?.status === 'failure') return
                    setDirty(false)
                    navigate('bol', { id: params.bol }, true)
                }}
            >
                <DirtyWatcher onDirty={setDirty} />
                {isNew && <ParentDefault bolId={params.bol} />}
                <div style={{ width: '100%' }}>
                    <FormActionBar />
                </div>
                <FormColumnLayout />
            </RecordProvider>
        </Panel>
    )
}
