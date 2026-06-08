# AGENTS.md

## 1. Project Context

This repository is for a configurable university teacher workload / performance score assessment system.

The product must support multiple school / college versions. Do not treat any single school as the universal business model. School-specific differences must be expressed through configuration, rule records, workflow records, field mappings, and data-source adapters.

Core business goals:

- yearly teacher workload declaration
- teacher draft, submit, reject, resubmit, approve, archive workflow
- automatic score / workload calculation
- fully configurable calculation rules
- role-based permission and data isolation
- evidence attachment upload and traceability
- review logs, correction logs, and score snapshots
- yearly statistics, rankings, reports, and exports
- support data sources / data storage providers including 轻魔方, Teable, and Supabase

---

## 2. Non-Negotiable Architecture

The backend runtime / orchestration layer is Supabase.

Preferred dependency direction:

```text
Page / Component
  → frontend service / API layer
  → Supabase backend API / Edge Function / RPC
  → provider adapter layer
  → actual data source or data storage
      ├─ 轻魔方 API
      ├─ Teable API
      └─ Supabase Postgres / Storage
```

Hard rules:

- Frontend pages must not directly call 轻魔方, Teable, or low-level Supabase table APIs for business workflows.
- Frontend pages must call business-oriented frontend services only.
- Supabase is the backend boundary for business operations.
- Supabase Edge Functions / RPC / server-side services call 轻魔方 / Teable / Supabase adapters.
- 轻魔方 tokens, Teable tokens, Supabase service role keys, table IDs, form IDs, app IDs, raw field IDs, and provider-specific secrets must never appear in page components.
- Backend APIs should be business-oriented, not raw provider proxy APIs.
- The frontend DTO must remain independent from provider field names.

Good API naming examples:

```text
GET    /functions/v1/applications?year=2026&status=pending
GET    /functions/v1/applications/:id
POST   /functions/v1/applications/:id/save-draft
POST   /functions/v1/applications/:id/submit
POST   /functions/v1/applications/:id/approve
POST   /functions/v1/applications/:id/reject
POST   /functions/v1/calculation/preview
POST   /functions/v1/calculation/submit-snapshot
GET    /functions/v1/standards?school=ustb&year=2026
GET    /functions/v1/rule-configs?school=ustb&year=2026
POST   /functions/v1/attachments
GET    /functions/v1/reports/yearly-summary?year=2026
```

Bad API naming examples:

```text
POST /api/teable/list-records
POST /api/qingmofang/raw-query
GET  /api/supabase/table/applications
POST /api/proxy-provider-request
```

---

## 3. Supabase Backend Positioning

Supabase is the backend control plane, not necessarily the only data source.

Supabase should handle or coordinate:

- authentication / user identity resolution
- role and permission checks
- business APIs through Edge Functions / RPC
- data-source adapter calls
- rule config loading and versioning
- calculation execution or official calculation verification
- workflow transitions
- audit logs and correction logs
- score snapshots
- attachment metadata and storage coordination
- deduplication locks and concurrency-sensitive operations
- report and export generation
- provider sync logs and error normalization

Recommended Supabase responsibilities:

```text
Supabase Auth          → user identity
Supabase Edge Function → business API / provider API caller
Supabase Postgres      → config, rules, snapshots, logs, mappings, optional business data
Supabase Storage       → attachments, export files, evidence files when applicable
Supabase Secrets       → provider tokens and service credentials
```

Do not bypass Supabase for business writes just because direct provider API calls are convenient. Convenience is how systems become noodle soup. Delicious, but hard to maintain.

---

## 4. Data Source / Storage Provider Strategy

The system must support multiple provider modes.

Supported providers:

```ts
type DataProvider = 'qingmofang' | 'teable' | 'supabase'
```

Supported storage modes:

```ts
type StorageMode =
  | 'external_primary'  // 轻魔方 / Teable is the main business data store; Supabase stores config, logs, snapshots, mappings, caches
  | 'supabase_primary'  // Supabase Postgres is the main business data store
  | 'hybrid'            // provider-specific split storage
```

Rules:

