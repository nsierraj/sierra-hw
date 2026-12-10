# PRD: Transportation Compliance & Documentation Manager

| | |
|---|---|
| **Status** | Draft v1 |
| **Date** | 2026-12-10 |
| **Owner** | Amado Sierra |
| **Platform** | ServiceNow scoped app `x_8897_hello_world` (Fluent SDK 4.14.0), React 18.2 UI Page |
| **Release in scope** | Release 1 (R1): US domestic truck Bill of Lading |

---

## 1. Overview

### 1.1 Problem
Shippers who move freight by truck produce a Bill of Lading (BOL) for every shipment. Most BOLs are still made in spreadsheets or carrier portals, so they are inconsistent and the compliance evidence is scattered. Typical mistakes are missing fields, invalid freight classes, and tendering to carriers whose operating authority has lapsed. These mistakes are found late, and nobody can show who created or changed a document, or when.

### 1.2 Product summary
The **Transportation Compliance & Documentation Manager** is a React app that runs inside ServiceNow. Logistics coordinators use it to:

1. create BOLs through a guided form,
2. validate them in real time (required fields, freight class, and live carrier-authority checks against FMCSA),
3. generate a standard PDF with a barcode, attached to the record, and
4. keep every BOL in one searchable repository with a lifecycle audit trail and a compliance dashboard.

### 1.3 Goal
This is a **learning and portfolio demo**. It should show what a ServiceNow Fluent SDK and React app can do in a believable compliance domain: platform tables, ACLs, an outbound REST integration, server-side logic, and a polished Horizon-style React UI. Success is judged on the demo (see §11), not on operational KPIs.

---

## 2. From the brief to Release 1

The original brief asked for three capabilities. R1 deliberately narrows each one so it can ship end-to-end. Everything deferred is on the roadmap (§12).

| Brief capability | What R1 delivers | Deferred |
|---|---|---|
| **Automated generation of shipping and customs documentation** | Bill of Lading (VICS-style / straight) for US domestic truck freight: generated from a form, rendered to PDF with a barcode, attached to the record | Customs forms (commercial invoice, packing list, USMCA Certificate of Origin, AES/EEI, ACE e-Manifest, CA/MX documents), other transport modes, document template engine |
| **Centralized repository for compliance records and audit trails** | One BOL repository with search and filters, a compliance dashboard, a lifecycle-event audit log, and void-only retention | Field-level change audit, stored validation evidence snapshots, view/download tracking, compliance reports, bulk export |
| **Real-time validation against regulatory requirements** | Advisory checks: required fields and formats, freight class, and a live FMCSA carrier-authority lookup | Denied-party (CSL) screening, hazmat (49 CFR) validation, blocking rules, approval workflow |

---

## 3. Scope

### 3.1 In scope (R1)
- Mode: **truck only** (LTL and FTL).
- Geography: **US domestic only**. Origin, destination, and all party addresses are US.
- Document: **Bill of Lading**.
- Data entry: **manual** through the app's forms.
- Validation: required fields and formats, freight class, FMCSA carrier authority. **Advisory only.**
- Output: PDF attached to the BOL record, with a barcode or QR code for the BOL and PRO number.
- Repository: list with search and filters, plus a compliance dashboard.
- Audit: lifecycle events.
- Retention: indefinite. Finalized BOLs can be voided but never deleted.
- Roles: Coordinator and Compliance Admin.

### 3.2 Non-goals (R1)
- Canada and Mexico shipments, and any customs or cross-border documents.
- Ocean, air, rail, and intermodal.
- Denied-party screening (Consolidated Screening List).
- Hazardous materials data and validation.
- Blocking validations, approval steps, and e-signatures.
- Field-level audit, validation evidence snapshots, and view/download logging.
- Compliance reports, bulk PDF/ZIP export, and a saved party or carrier address book.
- TMS/ERP integration and CSV import.
- Live regulatory filing of any kind (ACE, ACI, SAT).
- Bilingual document output.

---

## 4. Personas and roles

| Persona | Role (scoped) | Description |
|---|---|---|
| **Logistics Coordinator** | `x_8897_hello_world.coordinator` | Creates, edits, validates, finalizes, and voids BOLs. Generates PDFs. Uses the dashboard and repository daily. |
| **Compliance Admin** | `x_8897_hello_world.admin` (contains coordinator) | Everything a coordinator can do, plus maintaining reference data (freight classes), integration settings, and the BOL PDF layout. Sees every audit event. |

### 4.1 Permissions matrix

