import { useCallback, useEffect, useRef, useState } from 'react'

/** Loads data when `key` changes, ignoring replies that arrive out of order. */
export function useLoad<T>(load: () => Promise<T>, key: string) {
    const [data, setData] = useState<T | null>(null)
    const [error, setError] = useState('')
    const latest = useRef(0)

    const reload = useCallback(() => {
        const request = ++latest.current
        return load()
            .then((result) => {
                if (request !== latest.current) return
                setData(result)
                setError('')
            })
            .catch((e: Error) => {
                if (request === latest.current) setError(e.message)
            })
    }, [key])

    useEffect(() => {
        reload()
    }, [reload])

    return { data, error, reload }
}
