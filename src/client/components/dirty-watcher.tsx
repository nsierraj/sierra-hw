import { useEffect } from 'react'
import { useRecord } from '@servicenow/react-components'

/** Reports the record form's unsaved state. Must be rendered inside a RecordProvider. */
export default function DirtyWatcher({ onDirty }: { onDirty: (dirty: boolean) => void }) {
    const { form } = useRecord()
    const dirty = !!form.isDirty

    useEffect(() => {
        onDirty(dirty)
        return () => onDirty(false)
    }, [dirty])

    useEffect(() => {
        if (!dirty) return
        const warn = (event: BeforeUnloadEvent) => {
            event.preventDefault()
            event.returnValue = ''
        }
        window.addEventListener('beforeunload', warn)
        return () => window.removeEventListener('beforeunload', warn)
    }, [dirty])

    return null
}
