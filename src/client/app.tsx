import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@servicenow/react-components/Button'
import Confirm from './components/confirm'
import { api } from './services/api'
import { useLoad } from './services/use-load'
import { publishRoute, readRoute, routePath, type Params } from './utils/route'
import AuditLog from './views/audit-log'
import BolList from './views/bol-list'
import BolView from './views/bol-view'
import Dashboard from './views/dashboard'
import LineEdit from './views/line-edit'
import NewBol from './views/new-bol'

export interface ViewProps {
    params: Params
    /** `force` skips the unsaved-changes check, for navigation right after a save. */
    navigate: (view: string, params?: Params, force?: boolean) => void
    dirty: boolean
    setDirty: (dirty: boolean) => void
}

const VIEWS: { [view: string]: [string, (props: ViewProps) => React.ReactElement] } = {
    dashboard: ['Dashboard', Dashboard],
    list: ['Bills of Lading', BolList],
    new: ['New Bill of Lading', NewBol],
    bol: ['Bill of Lading', BolView],
    line: ['Line item', LineEdit],
    audit: ['Audit log', AuditLog],
}

export default function App() {
    const [route, setRoute] = useState(() => readRoute(window.location.search))
    const [dirty, setDirtyState] = useState(false)
    const [pending, setPending] = useState<(() => void) | null>(null)
    const dirtyRef = useRef(false)
    const { data: me } = useLoad(api.me, 'me')

    const setDirty = useCallback((value: boolean) => {
        dirtyRef.current = value
        setDirtyState(value)
    }, [])

    const navigate = useCallback((view: string, params: Params = {}, force = false) => {
        const go = () => {
            setDirty(false)
            const title = (VIEWS[view] || VIEWS.dashboard)[0]
            publishRoute(routePath(window.location.pathname, view, params), `${title} · Compliance Docs`, true)
            setRoute({ view, params })
        }
        if (dirtyRef.current && !force) setPending(() => go)
        else go()
    }, [])

    useEffect(() => {
        const back = () => {
            setDirty(false)
            setRoute(readRoute(window.location.search))
        }
        window.addEventListener('popstate', back)
        return () => window.removeEventListener('popstate', back)
    }, [])

    const [, View] = VIEWS[route.view] || VIEWS.dashboard
    const tabs: [string, string][] = [['dashboard', 'Dashboard'], ['list', 'Bills of Lading']]
    if (me?.isAdmin) tabs.push(['audit', 'Audit log'])

    return (
        <>
            <header className="cd-header">
                <h1>Compliance Docs</h1>
                <nav className="cd-row" aria-label="Views">
                    {tabs.map(([view, label]) => (
                        <Button key={view} label={label} variant="tertiary" active={route.view === view} onClicked={() => navigate(view)} />
                    ))}
                    <Button label="New BOL" variant="primary" onClicked={() => navigate('new')} />
                </nav>
            </header>
            <main className="cd-main">
                <View key={`${route.view}:${route.params.id || ''}`} params={route.params} navigate={navigate} dirty={dirty} setDirty={setDirty} />
            </main>
            {pending && (
                <Confirm
                    title="Unsaved changes"
                    confirmLabel="Discard"
                    destructive
                    onCancel={() => setPending(null)}
                    onConfirm={() => {
                        const go = pending
                        setPending(null)
                        go()
                    }}
                >
                    <p>Your changes will be lost if you leave.</p>
                </Confirm>
            )}
        </>
    )
}
