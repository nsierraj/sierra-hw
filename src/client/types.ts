export interface Finding {
    ruleCode: string
    severity: 'error' | 'warning' | 'info'
    field: string
    message: string
}

export interface LineRow {
    sysId: string
    lineNo: number
    description: string
    handlingUnitQty: number
    packageQty: number
    weight: number
    freightClass: string
    density: string
    suggestedClass: string
}

export interface EventRow {
    sysId: string
    bolId: string
    bolNumber: string
    type: string
    user: string
    at: string
    details: string
}

export interface BolDetail {
    sysId: string
    number: string
    status: 'draft' | 'finalized' | 'voided'
    validationStatus: string
    carrierStatus: string
    checkedAt: string
    voidReason: string
    totals: { handlingUnits: string; packages: string; weight: string }
    lines: LineRow[]
    findings: Finding[]
    events: EventRow[]
    pdfs: { sysId: string; fileName: string; createdOn: string }[]
}

export interface Dashboard {
    counts: { draft: number; finalized: number; voided: number }
    open: { total: number; rows: { sysId: string; number: string; carrier: string; validationStatus: string; status: string }[] }
    carriers: { usdot: string; name: string; status: string; bols: number }[]
    weekly: { weekStart: string; count: number }[]
}