| Capability | Coordinator | Compliance Admin |
|---|:-:|:-:|
| Create / edit draft BOL | ✅ | ✅ |
| Run validation | ✅ | ✅ |
| Finalize BOL / generate PDF | ✅ | ✅ |
| Void finalized BOL (reason required) | ✅ | ✅ |
| Delete finalized BOL | ❌ | ❌ |
| Delete draft BOL | *Open question (§13)* | *Open question (§13)* |
| View repository and dashboard | ✅ | ✅ |
| View audit trail on a BOL | ✅ | ✅ |
| View all audit events (global log) | ❌ | ✅ |
| Manage freight class reference data | ❌ | ✅ |
| Manage FMCSA integration settings | ❌ | ✅ |

---

## 5. Functional requirements

### 5.1 User stories
- **US-1** As a coordinator, I can create a BOL from a guided form so that every required field is captured the same way each time.
- **US-2** As a coordinator, I see validation results while I work, so I can fix problems before the shipment is tendered.
- **US-3** As a coordinator, I can check that the carrier's operating authority is active and that it is not out of service before I hand over freight.
- **US-4** As a coordinator, I can finalize a BOL and get a printable PDF with a scannable barcode, stored on the record.
- **US-5** As a coordinator, I can find any BOL by number, party, carrier, date, status, or validation result.
- **US-6** As a coordinator, I can see at a glance how many BOLs are in each state and which have warnings or carrier problems.
- **US-7** As a compliance admin, I can see who created, validated, finalized, or voided any BOL, and when.
- **US-8** As a compliance admin, I can void a wrong finalized BOL with a reason, and the original stays on record.

### 5.2 BOL authoring (FR-1 to FR-6)
- **FR-1** The form captures:
  - **Header:** BOL number (auto-generated, unique), PRO number, ship date, requested delivery date, freight terms (Prepaid / Collect / Third Party), BOL type (VICS / Straight).
  - **Parties:** shipper, consignee, and bill-to (third party). Each has name, street lines, city, state, ZIP, contact name, and phone.
  - **Carrier:** name, USDOT number, MC number (optional), SCAC (optional).
  - **Line items:** one or more, each with handling unit count and type, package count and type, weight (lb), dimensions (L×W×H in, optional), description, NMFC item number (optional, free text), and freight class.
  - **Other:** special instructions and declared value (optional).
- **FR-2** Addresses must be US addresses. The state is a choice list of US states and territories, and the ZIP code must match `#####` or `#####-####`.
- **FR-3** Totals (handling units, packages, weight) are calculated from the line items and are read-only.
- **FR-4** The form tracks unsaved changes and warns before the user leaves (`useRecord().form.isDirty` with a confirmation modal).
- **FR-5** A BOL can only be edited while it is a **Draft**.
- **FR-6** Every BOL has a status:
  - **Draft** can move to **Finalized**.
  - **Finalized** can move to **Voided**, which needs a reason.
  - **Voided** is terminal.

  To correct a finalized BOL, the user voids it and creates a new BOL. A **"Duplicate as new draft"** action copies the voided BOL's data into a new draft.

### 5.3 Validation engine (FR-7 to FR-13)
- **FR-7** Validation runs:
  - on demand ("Validate" button),
  - automatically on save of a draft, and
  - automatically at finalize.
  Field-level checks (format, required) also show inline as the user types.
- **FR-8** Every finding has a **severity** (Error, Warning, or Info), a rule code, a message, and the field it applies to.
- **FR-9** Validation is **advisory only**. No finding blocks save or finalize. When a user finalizes a BOL that has open Errors, the app shows a confirmation dialog listing them, and the finalize event in the audit log records how many open findings there were.
- **FR-10** **Required fields and format rules**, for example:
  - required parties present,
  - at least one line item,
  - weight > 0,
  - valid ZIP and state,
  - ship date not in the past at the time of finalize,
  - USDOT number numeric.
- **FR-11** **Freight class rules:**
  - The class must be one of the standard NMFC classes held in the admin-managed reference table. The seed list is 50, 55, 60, 65, 70, 77.5, 85, 92.5, 100, 110, 125, 150, 175, 200, 250, 300, 400, and 500. *Verify this list against current NMFTA publications before seeding.*
  - When dimensions are entered, the app computes density (lb/ft³) and shows a suggested class as a **Warning** if it differs from the class entered. The density-to-class table is admin-maintained reference data. No paid NMFTA data source is used; the NMFC item number is stored as free text and not validated.
