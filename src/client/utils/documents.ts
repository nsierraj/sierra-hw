export interface Attachment {
    sys_id: string
    file_name: string
    table_sys_id: string
}

/** For each finalized or voided BOL, the PDF that matches its status. Drafts have none. */
export function pickDocuments(
    bols: { sysId: string; number: string; status: string }[],
    attachments: Attachment[]
): { [bolId: string]: string } {
    const out: { [bolId: string]: string } = {}
    bols.forEach((bol) => {
        if (bol.status === 'draft') return
        const name = bol.status === 'voided' ? `${bol.number}-VOID` : bol.number
        const match = attachments.find(
            (file) => file.table_sys_id === bol.sysId && file.file_name.replace(/\.pdf$/i, '') === name
        )
        if (match) out[bol.sysId] = match.sys_id
    })
    return out
}
