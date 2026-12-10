export type Severity = 'error' | 'warning' | 'info'
export type ValidationStatus = 'not_run' | 'pass' | 'warnings' | 'errors'
export type CarrierStatus =
    | 'not_checked'
    | 'active'
    | 'inactive'
    | 'out_of_service'
    | 'not_found'
    | 'unable_to_verify'

export interface Finding {
    ruleCode: string
    severity: Severity
    field: string
    message: string
}

export interface Party {
    name: string
    street: string
    street2: string
    city: string
    state: string
    zip: string
    contact: string
    phone: string
}

export interface Bol {
    number: string
    proNumber: string
    bolType: string
    freightTerms: string
    shipDate: string
    deliveryDate: string
    shipper: Party
    consignee: Party
    billTo: Party
    carrierName: string
    carrierUsdot: string
    carrierMc: string
    carrierScac: string
    specialInstructions: string
    declaredValue: string
}

export interface Line {
    lineNo: number
    handlingUnitQty: number
    handlingUnitType: string
    packageQty: number
    packageType: string
    weight: number
    length: number
    width: number
    height: number
    description: string
    nmfcItem: string
    freightClass: string
}

export interface ClassBand {
    classValue: string
    minDensity: number | null
    maxDensity: number | null
}
