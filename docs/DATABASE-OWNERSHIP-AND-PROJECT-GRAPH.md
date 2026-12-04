# TALQERIN — Database Ownership & Project Graph Foundation

**Audit date:** 4 December 2026  
**Status:** Read-only inventory complete; no database DDL or data changed.

## 1. Executive decision

TALQERIN currently connects to the Supabase project named `yoshlar-ishi` (ref `nnodsqnqsqrmzcycrmpr`). The Yoshlar-Ishi application and TALQERIN therefore share one Postgres database and one remote migration history.

The immediate blocker is migration ownership and history alignment, not a missing Workbench table. Two Git repositories contain different subsets and version/name histories for the same remote database. Running `supabase db push` from the TALQERIN repository alone could replay SQL against objects that already exist.

**Rule for this phase:** no remote DDL, `db push`, or `apply_migration` from the TALQERIN repository until one canonical migration source is established. Continue with schema design and local validation only.

## 2. Read-only findings

### Shared Supabase project
- Project name: `yoshlar-ishi`
- Project ref: `nnodsqnqsqrmzcycrmpr`
- PostgreSQL: 17.11.0.003
- TALQERIN browser client and CI point to this project.
- Remote migration history contains 51 entries and ends with `20261201134829_create_nova_contact_messages`.

### Repository migration inventories
- The `yoshlar-ishi` Git repository contains 43 SQL migration files in its current `main` tree.
- The TALQERIN repository contains two SQL migration files:
  - `202611300001_create_contact_messages.sql`
  - `202612020001_create_talqerin_lab_workspaces.sql`
- The repository inventories and remote migration history do not align one-to-one. Version identifiers and names differ. These repositories cannot be treated as two independent migration authorities for the same database.

### TALQERIN tables present remotely

| Table | Rows | RLS | Finding |
|---|---:|---|---|
| `talqerin_lab_workspaces` | 0 | enabled | owner-scoped; unique owner/project code |
| `talqerin_lab_workspace_versions` | 0 | enabled | owner-scoped snapshots |
| `talqerin_lab_ai_usage` | 0 | enabled | service-role quota accounting |
| `talqerin_lab_inspect_usage` | 0 | enabled | service-role quota accounting |
| `nova_contact_messages` | 0 | enabled | anonymous insert-only contact table |

The Workbench tables have the expected owner foreign keys, constraints, indexes, grants and RLS policies defined by the TALQERIN workspace migration file. However, remote migration history has no matching `202612020001_create_talqerin_lab_workspaces` entry.

The contact table is recorded remotely as `20261201134829_create_nova_contact_messages`, while the TALQERIN repository file uses `202611300001_create_contact_messages`. The live table definition and insert-only policy match the intended contact-table design, but the migration version/name does not match the file in this repository.

This establishes that the live database schema and the TALQERIN repository's migration history are not synchronized. It does **not** prove how every object was originally applied; no assumption is made about Dashboard SQL, another repository or another deployment process.

## 3. Why direct migration is blocked

`CREATE TABLE IF NOT EXISTS` does not make an entire migration replay-safe. A later `CREATE POLICY`, grant, constraint or function statement may still fail or change permissions unexpectedly.

A full schema pull from the shared project could also bring Yoshlar-Ishi tables, functions and policies into the TALQERIN repository, falsely making TALQERIN appear to own objects belonging to another application.

Supabase also changed Data API exposure: new public-schema tables are not automatically exposed. A future migration must explicitly grant only required privileges and enable RLS; table exposure and row access are separate controls.

## 4. Database ownership options

### Option A — Keep the shared project
Designate one repository or a dedicated database-operations repository as the canonical migration owner. It must contain a reconciled history for both applications. TALQERIN-specific migrations are added there only after cross-application review.

Advantages: no immediate data transfer; shared Auth and existing Workbench remain in place.

Costs: the applications remain database-coupled; every migration requires cross-application review and a clear release owner.

### Option B — Give TALQERIN a separate Supabase project
This creates an independent Auth/database boundary and migration history. It also requires a separate-project and billing/capacity review, environment-secret changes, Auth redirect setup, backups and a deliberate data migration. This plan does not create a project or move data.

**Immediate recommendation:** keep the existing connection unchanged while the ownership decision is made. Do not create a second project as part of this stabilization work.

## 5. Reconciliation sequence

