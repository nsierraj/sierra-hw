// Code 128 module widths for values 0-106 (bar, space, bar, ...). 106 is stop.
const PATTERNS = [
    '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
    '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
    '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
    '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
    '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
    '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
    '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
    '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
    '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
    '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
    '114131', '311141', '411131', '211412', '211214', '211232', '2331112',
]

const START_B = 104
const STOP = 106

/** Symbol values for a Code 128 set B barcode, including start, checksum and stop. */
export function code128Values(text: string): number[] {
    const values = [START_B]
    for (let i = 0; i < text.length; i++) {
        const code = text.charCodeAt(i)
        if (code >= 32 && code <= 126) values.push(code - 32)
    }
    let checksum = START_B
    for (let i = 1; i < values.length; i++) checksum += values[i] * i
    values.push(checksum % 103, STOP)
    return values
}

/** Alternating bar and space widths in modules, starting with a bar. */
export function code128Widths(text: string): number[] {
    return code128Values(text)
        .map((value) => PATTERNS[value])
        .join('')
        .split('')
        .map(Number)
}

/**
 * The barcode as a one-row table of colored cells. Plain HTML is used because
 * image and SVG support in the platform PDF converter cannot be assumed.
 */
export function barcodeHtml(text: string, moduleWidth = 1.4, height = 40): string {
    const quiet = `<td style="width:${moduleWidth * 10}px;padding:0;background-color:#ffffff"></td>`
    const cells = code128Widths(text)
        .map((width, index) => {
            const color = index % 2 === 0 ? '#000000' : '#ffffff'
            const px = Math.round(width * moduleWidth * 100) / 100
            return `<td style="width:${px}px;height:${height}px;padding:0;background-color:${color}"></td>`
        })
        .join('')
    return `<table style="border-collapse:collapse;border-spacing:0"><tr>${quiet}${cells}${quiet}</tr></table>`
}
