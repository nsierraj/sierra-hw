import { Record } from '@servicenow/sdk/core'
import { classx100, classx125, classx150, classx70, classx85 } from './freight-classes.now'

// Demo records only. Companies, addresses and USDOT numbers are fictional, and the carrier
// statuses are sample values rather than real FMCSA answers. Business rules do not run on
// install, so totals and densities are written here.

const bolD1 = Record({
    $id: Now.ID['demo-bol-d1'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol',
    data: {
        number: 'BOL0000901',
        status: 'finalized',
        bol_type: 'vics',
        freight_terms: 'prepaid',
        pro_number: 'PRO0901',
        ship_date: '2026-10-21',
        shipper_name: 'Peachtree Demo Supply',
        shipper_street: '100 Example Way',
        shipper_city: 'Atlanta',
        shipper_state: 'GA',
        shipper_zip: '30303',
        shipper_phone: '(404) 555-0101',
        consignee_name: 'Lakeshore Demo Retail',
        consignee_street: '200 Sample Ave',
        consignee_city: 'Chicago',
        consignee_state: 'IL',
        consignee_zip: '60601',
        consignee_phone: '(312) 555-0102',
        carrier_name: 'Blue Ridge Demo Freight',
        carrier_usdot: '99999901',
        carrier_scac: 'BRDF',
        total_handling_units: 2,
        total_packages: 20,
        total_weight: 1920,
        validation_status: 'pass',
        carrier_authority_status: 'active',
        validation_checked_at: '2026-10-20 15:00:00',
        carrier_checked_at: '2026-10-20 15:00:00',
        finalized_at: '2026-10-20 16:00:00',
    },
})

Record({
    $id: Now.ID['demo-line-d1'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_line',
    data: {
        bol: bolD1,
        line_no: 1,
        description: 'Brass fittings',
        handling_unit_qty: 2,
        handling_unit_type: 'pallet',
        package_qty: 20,
        package_type: 'carton',
        weight: 1920,
        length: 48,
        width: 40,
        height: 48,
        freight_class: classx70,
        density: 18.0,
        suggested_class: '70',
    },
})

Record({
    $id: Now.ID['demo-event-d1-created'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_event',
    data: {
        bol: bolD1,
        bol_number: 'BOL0000901',
        event_type: 'created',
        details: 'Demo record',
    },
})

Record({
    $id: Now.ID['demo-event-d1-finalized'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_event',
    data: {
        bol: bolD1,
        bol_number: 'BOL0000901',
        event_type: 'finalized',
        details: 'Demo record',
    },
})

const bolD2 = Record({
    $id: Now.ID['demo-bol-d2'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol',
    data: {
        number: 'BOL0000902',
        status: 'finalized',
        bol_type: 'vics',
        freight_terms: 'prepaid',
        pro_number: 'PRO0902',
        ship_date: '2026-11-04',
        shipper_name: 'Harbor Demo Foods',
        shipper_street: '400 Test Pier',
        shipper_city: 'Savannah',
        shipper_state: 'GA',
        shipper_zip: '31401',
        shipper_phone: '(912) 555-0104',
        consignee_name: 'Pines Demo Furniture',
        consignee_street: '500 Mock Blvd',
        consignee_city: 'Charlotte',
        consignee_state: 'NC',
        consignee_zip: '28202',
        consignee_phone: '(704) 555-0105',
        carrier_name: 'Blue Ridge Demo Freight',
        carrier_usdot: '99999901',
        carrier_scac: 'BRDF',
        total_handling_units: 4,
        total_packages: 80,
        total_weight: 3200,
        validation_status: 'pass',
        carrier_authority_status: 'active',
        validation_checked_at: '2026-11-03 15:00:00',
        carrier_checked_at: '2026-11-03 15:00:00',
        finalized_at: '2026-11-03 16:00:00',
    },
})

Record({
    $id: Now.ID['demo-line-d2'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_line',
    data: {
        bol: bolD2,
        line_no: 1,
        description: 'Canned goods',
        handling_unit_qty: 4,
        handling_unit_type: 'pallet',
        package_qty: 80,
        package_type: 'carton',
        weight: 3200,
        length: 48,
        width: 40,
        height: 36,
        freight_class: classx85,
        density: 20.0,
        suggested_class: '70',
    },
})

Record({
    $id: Now.ID['demo-event-d2-created'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_event',
    data: {
        bol: bolD2,
        bol_number: 'BOL0000902',
        event_type: 'created',
        details: 'Demo record',
    },
})

Record({
    $id: Now.ID['demo-event-d2-finalized'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_event',
    data: {
        bol: bolD2,
        bol_number: 'BOL0000902',
        event_type: 'finalized',
        details: 'Demo record',
    },
})

const bolD3 = Record({
    $id: Now.ID['demo-bol-d3'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol',
    data: {
        number: 'BOL0000903',
        status: 'finalized',
        bol_type: 'vics',
        freight_terms: 'prepaid',
        pro_number: 'PRO0903',
        ship_date: '2026-11-18',
        shipper_name: 'Mesa Demo Hardware',
        shipper_street: '300 Placeholder Rd',
        shipper_city: 'Phoenix',
        shipper_state: 'AZ',
        shipper_zip: '85004',
        shipper_phone: '(602) 555-0103',
        consignee_name: 'Peachtree Demo Supply',
        consignee_street: '100 Example Way',
        consignee_city: 'Atlanta',
        consignee_state: 'GA',
        consignee_zip: '30303',
        consignee_phone: '(404) 555-0101',
        carrier_name: 'Redline Demo Transport',
        carrier_usdot: '99999902',
        carrier_scac: 'RLDT',
        total_handling_units: 1,
        total_packages: 12,
        total_weight: 960,
        validation_status: 'errors',
        carrier_authority_status: 'out_of_service',
        validation_checked_at: '2026-11-17 15:00:00',
        carrier_checked_at: '2026-11-17 15:00:00',
        finalized_at: '2026-11-17 16:00:00',
    },
})

Record({
    $id: Now.ID['demo-line-d3'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_line',
    data: {
        bol: bolD3,
        line_no: 1,
        description: 'Hand tools',
        handling_unit_qty: 1,
        handling_unit_type: 'pallet',
        package_qty: 12,
        package_type: 'carton',
        weight: 960,
        length: 48,
        width: 40,
        height: 48,
        freight_class: classx70,
        density: 18.0,
        suggested_class: '70',
    },
})

Record({
    $id: Now.ID['demo-event-d3-created'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_event',
    data: {
        bol: bolD3,
        bol_number: 'BOL0000903',
        event_type: 'created',
        details: 'Demo record',
    },
})

Record({
    $id: Now.ID['demo-event-d3-finalized'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_event',
    data: {
        bol: bolD3,
        bol_number: 'BOL0000903',
        event_type: 'finalized',
        details: 'Demo record',
    },
})

Record({
    $id: Now.ID['demo-finding-d3'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_finding',
    data: {
        bol: bolD3,
        rule_code: 'CARRIER_OUT_OF_SERVICE',
        severity: 'error',
        field: 'carrier_usdot',
        message: 'FMCSA reports that USDOT 99999902 is out of service. (sample)',
    },
})

const bolD4 = Record({
    $id: Now.ID['demo-bol-d4'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol',
    data: {
        number: 'BOL0000904',
        status: 'voided',
        bol_type: 'vics',
        freight_terms: 'prepaid',
        pro_number: 'PRO0904',
        ship_date: '2026-11-25',
        shipper_name: 'Lakeshore Demo Retail',
        shipper_street: '200 Sample Ave',
        shipper_city: 'Chicago',
        shipper_state: 'IL',
        shipper_zip: '60601',
        shipper_phone: '(312) 555-0102',
        consignee_name: 'Mesa Demo Hardware',
        consignee_street: '300 Placeholder Rd',
        consignee_city: 'Phoenix',
        consignee_state: 'AZ',
        consignee_zip: '85004',
        consignee_phone: '(602) 555-0103',
        carrier_name: 'Blue Ridge Demo Freight',
        carrier_usdot: '99999901',
        carrier_scac: 'BRDF',
        total_handling_units: 3,
        total_packages: 30,
        total_weight: 1500,
        validation_status: 'pass',
        carrier_authority_status: 'active',
        validation_checked_at: '2026-11-24 15:00:00',
        carrier_checked_at: '2026-11-24 15:00:00',
        finalized_at: '2026-11-24 16:00:00',
        void_reason: 'Wrong consignee dock (demo)',
        voided_at: '2026-11-24 18:00:00',
    },
})

Record({
    $id: Now.ID['demo-line-d4'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_line',
    data: {
        bol: bolD4,
        line_no: 1,
        description: 'Display racks',
        handling_unit_qty: 3,
        handling_unit_type: 'pallet',
        package_qty: 30,
        package_type: 'carton',
        weight: 1500,
        length: 48,
        width: 40,
        height: 48,
        freight_class: classx100,
        density: 9.38,
        suggested_class: '100',
    },
})

Record({
    $id: Now.ID['demo-event-d4-created'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_event',
    data: {
        bol: bolD4,
        bol_number: 'BOL0000904',
        event_type: 'created',
        details: 'Demo record',
    },
})

Record({
    $id: Now.ID['demo-event-d4-finalized'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_event',
    data: {
        bol: bolD4,
        bol_number: 'BOL0000904',
        event_type: 'finalized',
        details: 'Demo record',
    },
})

Record({
    $id: Now.ID['demo-event-d4-voided'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_event',
    data: {
        bol: bolD4,
        bol_number: 'BOL0000904',
        event_type: 'voided',
        details: 'Wrong consignee dock (demo)',
    },
})

const bolD5 = Record({
    $id: Now.ID['demo-bol-d5'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol',
    data: {
        number: 'BOL0000905',
        status: 'finalized',
        bol_type: 'vics',
        freight_terms: 'prepaid',
        pro_number: 'PRO0905',
        ship_date: '2026-12-04',
        shipper_name: 'Pines Demo Furniture',
        shipper_street: '500 Mock Blvd',
        shipper_city: 'Charlotte',
        shipper_state: 'NC',
        shipper_zip: '28202',
        shipper_phone: '(704) 555-0105',
        consignee_name: 'Harbor Demo Foods',
        consignee_street: '400 Test Pier',
        consignee_city: 'Savannah',
        consignee_state: 'GA',
        consignee_zip: '31401',
        consignee_phone: '(912) 555-0104',
        carrier_name: 'Blue Ridge Demo Freight',
        carrier_usdot: '99999901',
        carrier_scac: 'BRDF',
        total_handling_units: 6,
        total_packages: 24,
        total_weight: 2400,
        validation_status: 'pass',
        carrier_authority_status: 'active',
        validation_checked_at: '2026-12-03 15:00:00',
        carrier_checked_at: '2026-12-03 15:00:00',
        finalized_at: '2026-12-03 16:00:00',
    },
})

Record({
    $id: Now.ID['demo-line-d5'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_line',
    data: {
        bol: bolD5,
        line_no: 1,
        description: 'Flat-pack chairs',
        handling_unit_qty: 6,
        handling_unit_type: 'pallet',
        package_qty: 24,
        package_type: 'carton',
        weight: 2400,
        length: 48,
        width: 40,
        height: 48,
        freight_class: classx125,
        density: 7.5,
        suggested_class: '125',
    },
})

Record({
    $id: Now.ID['demo-event-d5-created'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_event',
    data: {
        bol: bolD5,
        bol_number: 'BOL0000905',
        event_type: 'created',
        details: 'Demo record',
    },
})

Record({
    $id: Now.ID['demo-event-d5-finalized'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_event',
    data: {
        bol: bolD5,
        bol_number: 'BOL0000905',
        event_type: 'finalized',
        details: 'Demo record',
    },
})

const bolD6 = Record({
    $id: Now.ID['demo-bol-d6'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol',
    data: {
        number: 'BOL0000906',
        status: 'draft',
        bol_type: 'vics',
        freight_terms: 'prepaid',
        pro_number: 'PRO0906',
        ship_date: '2026-12-18',
        shipper_name: 'Peachtree Demo Supply',
        shipper_street: '100 Example Way',
        shipper_city: 'Atlanta',
        shipper_state: 'GA',
        shipper_zip: '30303',
        shipper_phone: '(404) 555-0101',
        consignee_name: 'Mesa Demo Hardware',
        consignee_street: '300 Placeholder Rd',
        consignee_city: 'Phoenix',
        consignee_state: 'AZ',
        consignee_zip: '85004',
        consignee_phone: '(602) 555-0103',
        carrier_name: 'Graystone Demo Lines',
        carrier_usdot: '99999903',
        carrier_scac: 'GSDL',
        total_handling_units: 2,
        total_packages: 10,
        total_weight: 800,
        validation_status: 'errors',
        carrier_authority_status: 'inactive',
        validation_checked_at: '2026-12-09 15:00:00',
        carrier_checked_at: '2026-12-09 15:00:00',
    },
})

Record({
    $id: Now.ID['demo-line-d6'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_line',
    data: {
        bol: bolD6,
        line_no: 1,
        description: 'Paper rolls',
        handling_unit_qty: 2,
        handling_unit_type: 'pallet',
        package_qty: 10,
        package_type: 'carton',
        weight: 800,
        length: 48,
        width: 40,
        height: 48,
        freight_class: classx125,
        density: 7.5,
        suggested_class: '125',
    },
})

Record({
    $id: Now.ID['demo-event-d6-created'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_event',
    data: {
        bol: bolD6,
        bol_number: 'BOL0000906',
        event_type: 'created',
        details: 'Demo record',
    },
})

Record({
    $id: Now.ID['demo-finding-d6'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_finding',
    data: {
        bol: bolD6,
        rule_code: 'CARRIER_INACTIVE',
        severity: 'error',
        field: 'carrier_usdot',
        message: 'FMCSA reports that USDOT 99999903 is not allowed to operate. (sample)',
    },
})

const bolD7 = Record({
    $id: Now.ID['demo-bol-d7'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol',
    data: {
        number: 'BOL0000907',
        status: 'draft',
        bol_type: 'vics',
        freight_terms: 'prepaid',
        pro_number: 'PRO0907',
        ship_date: '2026-12-21',
        shipper_name: 'Lakeshore Demo Retail',
        shipper_street: '200 Sample Ave',
        shipper_city: 'Chicago',
        shipper_state: 'IL',
        shipper_zip: '60601',
        shipper_phone: '(312) 555-0102',
        consignee_name: 'Harbor Demo Foods',
        consignee_street: '400 Test Pier',
        consignee_city: 'Savannah',
        consignee_state: 'GA',
        consignee_zip: '31401',
        consignee_phone: '(912) 555-0104',
        carrier_name: 'Blue Ridge Demo Freight',
        carrier_usdot: '99999901',
        carrier_scac: 'BRDF',
        total_handling_units: 1,
        total_packages: 8,
        total_weight: 500,
        validation_status: 'not_run',
    },
})

Record({
    $id: Now.ID['demo-line-d7'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_line',
    data: {
        bol: bolD7,
        line_no: 1,
        description: 'Plastic housings',
        handling_unit_qty: 1,
        handling_unit_type: 'pallet',
        package_qty: 8,
        package_type: 'carton',
        weight: 500,
        length: 48,
        width: 40,
        height: 48,
        freight_class: classx150,
        density: 9.38,
        suggested_class: '100',
    },
})

Record({
    $id: Now.ID['demo-event-d7-created'],
    $meta: { installMethod: 'demo' },
    table: 'x_8897_hello_world_bol_event',
    data: {
        bol: bolD7,
        bol_number: 'BOL0000907',
        event_type: 'created',
        details: 'Demo record',
    },
})
