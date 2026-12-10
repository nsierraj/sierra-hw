export type Params = { [key: string]: string }

export function readRoute(search: string): { view: string; params: Params } {
    const params: Params = {}
    new URLSearchParams(search).forEach((value, key) => {
        params[key] = value
    })
    const view = params.view || 'dashboard'
    delete params.view
    return { view, params }
}

export function routePath(pathname: string, view: string, params: Params = {}): string {
    const search = new URLSearchParams({ view })
    Object.keys(params).forEach((key) => {
        if (params[key]) search.set(key, params[key])
    })
    return `${pathname}?${search.toString()}`
}

/** Updates the address bar and title, including the Polaris frame when there is one. */
export function publishRoute(path: string, title: string, push: boolean): void {
    if (window.self !== window.top) {
        ;(window as any).CustomEvent.fireTop('magellanNavigator.permalink.set', { relativePath: path, title })
    }
    if (push) window.history.pushState({}, '', path)
    document.title = title
}