- Provider choice must be configurable by school, year, module, or entity when needed.
- Do not hard-code “Teable only”, “轻魔方 only”, or “Supabase only” inside components.
- Supabase should store provider configuration and field mapping metadata.
- Provider-specific raw field names must be translated in the adapter layer.
- Business DTOs must use stable keys such as `applicationId`, `moduleKey`, `fieldKey`, not provider field IDs.
- Provider failures should be normalized into business-readable errors.
- If external providers are the primary store, Supabase should still preserve official snapshots, audit logs, rule versions, and sync logs whenever possible.

Recommended provider config model:

```ts
interface DataSourceConfig {
  id: string
  schoolCode: string
  provider: DataProvider
  storageMode: StorageMode
  entityKey: 'users' | 'applications' | 'standards' | 'attachments' | 'reports' | string
  enabled: boolean
  priority: number
  providerConfigRef: string
  createdAt: string
  updatedAt: string
}
```

Recommended field mapping model:

```ts
interface ExternalFieldMapping {
  id: string
  schoolCode: string
  provider: DataProvider
  entityKey: string
  businessFieldKey: string
  providerTableId?: string
  providerFormId?: string
  providerFieldId?: string
  providerFieldName?: string
  valueTransform?: string
  enabled: boolean
}
```

---

## 5. Config-First Calculation Rule Principle

All calculation rules must be configurable.

This is a hard rule.

Do not hard-code school calculation rules inside:

- Vue components
- page event handlers
- one-off utility functions
- magic constants
- dropdown arrays
- hidden if/else branches

The calculation engine should be driven by configuration records, standard tables, rule definitions, formula templates, and versioned school profiles.

Configurable items must include at least:

- module enable / disable
- submodule enable / disable
- field editability
- score standards
- formula type
- coefficient / rate / multiplier
- cap / upper limit
- floor / lower limit
- deduction rule
- conversion rule
- time discount rule
- highest-only rule
- only-reward-once rule
- cross-indicator deduplication rule
- team allocation rule
- first instructor minimum ratio rule
- cash / workload two-option rule
- academic year / semester / natural year口径
- validation rules
- warning rules
- rule effective year / effective date
- rule version
- school-specific workflow steps

If a rule seems “temporarily fixed”, still place it in config. Temporary hard-code has a magical ability to become ancestral technical debt.

---

## 6. Rule Config Model

Recommended rule config shape:

```ts
type RuleType =
  | 'lookup_standard'
  | 'sum_fields'
  | 'multiply_rate'
  | 'divide_rate'
  | 'cap_max'
  | 'floor_min'
  | 'deduction'
  | 'conversion_ratio'
  | 'time_discount'
  | 'highest_only'
  | 'deduplication'
  | 'only_reward_once'
  | 'team_allocation'
  | 'cash_or_workload_choice'
  | 'validation'
  | 'custom_formula'

interface RuleConfig {
  id: string
  schoolCode: string
  year: number
  moduleKey: string
  submoduleKey?: string
  ruleKey: string
  ruleType: RuleType
  priority: number
  enabled: boolean
  version: string
  effectiveFrom?: string
  effectiveTo?: string
  params: Record<string, unknown>
  description?: string
  createdAt: string
  updatedAt: string
}
```

Example: time discount rule:

```json
{
  "ruleKey": "manual_record_time_discount",
  "ruleType": "time_discount",
  "moduleKey": "research",
  "params": {
    "baseDateField": "publishedAt",
    "compareDateField": "createdAt",
    "levels": [
      { "withinDays": 7, "ratio": 1.0 },
      { "withinDays": 30, "ratio": 0.9 },
      { "withinDays": 90, "ratio": 0.7 },
      { "withinDays": 180, "ratio": 0.5 }
    ],
    "defaultRatio": 0
  }
}
```

Example: first instructor minimum ratio:

```json
{
  "ruleKey": "first_competition_instructor_min_ratio",
  "ruleType": "validation",
  "moduleKey": "student_competition",
  "params": {
    "rankField": "teacherRank",
    "personalScoreField": "personalScore",
    "totalScoreField": "projectTotalScore",
    "condition": { "rankEquals": 1 },
    "minRatio": 0.6,
    "severity": "error"
  }
}
```

Example: public service cap:

