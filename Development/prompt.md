Prompt 1: Setup Database Tables (Supabase SQL)
Create Supabase SQL migration for Single License Generator project.

Database naming conventions:
- Lookup tables: lt_[name]_[shortcode] (e.g., lt_phase_phs)
- Data tables: dt_[name]_[shortcode] (e.g., dt_license_lcns)
- History tables: ht_[name]_[shortcode] (e.g., ht_activity_logs_aclg)
- Primary key: [shortcode]_id
- Foreign keys: [shortcode]_[fk_shortcode]_id
- All tables have: created_at, updated_at (except history tables only have created_at)

Tables needed:

1. lt_state_stt
   - stt_id (PK, uuid, default gen_random_uuid())
   - stt_code (varchar, unique) - e.g., "SGR", "KUL", "PNG"
   - stt_name (varchar) - e.g., "Selangor", "Kuala Lumpur"
   - stt_is_active (boolean, default true)
   - created_at, updated_at

2. lt_phase_phs
   - phs_id (PK, uuid)
   - phs_code (varchar, unique) - e.g., "healing", "chasing", "situationship"
   - phs_name (varchar) - e.g., "Healing Arc", "In Pursuit"
   - phs_description (text) - e.g., "Currently in my healing era 🧘"
   - phs_is_active (boolean, default true)
   - created_at, updated_at

3. lt_general_status_gsts
   - gsts_id (PK, uuid)
   - gsts_code (varchar, unique) - "active", "expired", "renewed"
   - gsts_name (varchar)
   - gsts_is_active (boolean, default true)
   - created_at, updated_at

4. dt_license_lcns
   - lcns_id (PK, uuid)
   - lcns_number (varchar, unique) - format: "SGR-2025-0001"
   - lcns_name (varchar, not null)
   - lcns_photo_url (text, nullable)
   - lcns_single_since (date, not null)
   - lcns_phs_id (FK -> lt_phase_phs)
   - lcns_stt_id (FK -> lt_state_stt)
   - lcns_title (varchar) - calculated: "Junior Single", "Album", etc.
   - lcns_issued_at (timestamp)
   - lcns_expires_at (timestamp) - 1 year from issued
   - lcns_gsts_id (FK -> lt_general_status_gsts)
   - created_at, updated_at

5. dt_license_extras_lcex
   - lcex_id (PK, uuid)
   - lcex_lcns_id (FK -> dt_license_lcns, unique) - 1:1 relationship
   - lcex_situationships_count (int, nullable)
   - lcex_dating_apps_count (int, nullable)
   - lcex_ghosted_count (int, nullable)
   - lcex_self_focus_count (int, nullable)
   - lcex_bonus_titles (jsonb, nullable)
   - created_at, updated_at

6. ht_activity_logs_aclg
   - aclg_id (PK, uuid)
   - aclg_lcns_id (FK -> dt_license_lcns, nullable)
   - aclg_action (varchar) - "created", "renewed", "viewed", "downloaded"
   - aclg_ip_address (varchar, nullable)
   - aclg_user_agent (text, nullable)
   - aclg_metadata (jsonb, nullable)
   - created_at (only)

Also create:
- Function to auto-generate license number: generate_license_number(state_code varchar, year int)
- Seed data for lt_state_stt (Malaysian states)
- Seed data for lt_phase_phs (all phases)
- Seed data for lt_general_status_gsts (active, expired, renewed)
- Create Supabase storage bucket "license-photos"

License number format: {STATE_CODE}-{YEAR}-{INCREMENT_PER_STATE_PER_YEAR}
Example: SGR-2025-0001, SGR-2025-0002, KUL-2025-0001

Prompt 2: Create Models (Zod Schemas)
Create Zod models for Single License module in existing Express project.

File: src/api/license/LicenseModel.ts

Follow existing project patterns:
- Use @asteasolutions/zod-to-openapi
- extendZodWithOpenApi(z)
- Export schemas and types

Schemas needed:

1. LicenseSchema - full license object (for responses)
2. CreateLicenseInputSchema - for POST /register
   - name (string, required)
   - single_since (string/date, required)
   - phase_id (uuid, required)
   - state_id (uuid, required)
   - photo (file upload, optional)

3. RenewLicenseInputSchema - for PUT /renew/:licenseNumber
   - phase_id (uuid, optional - can update phase)

4. UpdateExtrasInputSchema - for PUT /extras/:licenseNumber
   - situationships_count (number, optional)
   - dating_apps_count (number, optional)
   - ghosted_count (number, optional)
   - self_focus_count (number, optional)

5. GetLicenseSchema - params validation for :licenseNumber

6. LicenseResponseSchema - API response wrapper

7. StateSchema, PhaseSchema, StatusSchema - for lookup data

Also export TypeScript types using z.infer<>

Prompt 3: Create Repository
Create repository for Single License module.

