import type { ClassBand, Line } from './types.ts'

const CUBIC_INCHES_PER_CUBIC_FOOT = 1728

/**
 * Pounds per cubic foot for a line. Dimensions are per handling unit and the
 * weight is the line total, so the cube is multiplied by the handling units.
 */
export function density(line: Line): number | null {
    const units = line.handlingUnitQty > 0 ? line.handlingUnitQty : 1
    const cubicInches = line.length * line.width * line.height * units
    if (!(cubicInches > 0) || !(line.weight > 0)) return null
    return Math.round((line.weight / (cubicInches / CUBIC_INCHES_PER_CUBIC_FOOT)) * 100) / 100
}

/** Bands include their minimum and exclude their maximum. */
export function suggestClass(value: number | null, bands: ClassBand[]): string | null {
    if (value === null) return null
    for (let i = 0; i < bands.length; i++) {
        const { minDensity, maxDensity, classValue } = bands[i]
        if (minDensity === null && maxDensity === null) continue
        if (value >= (minDensity ?? 0) && (maxDensity === null || value < maxDensity)) return classValue
    }
    return null
}

export function totals(lines: Line[]): { handlingUnits: number; packages: number; weight: number } {
    let handlingUnits = 0
    let packages = 0
    let weight = 0
    for (let i = 0; i < lines.length; i++) {
        handlingUnits += lines[i].handlingUnitQty || 0
        packages += lines[i].packageQty || 0
        weight += lines[i].weight || 0
    }
    return { handlingUnits, packages, weight: Math.round(weight * 100) / 100 }
}
