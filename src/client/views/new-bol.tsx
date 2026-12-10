import React from 'react'
import RecordForm from '../components/record-form'
import { Panel } from '../components/ui'
import type { ViewProps } from '../app'

export default function NewBol({ navigate, setDirty }: ViewProps) {
    return (
        <Panel title="New Bill of Lading">
            <p className="cd-muted">Save the header first, then add line items.</p>
            <RecordForm
                table="x_8897_hello_world_bol"
                sysId="-1"
                readOnly={false}
                onDirty={setDirty}
                onSaved={(sysId) => navigate('bol', { id: sysId }, true)}
            />
        </Panel>
    )
}