- **FR-12** **Carrier authority check (FMCSA):** look up the carrier by USDOT number and report:
  - whether the carrier is allowed to operate / has active operating authority, and
  - whether it is currently out of service.
  An inactive authority or an out-of-service status is an **Error** finding. A USDOT number that is not found is an **Error**. A timeout, network failure, or missing API key gives a **Warning** with the status **"Unable to verify"**.
- **FR-13** The latest results replace the previous ones on each run. The BOL keeps summary fields (`validation_status`, `carrier_authority_status`, `validation_checked_at`) for filtering and for the dashboard.

### 5.4 Document generation (FR-14 to FR-17)
- **FR-14** Finalizing a BOL generates a **PDF** based on the VICS BOL layout: header, parties, carrier, line-item table with totals, freight terms, special instructions, and signature blocks (print only; no e-signature).
- **FR-15** The PDF carries a **barcode or QR code** that encodes the BOL number, and the PRO number when there is one.
- **FR-16** The PDF is saved as an **attachment** on the BOL record and can be downloaded from the BOL view and the repository list.
- **FR-17** Coordinators can preview a "DRAFT"-watermarked PDF of a draft. When a BOL is voided, the app generates a "VOID"-stamped PDF, and the original PDF stays attached.

### 5.5 Repository (FR-18 to FR-19)
- **FR-18** The list view shows BOL number, PRO number, shipper, consignee, carrier, ship date, status, validation status, and carrier authority status.
- **FR-19** Users can search and filter by BOL number, PRO number, shipper, consignee, carrier (name or USDOT number), ship date range, status, validation status, and carrier authority status. The current filters are kept in the URL so a filtered view can be bookmarked or shared.

### 5.6 Compliance dashboard (FR-20)
- **FR-20** The dashboard shows:
  - counts of BOLs by status (Draft / Finalized / Voided), with each count clickable to a filtered list,
  - the number of BOLs with open Errors or Warnings, and a list of them,
  - **carriers with authority issues**: distinct carriers whose last check was inactive, out of service, or not found, with the number of BOLs affected,
  - finalized BOLs per week for the last 8 weeks, as a simple chart.

### 5.7 Audit trail (FR-21 to FR-23)
- **FR-21** These lifecycle events are recorded: **Created, Edited (saved), Validated, Finalized, PDF generated, Voided, Duplicated**. Each event stores the BOL, event type, user, timestamp, and a short details payload, such as validation summary counts or the void reason.
- **FR-22** Audit events are **append-only**. No role, including admin, can edit or delete them through the app or ACLs.
- **FR-23** The BOL view shows a timeline of its own events. Admins also get a global event log with filters.

### 5.8 Retention (FR-24)
- **FR-24** Finalized and voided BOLs, their line items, attachments, and audit events are kept **indefinitely**. Delete is denied by ACL and by a before-delete business rule as defense in depth.

---

## 6. Data model

All tables use the scope prefix `x_8897_hello_world_`.

| Table | Purpose | Key fields |
|---|---|---|
| `x_8897_hello_world_bol` | BOL header | `number` (auto, e.g. `BOL0001001`), `pro_number`, `bol_type`, `freight_terms`, `ship_date`, `delivery_date`, shipper / consignee / bill-to fields (name, street, city, state, zip, contact, phone), `carrier_name`, `carrier_usdot`, `carrier_mc`, `carrier_scac`, `special_instructions`, `declared_value`, `total_handling_units`, `total_packages`, `total_weight`, `status` (draft / finalized / voided), `void_reason`, `voided_by`, `voided_at`, `finalized_by`, `finalized_at`, `validation_status` (not_run / pass / warnings / errors), `carrier_authority_status` (not_checked / active / inactive / out_of_service / not_found / unable_to_verify), `validation_checked_at` |
| `x_8897_hello_world_bol_line` | Line items | `bol` (ref), `line_no`, `handling_unit_qty`, `handling_unit_type`, `package_qty`, `package_type`, `weight`, `length`, `width`, `height`, `description`, `nmfc_item`, `freight_class` (ref), `density` (calc), `suggested_class` (calc) |
| `x_8897_hello_world_finding` | Latest findings per BOL | `bol` (ref), `rule_code`, `severity`, `field`, `message`, `checked_at` |
| `x_8897_hello_world_bol_event` | Lifecycle audit log (append-only) | `bol` (ref), `event_type`, `user`, `timestamp` (sys_created_on), `details` (JSON string) |
| `x_8897_hello_world_frt_class` | Reference: allowed classes and density bands | `class_value`, `min_density`, `max_density`, `active` |

