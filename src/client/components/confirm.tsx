import React from 'react'
import { Modal } from '@servicenow/react-components/Modal'

interface Props {
    title: string
    confirmLabel: string
    destructive?: boolean
    onConfirm: () => void
    onCancel: () => void
    children: React.ReactNode
}

export default function Confirm({ title, confirmLabel, destructive, onConfirm, onCancel, children }: Props) {
    return (
        <Modal
            opened
            size="md"
            headerLabel={title}
            footerActions={[
                { label: 'Cancel', variant: 'secondary' },
                { label: confirmLabel, variant: destructive ? 'primary-negative' : 'primary' },
            ]}
            onOpenedSet={onCancel}
            onFooterActionClicked={(event: any) =>
                event.detail.payload.action.label === confirmLabel ? onConfirm() : onCancel()
            }
        >
            <div>{children}</div>
        </Modal>
    )
}
