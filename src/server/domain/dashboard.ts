const DAY = 24 * 60 * 60 * 1000

function mondayOf(date: string): number {
    const time = Date.parse(`${date}T00:00:00Z`)
    const day = new Date(time).getUTCDay()
    return time - ((day + 6) % 7) * DAY
}

/** Counts of dates (yyyy-mm-dd) in each of the last `weeks` Monday-based weeks, oldest first. */
export function weeklyCounts(dates: string[], today: string, weeks = 8): { weekStart: string; count: number }[] {
    const first = mondayOf(today) - (weeks - 1) * 7 * DAY
    const out: { weekStart: string; count: number }[] = []
    for (let i = 0; i < weeks; i++) {
        out.push({ weekStart: new Date(first + i * 7 * DAY).toISOString().slice(0, 10), count: 0 })
    }
    dates.forEach((date) => {
        const index = Math.round((mondayOf(date) - first) / (7 * DAY))
        if (index >= 0 && index < weeks) out[index].count++
    })
    return out
}

export interface CarrierCheck {
    usdot: string
    name: string
    status: string
}

const BAD = ['inactive', 'out_of_service', 'not_found']

/**
 * Carriers whose most recent check found a problem. `checks` must be ordered
 * newest first; a later "active" result clears an earlier problem.
 */
export function carriersWithIssues(checks: CarrierCheck[]): (CarrierCheck & { bols: number })[] {
    const latest: { [usdot: string]: CarrierCheck & { bols: number } } = {}
    const order: string[] = []
    checks.forEach((check) => {
        if (!check.usdot) return
        if (!latest[check.usdot]) {
            // "unable to verify" says nothing about the carrier, so keep looking for a real answer.
            if (check.status === 'unable_to_verify' || check.status === 'not_checked') return
            latest[check.usdot] = { usdot: check.usdot, name: check.name, status: check.status, bols: 0 }
            order.push(check.usdot)
        }
    })
    checks.forEach((check) => {
        const entry = latest[check.usdot]
        if (entry && BAD.indexOf(check.status) !== -1) entry.bols++
    })
    return order.map((usdot) => latest[usdot]).filter((entry) => BAD.indexOf(entry.status) !== -1)
}