**System properties**
- `x_8897_hello_world.fmcsa.webkey`: FMCSA API key. Set per instance; **never committed** to the repo. A credential record is an acceptable alternative.
- `x_8897_hello_world.fmcsa.timeout_ms`: default 5000.
- `x_8897_hello_world.fmcsa.enabled`: turns the carrier check on. **Off for the demo** (decided 2026-12-10): carriers show "Not checked" with no finding. When it is on and FMCSA can't be reached or no key is set, the result is "Unable to verify" with a warning.

**Demo data**
- Seed BOLs, line items, and freight classes through `Record()` with `$meta: { installMethod: 'demo' }`. Freight classes are installed normally, since they are reference data.

---

## 7. Integrations

### 7.1 FMCSA carrier lookup (QCMobile API)
- **Purpose:** check carrier operating status by USDOT number (FR-12).
- **Access:** a free FMCSA developer **webKey**, obtained by registering on FMCSA's developer portal. It is needed only when the carrier check is turned on (it is off for the demo).
- **Implementation:** a Fluent `RestMessage` (outbound REST) called from a server module. The webKey is read from the system property at runtime. There is no retry policy, because retries would break the 5-second cap.
- **Contract:** the exact endpoint paths and the response fields that mean "allowed to operate," "out of service," and authority status are ***to be verified against FMCSA's QCMobile developer documentation*** during implementation. This PRD defines the check by what it means (active authority, not out of service), not by field names.
- **Failure handling:** a timeout, non-2xx response, or missing key gives the status "Unable to verify" with a Warning finding. The UI never hangs on FMCSA.
- **Rate limiting:** results are cached per USDOT number for a short time (for example 15 minutes) so repeated validations of the same carrier don't call FMCSA again.

### 7.2 Explicitly not integrated in R1
CSL denied-party API, USITC HTS, ACE, ACI, SAT, NMFTA ClassIT, and TMS/ERP systems.

---

## 8. Technical architecture

### 8.1 Stack
- **Metadata:** Fluent `.now.ts` files in `src/fluent/` (tables, roles, ACLs, business rules, Script Includes, REST message, Scripted REST API, UI Page, application menu and modules, system properties, demo records).
- **UI:** React **18.2.0** UI Page (`UiPage`, `direct: true`) in `src/client/`, built with **`@servicenow/react-components`** for Horizon theming and accessibility.
- **Server logic:** Script Includes and server modules in `src/server/`.

### 8.2 UI Page
- Endpoint: `x_8897_hello_world_compliance.do`. The `x_8897_hello_world_` prefix is required.
- Routing uses URLSearchParams:
  - `?view=dashboard` (default)
  - `?view=list&status=…&carrier=…` (filters live in the URL)
  - `?view=bol&id=<sys_id>` (view/edit)
  - `?view=new`
  - `?view=audit` (admin only)
- Record forms are wrapped in `RecordProvider`, with dirty-state tracking. The repository list uses the Table API so that filters can live in the URL (FR-19), and line items are listed in their own panel.
- Table API calls use `sysparm_display_value=all` and the `X-UserToken: window.g_ck` header.
- The page title updates by context, including detection of the Polaris iframe (`window.self !== window.top`).
- An **Application Menu** ("Compliance Docs") with modules for Dashboard, Bills of Lading, Freight Classes (admin), and Audit Log (admin).

### 8.3 Server
- **Scripted REST API** (`/api/x_8897_hello_world/v1/compliance/…`):
  - `POST /bol/{id}/validate` runs every rule, writes findings and summary fields, and logs an event.
  - `POST /bol/{id}/finalize` validates, sets status, generates the PDF, and logs events.
  - `POST /bol/{id}/void` takes a reason, stamps the PDF, and logs an event.
  - `POST /bol/{id}/duplicate`
  - `GET /dashboard` returns aggregates for FR-20.
- **Server modules:** platform-free rules in `src/server/domain/`, and Glide services (validation, FMCSA client, PDF, audit) in `src/server/services/`.
- **Business rules:**
  - recalculate totals on line-item change,
  - log Created and Edited events,
  - deny edits to non-draft BOLs,
  - deny delete of finalized or voided BOLs,
  - deny update and delete on `bol_event`.
- **ACLs:** role-based CRUD per §4.1. The audit log is read-only for everyone.