1. Freeze remote schema writes from the TALQERIN repository.
2. Export a schema-only inventory of the shared database: tables, indexes, constraints, RLS policies, grants, functions, triggers, Storage policies and migration versions.
3. Compare every remote migration version with both repositories. Compare SQL meaning and resulting objects, not just filenames.
4. Designate one canonical migration repository.
5. Reconcile already-applied changes without replaying their DDL. Preserve live schema and migration records.
6. Rebuild a clean local Supabase environment from the canonical history and verify it reproduces the relevant schema.
7. Add Project Graph only after local migration reset and two-user RLS tests pass.
8. Apply to a development database first. Production changes require a reviewed backup/rollback plan and separate release approval.

TALQERIN's `package.json` and CI do not currently run Supabase CLI migration commands. Before introducing them, pin and verify the CLI version and explicit local/linked target behavior.

## 6. Project Graph: first safe product slice

The first release should be **solo-first**: users create personal projects and attach existing Workbench workspaces. Organization memberships, invitations and shared roles are deferred until the owner-only RLS model has passed isolation tests.

### Proposed tables

| Table | Purpose | Core relationship |
|---|---|---|
| `talqerin_projects` | Title, summary, status, owner and timestamps | `owner_id → auth.users.id` |
| `talqerin_project_workspaces` | Connects a project to an existing Workbench workspace without copying files | project + workspace + same owner |
| `talqerin_activity_events` | Append-only activity timeline | project + actor + same owner |

Do not alter `public.profiles`; it is part of the shared Yoshlar-Ishi application. A separate TALQERIN profile table is not required for this first slice. The Workbench `project_id` is a catalogue code (`001`–`050`), not a Project Graph UUID. Keep it unchanged and use a separate link table.

Initial project statuses: `draft`, `planning`, `active`, `paused`, `completed`, `archived`. These are workflow states, not proof that a project has been independently verified.

### Initial authorization model
- Each project has one immutable `owner_id`.
- SELECT is restricted to `owner_id = auth.uid()`.
- INSERT requires `owner_id = auth.uid()`.
- UPDATE uses both `USING` and `WITH CHECK`, preventing owner reassignment.
- A workspace link must prove that the project and workspace belong to the same authenticated owner.
- Activity events are visible only to the project owner. UPDATE and DELETE are not granted.
- No organization, membership or invitation table is included in this first migration.
- Authorization never depends on user-editable `user_metadata`.
- No broad `SECURITY DEFINER` helper is introduced to work around RLS.

### Grants and RLS
For every new public-schema table:
- explicitly enable RLS;
- grant only required operations to `authenticated`;
- do not grant `anon` by default;
- keep activity-event UPDATE/DELETE unavailable;
- verify Data API exposure separately from row-level policy behavior.

## 7. Required security test matrix

| Scenario | Expected result |
|---|---|
| User A reads their own project | allowed |
| User A reads User B's project | denied / zero rows |
| Anonymous user reads private projects | denied |
| User A inserts a project owned by User B | denied |
| User A changes their project owner to User B | denied |
| User A links User B's workspace to their project | denied |
| User B reads User A's activity events | denied |
| User A updates or deletes an activity event | denied |
| Owner deletes a project | only documented cascade behavior |
| Existing Workbench files and revisions | unchanged |

Use two independent Auth test users. A single-user happy-path test does not prove tenant isolation.

## 8. Current Supabase requirements

The official changelog records:
- CLI v3 changes command defaults and hosted-change confirmation behavior.
- New tables are not automatically exposed through the Data API; this became enforced for all projects on 30 October 2026.

References:
- https://supabase.com/changelog?types=breaking-change
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/reference/cli/supabase-db-pull

## 9. Completion gate

- [ ] One canonical migration owner is agreed.
- [ ] Remote and repository migration histories are reconciled.
- [ ] A local schema restore/reset reproduces the live TALQERIN objects.
- [ ] Existing contact-message and Workbench schemas have regression tests.
- [ ] Two-user RLS tests pass for every new table.
- [ ] Data API grants and RLS policies are reviewed together.
- [ ] Backup and rollback procedure is written and rehearsed.
- [ ] No production migration is included in a code-only PR.

**Current result:** the TALQERIN application and existing Workbench schema remain untouched. Project Graph is defined, but database ownership is a release blocker, not a detail to guess.