File: src/api/license/LicenseRepository.ts

Using Supabase client (already configured in project).

Methods needed:

1. findByLicenseNumber(licenseNumber: string) - get license with joins to phase, state, status
2. findById(id: string)
3. create(data: CreateLicenseInput) - insert license, auto-generate license number
4. update(id: string, data: Partial<License>)
5. updateExtras(licenseId: string, data: UpdateExtrasInput) - upsert extras
6. getExtras(licenseId: string)
7. generateLicenseNumber(stateId: string) - call Supabase function or handle increment
8. uploadPhoto(file: Buffer, filename: string) - upload to Supabase storage
9. logActivity(data: ActivityLog) - insert to ht_activity_logs_aclg

Lookup repositories (can be separate file or same):
10. getAllStates()
11. getAllPhases()
12. getStatusByCode(code: string)

Follow existing repository patterns in the project.

Prompt 4: Create Service
Create service for Single License module.

File: src/api/license/LicenseService.ts

Follow existing service patterns with ServiceResponse.

Methods needed:

1. register(input: CreateLicenseInput, file?: Express.Multer.File)
   - Upload photo if provided
   - Calculate title based on single_since duration
   - Generate license number (STATE-YEAR-INCREMENT per state)
   - Set issued_at = now, expires_at = +1 year
   - Set status = "active"
   - Log activity "created"
   - Return created license

2. renew(licenseNumber: string, input?: RenewLicenseInput)
   - Find existing license
   - Update phase if provided
   - Recalculate title
   - Update expires_at = +1 year from now
   - Update status = "renewed" (or keep active?)
   - Log activity "renewed"
   - Return updated license

3. updateExtras(licenseNumber: string, input: UpdateExtrasInput)
   - Find license
   - Upsert extras
   - Calculate bonus_titles based on counts
   - Log activity if needed
   - Return updated extras

4. getByLicenseNumber(licenseNumber: string, logView: boolean = true)
   - Get license with all relations
   - Get extras if exists
   - Log activity "viewed" if logView=true
   - Return full license data

5. calculateTitle(singleSince: Date): string
   - < 6 months = "Newly Released"
   - 6mo - 1 year = "Junior Single"
   - 1 - 2 years = "Certified Single"
   - 2 - 3 years = "Senior Single"
   - 3 - 5 years = "Single Veteran"
   - 5 - 10 years = "Legendary Album 💿"
   - 10+ years = "Single Sage ✨"

6. calculateBonusTitles(extras: LicenseExtras): string[]
   - situationships >= 5 = "Professional Situationshipper"
   - dating_apps >= 5 = "App Archaeologist"
   - ghosted >= 3 = "Phantom Zone Survivor"
   - self_focus >= 10 = "Self-Growth Guru"

Helper for lookups:
7. getStates()
8. getPhases()

Prompt 5: Create Controller
Create controller for Single License module.

File: src/api/license/LicenseController.ts

Follow existing controller patterns using handleServiceResponse.

Methods:

1. register: RequestHandler
   - Extract body + file from req
   - Call licenseService.register()
   - Return 201 on success

2. renew: RequestHandler
   - Extract licenseNumber from params
   - Extract body
   - Call licenseService.renew()

3. updateExtras: RequestHandler
   - Extract licenseNumber from params
   - Extract body
   - Call licenseService.updateExtras()

4. getByLicenseNumber: RequestHandler
   - Extract licenseNumber from params
   - Call licenseService.getByLicenseNumber()

5. getStates: RequestHandler
   - Call licenseService.getStates()

6. getPhases: RequestHandler
   - Call licenseService.getPhases()

Export as: export const licenseController = new LicenseController();

Prompt 6: Create Router with OpenAPI
Create router for Single License module.

File: src/api/license/LicenseRouter.ts

Follow existing router patterns with OpenAPIRegistry.

Endpoints:

1. POST /license/register
   - multipart/form-data (for photo upload)
   - Body: name, single_since, phase_id, state_id, photo (file)
   - Response: 201 with license data

2. PUT /license/renew/:licenseNumber
   - Body: phase_id (optional)
   - Response: 200 with updated license

3. PUT /license/:licenseNumber/extras
   - Body: situationships_count, dating_apps_count, ghosted_count, self_focus_count
   - Response: 200 with extras

4. GET /license/:licenseNumber
   - Response: 200 with full license + extras

5. GET /lookup/states
   - Response: 200 with array of states

6. GET /lookup/phases
   - Response: 200 with array of phases

Register all paths in OpenAPI registry with proper schemas.
Use validateRequest middleware.
Use multer for file upload on register endpoint.

Export: licenseRegistry, licenseRouter

Prompt 7: Register Router in Server
Update server.ts to include the new license routes.

Import licenseRouter and licenseRegistry.
Add to existing router setup:
- app.use("/api/license", licenseRouter)
- Add licenseRegistry to OpenAPI document generator