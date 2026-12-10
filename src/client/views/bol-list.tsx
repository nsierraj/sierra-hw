import React from 'react'
import { Button } from '@servicenow/react-components/Button'
import Filters from '../components/filters'
import { Chip, Loading, Message, Panel } from '../components/ui'
import { api } from '../services/api'
import { useLoad } from '../services/use-load'
import { buildListQuery } from '../utils/list-query'
import type { ViewProps } from '../app'

const PAGE = 20
const HEADINGS = ['BOL', 'PRO', 'Shipper', 'Consignee', 'Carrier', 'Ship date', 'Status', 'Validation', 'Authority', 'PDF']

export default function BolList({ params, navigate }: ViewProps) {
    const offset = Number(params.offset || 0)
    const query = buildListQuery(params)
    const { data, error } = useLoad(() => api.listBols(query, offset, PAGE), `${query}:${offset}`)
    const { offset: _offset, ...filters } = params
    const page = (to: number) => navigate('list', { ...filters, offset: to > 0 ? String(to) : '' })

    return (
        <>
            <Panel title="Bills of Lading">
                <Filters applied={filters} onApply={(next) => navigate('list', next)} />
            </Panel>
            <Message text={error} />
            <Panel>
                {!data ? (
                    <Loading />
                ) : (
                    <>
                        <div className="cd-scroll">
                            <table className="cd-table">
                                <thead>
                                    <tr>
                                        {HEADINGS.map((heading) => (
                                            <th key={heading}>{heading}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.rows.map((row) => (
                                        <tr key={row.sys_id.value}>
                                            <td>
                                                <button className="cd-link" onClick={() => navigate('bol', { id: row.sys_id.value })}>
                                                    {row.number.display_value}
                                                </button>
                                            </td>
                                            <td>{row.pro_number.display_value}</td>
                                            <td>{row.shipper_name.display_value}</td>
                                            <td>{row.consignee_name.display_value}</td>
                                            <td>{row.carrier_name.display_value}</td>
                                            <td>{row.ship_date.display_value}</td>
                                            <td><Chip value={row.status.value} /></td>
                                            <td><Chip value={row.validation_status.value} /></td>
                                            <td><Chip value={row.carrier_authority_status.value} /></td>
                                            <td>
                                                {data.documents[row.sys_id.value] && (
                                                    <a className="cd-link" href={`/sys_attachment.do?sys_id=${data.documents[row.sys_id.value]}`}>
                                                        Download
                                                    </a>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {data.rows.length === 0 && <p className="cd-muted">No Bills of Lading match these filters.</p>}
                        <div className="cd-row" style={{ marginTop: '0.75rem' }}>
                            <Button label="Previous" disabled={offset === 0} onClicked={() => page(offset - PAGE)} />
                            <Button label="Next" disabled={offset + PAGE >= data.total} onClicked={() => page(offset + PAGE)} />
                            <span className="cd-muted">{data.total} total</span>
                        </div>
                    </>
                )}
            </Panel>
        </>
    )
}