```json
{
  "ruleKey": "public_project_failed_cap",
  "ruleType": "cap_max",
  "moduleKey": "public_service",
  "submoduleKey": "failed_project_application",
  "params": {
    "target": "submoduleScore",
    "max": 30
  }
}
```

---

## 7. Calculation Engine Rules

Calculation logic is core domain logic. Treat it like accounting, not like a button click.

Base formula concept:

```text
totalScore = sum(enabled module scores)
```

Average formula concept:

```text
averageScore = totalScore / effectiveWorkMonths
```

Rules:

- Do not calculate official scores directly inside Vue components.
- Components may show live preview, but preview must use the same rule config and calculation service as official calculation.
- Official submit must call Supabase backend calculation / verification before saving snapshot.
- Calculation functions must be deterministic.
- Calculation functions must accept raw data + standards + field config + rule config + school profile.
- Calculation functions must return module scores, item scores, warnings, validation errors, and explanation details.
- Always handle empty, null, invalid, and string-number inputs defensively.
- Use decimal-safe helpers where score precision matters.
- Do not mutate input objects inside calculation functions.
- Rule execution order must be explicit through priority or dependency config.

Recommended input / output:

```ts
interface CalculationInput {
  schoolCode: string
  year: number
  applicationId?: string
  rawData: ApplicationRawData
  standards: ScoreStandards
  fieldConfig: FieldConfig
  ruleConfigs: RuleConfig[]
  schoolProfile: SchoolProfile
}

interface CalculationResult {
  totalScore: number
  moduleScores: Record<string, number>
  submoduleScores?: Record<string, number>
  averageScores?: Record<string, number>
  itemResults: Array<{
    moduleKey: string
    submoduleKey?: string
    itemId?: string
    score: number
    ruleKey?: string
    reason: string
  }>
  warnings: string[]
  errors: string[]
  ruleVersion: string
}
```

---

## 8. Snapshot Rules

Submitting an application must create a stable snapshot.

On submit, Supabase backend should save or coordinate saving:

- raw form data
- calculated result
- item-level calculation explanation
- score standards version
- field config version
- rule config version
- provider data version / remote record IDs when applicable
- submitter
- submit time

Review pages should read the submitted snapshot. They should not recalculate historical submitted records by default.

If standards or rules are changed later:

- new drafts and new submissions may use the new configuration
- already submitted snapshots must remain unchanged
- recalculation of historical records requires explicit admin action
- recalculation must create an audit log and preserve the previous snapshot

---

## 9. Core Business Modules

The system must support these major modules:

1. personal profile / basic information
2. teaching workload
3. research workload
4. teaching research / education reform projects
5. student competition guidance
6. discipline and platform construction
7. public service / social service
8. review workflow
9. standard table management
10. field editability configuration
11. calculation rule configuration
12. yearly dashboard and yearly workspace
13. statistics, ranking, export, and archive

Do not remove or merge modules casually. If a school version does not use one module, disable it through config instead of deleting generic logic.

---

## 10. Roles and Permissions

Common roles:

- `teacher`: fill personal yearly declaration, upload evidence, save draft, submit, view review progress, edit rejected records.
- `reviewer`: review submitted applications, approve or reject, view score details and evidence.
- `center_reviewer`: first-level review for academic organization / center.
- `office_reviewer`: module-level or office-level review for归口 data.
- `college_leader`: final review, view college-level summaries, rankings, reports.
- `admin`: manage users, roles, standards, field config, rule config, workflow config, yearly parameters, provider config.

Permission rules:

- Teachers can only read and edit their own draft or rejected applications.
- Teachers cannot edit pending, approved, archived, or finalized applications.
- Reviewers should not modify teacher raw input unless the school workflow explicitly allows it.
- If reviewers revise fields, every revision must log old value, new value, operator, role, step, and timestamp.
- Admin configuration changes must not silently rewrite submitted score snapshots.
- Provider-level permissions do not replace Supabase business permission checks.

---

## 11. Application Status Model

Use explicit status values. Avoid relying on display text.

Recommended base statuses:

```ts
type ApplicationStatus =
  | 'draft'
  | 'pending'
  | 'rejected'
  | 'approved'
  | 'archived'
```

For multi-level school workflows, use review step fields instead of inventing ambiguous statuses.