### 8.4 Repo conventions
These follow `CLAUDE.md`:
- Use `Now.ID[...]` keys and commit `src/fluent/generated/keys.ts`.
- Use `new GlideDateTime()`.
- Use only Glide APIs that appear in the generated types.
- Run `npm run build` and make sure it passes before `npm run deploy`.
- Make every change on a branch and open a PR.

---

## 9. Non-functional requirements

| Area | Requirement |
|---|---|
| **UX / design** | Native Horizon look through `@servicenow/react-components`. Respects the instance theme and dark mode. Responsive down to tablet width. |
| **Accessibility** | WCAG 2.1 AA: keyboard navigation, labeled fields, validation messages tied to their fields. |
| **Performance** | The validate action returns in ≤ 6 s at p95. FMCSA calls are capped at 5 s, with cached results. The dashboard loads in ≤ 2 s on demo data volumes. |
| **Security** | Scoped roles and ACLs. No secrets in the repo. The FMCSA key is held in a system property or credential. Server endpoints check roles. |
| **Integrity** | The audit log is append-only. Finalized records are immutable apart from void. |
| **Maintainability** | Validation rules are modular. React files stay under about 100 lines each, following the SDK UI Page guidance. |

---

## 10. Regulatory notes

All statements below are ***to verify*** against the primary source before they are used in product copy.

- **Shipping paper retention:** under FMCSA rules (49 CFR Part 379), carriers are commonly cited as having to keep bills of lading for **1 year**. Hazmat shipping papers are commonly cited as **2 years** for offerors and 1 year for carriers (49 CFR 172.201(e)). *Verify.* R1 keeps every record indefinitely, which meets any of these periods.
- **NMFC classification:** NMFTA made significant changes to NMFC classes, including more density-based classification. *Verify the current class list and density bands* before seeding reference data.
- **Disclaimer:** this is a demo application. Its validation results are not legal or regulatory advice.

---

## 11. Success criteria (demo)

1. **End-to-end flow on the dev instance:** create a BOL, see inline validation, validate (the live FMCSA call is switched off for the demo; carrier statuses come from sample data), finalize, download the PDF with a scannable barcode, then see the BOL on the dashboard and its full event timeline.
2. **Void path:** void a finalized BOL with a reason, see the VOID-stamped PDF and the event, and confirm that delete is refused.
3. **Polish:** the UI looks native to Horizon, has no console errors, and handles loading, empty, and error states, including "Not checked" while the carrier check is off.
4. **Build hygiene:** `npm run build` passes with no errors. `keys.ts` is committed. Demo data installs as demo records.
5. **Story:** a 3–5 minute walkthrough script and screenshots in the README.

---

## 12. Roadmap

| Phase | Scope |
|---|---|
| **R1** | US domestic truck BOL; advisory validation (fields, freight class, FMCSA); PDF and barcode; repository, dashboard, lifecycle audit |
| **Phase 2: Cross-border & screening** | Canada and Mexico addresses and cross-border flag; commercial invoice and packing list; USMCA Certificate of Origin; denied-party screening through the Consolidated Screening List API; saved parties and carriers address book; bilingual output (EN/ES, EN/FR) |
| **Phase 3: Compliance depth** | Compliance reports (CSV/PDF); hazmat data and 49 CFR validation; severity-based blocking with logged overrides; approver role and approval workflow; e-signature capture; field-level audit and stored validation evidence snapshots; view/download logging; bulk ZIP export; admin-managed document template engine |
| **Later** | Export filing data (AES/EEI), ACE e-Manifest, ACI, Carta Porte; TMS/ERP and CSV import; other transport modes |

---

## 13. Open questions

### Resolved during implementation
1. **PDF generation:** server-side with PDF Generation Utilities (active on the dev instance).
2. **Barcode:** Code 128, drawn on the server as HTML table cells.
3. **Draft deletion:** drafts can be deleted by coordinators, and the deletion is logged. Finalized and voided BOLs can't be deleted.

### Still open
4. **App identity:** rename the app from "Hello World App" (scope `x_8897_hello_world` stays) to something like "Compliance Docs"? The navigator menu already uses "Compliance Docs".
5. **FMCSA key:** not needed while the carrier check is off. Register for one to turn the check on.
6. **BOL numbering:** is the auto-number format (`BOL` + 7 digits) acceptable, or should it be shipper-prefixed?

### To verify
- Freight density bands come from a secondary source (Freightquote); NMFTA's pages could not be read.
- FMCSA documents the field names but not the JSON layout, so the live response still has to be checked.
