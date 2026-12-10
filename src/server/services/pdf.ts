import { gs, GlideSysAttachment } from '@servicenow/glide'
import { PDFGenerationAPI } from '@servicenow/glide/sn_pdfgeneratorutils'
import { renderBolHtml, type Stamp } from '../domain/bol-html.ts'
import { BOL, loadLines, text, toBol } from './records.ts'

export interface PdfFile {
    sysId: string
    fileName: string
    createdOn: string
}

const baseName = (number: string, stamp: Stamp): string => (stamp ? `${number}-${stamp}` : number)

export function listPdfs(bolId: string): PdfFile[] {
    const files: PdfFile[] = []
    const gr: any = new GlideSysAttachment().getAttachments(BOL, bolId)
    while (gr.next()) {
        const fileName = text(gr, 'file_name')
        const isPdf = text(gr, 'content_type') === 'application/pdf' || /\.pdf$/i.test(fileName)
        if (isPdf) {
            files.push({ sysId: String(gr.getUniqueValue()), fileName, createdOn: text(gr, 'sys_created_on') })
        }
    }
    return files
}

export function hasPdf(bol: any, stamp: Stamp): boolean {
    const base = baseName(text(bol, 'number'), stamp)
    return listPdfs(String(bol.getUniqueValue())).some((f) => f.fileName.replace(/\.pdf$/i, '') === base)
}

export function deletePdfs(bol: any, stamp: Stamp): void {
    const base = baseName(text(bol, 'number'), stamp)
    const attachments: any = new GlideSysAttachment()
    listPdfs(String(bol.getUniqueValue()))
        .filter((f) => f.fileName.replace(/\.pdf$/i, '') === base)
        .forEach((f) => attachments.deleteAttachment(f.sysId))
}

/** Renders the BOL and attaches the PDF to its record. Returns false if the converter failed. */
export function generatePdf(bol: any, stamp: Stamp, voidReason = ''): boolean {
    const bolId = String(bol.getUniqueValue())
    const html = renderBolHtml(toBol(bol), loadLines(bolId), stamp, voidReason)
    const page: any = {
        PageSize: 'LETTER',
        GeneratePageNumber: 'true',
        TopOrBottomMargin: '36',
        LeftOrRightMargin: '30',
    }
    try {
        const api: any = new PDFGenerationAPI()
        const name = baseName(text(bol, 'number'), stamp)
        const result: any = api.convertToPDFWithHeaderFooter(html, BOL, bolId, name, page, '', {})
        if (result && String(result.status) === 'success') return true
        gs.error(`PDF generation failed for ${name}: ${result ? String(result.message) : 'no result'}`)
    } catch (e) {
        gs.error(`PDF generation failed for BOL ${bolId}: ${String(e)}`)
    }
    return false
}