```ts
interface ReviewState {
  status: ApplicationStatus
  currentStep: 'teacher' | 'center' | 'office' | 'leader' | 'archive'
  currentReviewerRole?: string
}
```

Base behavior:

| Status | Teacher | Reviewer |
| --- | --- | --- |
| draft | edit, save, submit | no action |
| pending | read only | view, approve, reject |
| rejected | edit, save, resubmit | view |
| approved | read only | read only / next-step review |
| archived | read only | read only |

---

## 12. Yearly Management Rules

The system must be year-aware.

Required behavior:

- Data is organized by natural year unless the school profile says otherwise.
- Landing page should show yearly cards.
- Each yearly card should show filled state, current status, latest calculated result, latest submit/update time.
- Entering a year opens the corresponding yearly workspace.
- Historical years should be viewable.
- Rejected historical records may be editable only when workflow allows it.
- Archived years must not be modified casually.

Do not use global singleton application data without `year`.

---

## 13. Data Collection Rules

The system must support multiple data channels:

1. synchronized platform data
2. provider data from 轻魔方 / Teable / Supabase
3. manual teacher input
4. computed fields

Field source should be explicit:

```ts
type FieldSource = 'synced' | 'provider' | 'manual' | 'computed'
```

Field editability should be configurable:

```ts
type FieldEditMode =
  | 'readonly_synced'
  | 'readonly_provider'
  | 'editable_manual'
  | 'readonly_computed'
```

Rules:

- Synced/provider fields are read-only by default.
- Computed fields are read-only.
- Manual fields are editable only in draft or rejected state.
- Field source and editability must not be inferred only from UI labels.
- A field may be configurable by school, year, module, submodule, and workflow step.

---

## 14. Evidence Attachment Rules

Evidence attachments are part of the business record.

Required behavior:

- Each workload item should be able to bind evidence materials.
- Supported types may include certificates, files, screenshots, contracts, records, and other documents.
- Attachments must be associated with application, module, submodule, and item row.
- Attachment metadata should be stored separately from the business row when possible.
- Do not store large file binary content directly inside application JSON.
- Review pages must be able to view evidence.
- Archived records must preserve attachment links and metadata.

Recommended model:

```ts
interface EvidenceAttachment {
  id: string
  applicationId: string
  moduleKey: string
  submoduleKey?: string
  itemId?: string
  provider?: DataProvider
  fileName: string
  fileUrl: string
  fileType?: string
  uploadedBy: string
  uploadedAt: string
}
```

---

## 15. Deduplication and Lock Rules

Some projects or成果 can appear under multiple indicators but should be counted only once.

Rules:

- Deduplication behavior must be configurable.
- Deduplication keys should prefer stable identifiers such as project number, achievement number, paper identifier, award number, patent number.
- If no stable identifier exists, use a clearly documented fallback.
- Never silently discard duplicate items without showing a warning or explanation.
- Global “only reward once” logic must be implemented in Supabase backend or another transaction-safe backend service.
- Concurrency-sensitive locks must not rely only on frontend checks.

Recommended model:

```ts
interface DeduplicationLock {
  id: string
  schoolCode: string
  year: number
  lockType: 'project' | 'paper' | 'award' | 'patent' | 'custom'
  businessKey: string
  applicationId: string
  itemId: string
  ruleKey: string
  createdAt: string
}
```

---

## 16. Team Allocation Rules

Team成果 may require score allocation.

Rules:

- Allocation behavior must be configurable.
- Store total score and personal score separately.
- Store allocation members when available.
- Do not assume current teacher is always the project owner.
- If a responsible person allocates score, preserve allocation evidence and history.
- Admin changes to project owner or allocation must be logged.
- Validate personal scores according to configured rules.

---

## 17. Review Workflow Rules

Base workflow:

```text
teacher draft
→ submit
→ reviewer / center / office / leader review
→ approve or reject
→ resubmit if rejected
→ archive
```

Multi-level workflow example:

```text
teacher fill
→ center first review
→ office recheck
→ college leader final review
→ yearly archive
```

Rules:

- Workflow steps must be configurable.
- Each transition must create an audit log.
- Reject actions must include a reason.
- Resubmission should preserve previous submit and reject history.
- Approved records should become read-only unless a higher-level review step is still pending.
- Archived records should be immutable except through explicit admin correction flow.
- Module-level review must not break whole-application score consistency.

Recommended audit log:

```ts
interface AuditLog {
  id: string
  applicationId: string
  action:
    | 'save_draft'
    | 'submit'
    | 'approve'
    | 'reject'
    | 'revise'
    | 'archive'
    | 'reopen'
    | 'recalculate'
  operatorId: string
  operatorRole: string
  step?: string
  comment?: string
  diff?: Record<string, { oldValue: unknown; newValue: unknown }>
  createdAt: string
}
```

---

## 18. Frontend Rules

General:

- Do not change existing UI behavior unless explicitly requested.
- Preserve existing layout, style, and interaction semantics.
- Keep page components focused on rendering and user interaction.
- Move data fetching, transformation, and calculation calls into services or domain modules.
- Avoid large “god components”.
- Keep frontend DTO names independent from backend/provider table field names.
- Use stable `moduleKey`, `submoduleKey`, `fieldKey`, and `ruleKey` instead of display names as logic keys.
- Display names should come from config or i18n-like dictionaries.

Component rules:

- A form module should not know raw provider field IDs.
- A table row should have a stable local `itemId`.
- Computed fields should be visually distinguishable and disabled.
- Synced/provider fields should be visually distinguishable and disabled.
- Manual fields should follow status permissions.
- Validation messages should be business-readable.

---

## 19. Supabase Backend / Adapter Rules

Backend APIs must expose business concepts.

Supabase backend responsibilities:

- user and role resolution
- permission checks
- provider adapter calls
- application persistence coordination
- attachment persistence coordination
- workflow transitions
- audit logs
- deduplication locks
- standards versioning
- rule config versioning
- official calculation / verification
- export generation
- error normalization

Adapter responsibilities:

- translate business DTOs to actual provider fields
- hide table IDs, app IDs, form IDs, tokens, and provider-specific field names
- normalize provider responses
- handle retries and provider-specific errors
- record sync logs when appropriate

Provider adapter interface idea:

```ts
interface DataProviderAdapter {
  provider: DataProvider
  getRecord(entityKey: string, id: string): Promise<unknown>
  listRecords(entityKey: string, query: Record<string, unknown>): Promise<unknown[]>
  createRecord(entityKey: string, data: Record<string, unknown>): Promise<unknown>
  updateRecord(entityKey: string, id: string, data: Record<string, unknown>): Promise<unknown>
  uploadFile?(input: UploadInput): Promise<UploadResult>
}
```

Do not leak provider-specific response shape into frontend page components.

---

## 20. Recommended Supabase Data Model

Recommended core tables:

```text
profiles
organizations
user_roles
school_profiles
data_source_configs
external_field_mappings
applications
application_items
score_standards
standard_versions
field_configs
rule_configs
formula_templates
workflow_configs
audit_logs
attachments
deduplication_locks
calculation_snapshots
calculation_runs
provider_sync_logs
report_exports
year_configs
```

`applications` should contain:

- id
- user_id
- school_code
- year
- status
- current_step
- provider
- provider_record_id
- raw_data
- computed_snapshot
- standards_version
- field_config_version
- rule_config_version
- reject_reason
- submitted_at
- approved_at
- archived_at
- created_at
- updated_at

When an external data source is limited, it is acceptable to store nested JSON. The frontend-facing DTO must still remain clean and stable.

---

## 21. Standards Management Rules

The system should support maintaining score standards, such as:

- public affairs standards
- research standards
- teaching standards
- teaching research standards
- student competition standards
- job requirement standards
- journal directory
- school-specific indicator directory

Rules:

- Standards must have versioning or effective year.
- Disable old standards instead of deleting them when historical data may depend on them.
- Standard updates only affect new submissions unless explicit recalculation is requested.
- Dropdown options should come from standards/config, not hard-coded arrays inside components.
- Indicator enable/disable must preserve historical data.
- Standards and rule configs should be managed together, but not mixed into one unclear blob.

---

## 22. Report and Export Rules

Required reporting dimensions may include:

- individual
- department
- college
- semester
- natural year
- academic year
- project level
- project type
- module
- role / job level

Required outputs may include:

- personal yearly total
- department summary
- participation ranking
- full detailed list
- module statistics
- yearly comparison
- Excel export
- PDF export

Rules:

- Report queries should go through Supabase business APIs.
- Export should respect permissions.
- Exported score data should clearly indicate whether it comes from submitted snapshot or live draft calculation.
- Do not calculate official reports from unsaved frontend-only state.

---

## 23. Vibe Coding Task Protocol

When working as an AI coding agent:

1. Read this `AGENTS.md` first.
2. Before editing, explain the plan briefly.
3. Identify whether the task touches UI, frontend service, Supabase backend, provider adapter, calculation, workflow, or config.
4. Prefer small, reviewable changes.
5. Each task should modify at most 3-5 files unless the user approves a larger change.
6. Keep commits logically focused.
7. Do not rewrite unrelated files.
8. Do not rename business keys casually.
9. After editing, summarize changed files and verification steps.
10. If build / lint / typecheck / test commands are unavailable, say so clearly.

Recommended task order:

```text
types / DTO
→ config model
→ frontend service API
→ Supabase backend function / RPC
→ provider adapter
→ domain rule / calculation
→ component integration
→ tests / verification
```

---

## 24. Testing and Verification

For each meaningful change, try to verify:

- typecheck
- lint
- unit tests for calculation rules
- component rendering smoke test
- Supabase function behavior
- provider adapter behavior
- workflow transition behavior
- permission behavior
- build

If commands are unknown, inspect package scripts first.

Recommended frontend commands, if available:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

Recommended backend / Supabase commands, if available:

```bash
npm run test
npm run lint
npm run build
supabase functions serve
supabase db diff
supabase db push
```

Do not claim verification passed unless the command actually ran successfully.

---

## 25. Calculation Test Cases to Preserve

At minimum, calculation tests should cover:

- empty form returns zero or configured default
- total score equals enabled module score sum
- average score divides by effective work months
- synced/provider fields are read-only but still counted
- rejected record can be edited and resubmitted
- approved record is read-only
- standard change does not affect submitted snapshot
- rule config change does not affect submitted snapshot
- public service project declaration cap
- association兼职 highest-only rule
- competition first instructor minimum ratio validation
- teaching activity no-show deduction
- cross-indicator deduplication
- only-reward-once lock
- team allocation
- time discount / time conversion
- cash / workload two-option rule
- disabled indicator cannot be newly selected but historical data remains readable
- provider API failure returns normalized business error

---

## 26. Do Not Do

Do not:

- directly call 轻魔方 / Teable APIs from Vue page components
- expose provider tokens, table IDs, field IDs, app IDs, or form IDs in frontend components
- use Supabase anon client as a shortcut for business workflow writes that require permission checks
- hard-code calculation rules in UI components
- hard-code one school’s score rules into generic components
- recalculate approved historical snapshots silently
- store official calculation only in transient frontend state
- remove audit logs
- allow reviewer edits without diff logs
- delete standards or rule configs used by historical records
- change UI behavior during data-layer refactoring
- make broad rewrites when service extraction is enough
- hide errors by returning fake success
- claim tests passed without running them

---

## 27. Definition of Done

A task is done only when:

- business behavior matches the relevant school workflow
- UI behavior is preserved unless intentionally changed
- frontend data access goes through service/API layers
- business writes go through Supabase backend APIs
- provider access goes through Supabase adapter layer
- calculation rules are config-driven and versioned
- calculation logic is outside page components
- permissions and status restrictions are respected
- submitted snapshots remain stable
- audit logs are created for workflow, reviewer/admin changes, and recalculation
- TypeScript types are updated
- tests or manual verification steps are documented
- known limitations are clearly stated

---

## 28. Default Priority

When requirements conflict, follow this priority:

1. data safety and auditability
2. submitted snapshot correctness
3. permission correctness
4. configurable calculation rules
5. Supabase backend boundary
6. provider adapter isolation
7. school-specific business rules
8. UI behavior preservation
9. code maintainability
10. implementation convenience

When uncertain, choose the safer behavior and leave a clear TODO or ask before making irreversible changes.
