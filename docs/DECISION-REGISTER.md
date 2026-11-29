# Numbered decision register

All entries recorded 2026-11-29. “Adopted foundation” means an implementation
default under the owner's V0.0.0 authorization; it does not mean owner review has
occurred. “Proposed” requires later review. Original boundaries override defaults.

| ID | Status | Decision and rationale | Revisit trigger |
| --- | --- | --- | --- |
| ADR-001 | Required | Independent repo/app/data; no website dependency, Atlas or 2D prototype reuse | Explicit owner scope change |
| ADR-002 | Adopted foundation | npm-workspace monorepo with independent web, server and Godot components; one JS lockfile | Measured build/team friction |
| ADR-003 | Required | Website is primary; server owns rules/permissions/state; Godot owns presentation/input | No client-authority exception without review |
| ADR-004 | Adopted foundation | Godot **4.7.2 Standard stable**, GDScript, Compatibility; matching **4.7.2.stable** templates | Verified stable upgrade with browser regression proof |
| ADR-005 | Adopted foundation | Single-thread Web export baseline avoids cross-origin isolation overhead | Measured profiling proves threads necessary |
| ADR-006 | Adopted foundation | Next **16.4.6**, React/DOM **19.3.1**, Node **24.18.0 LTS**, npm **12.2.1** | Security patch or explicit toolchain review |
| ADR-007 | Adopted foundation | TS **6.0.3** selected within typescript-eslint **8.74.0** support range (<6.1); latest TS 7 excluded | Parser/Next support verified together |
| ADR-008 | Adopted foundation | Strict Zod **4.6.7** source schemas + generated JSON Schema and golden fixtures | GDScript parity experiment in V0.0.1 |
| ADR-009 | Adopted foundation | Minimal Node HTTP + ws **8.23.1**; liveness and compatibility probe only, no game/session state | Approved V0.0.1 transport scope |
| ADR-010 | Adopted foundation | Exact wire-version match; fail closed; semantic versioning and drift check | Reviewed negotiation/migration strategy |
| ADR-011 | Adopted foundation | PostgreSQL **18.7**, pg **8.23.1**; dedicated loopback port/role/db/volume; image digest pinned | Approved nonlocal environment or PG upgrade |
| ADR-012 | Adopted foundation | Append-only numbered SQL with hashes, transaction, advisory lock and identity/read probe | Domain migrations after reviewed data design |
| ADR-013 | Adopted foundation | No root/shared DB URL available to web/server. Missing DB does not block foundation launch | Approved persistent feature |
| ADR-014 | Required | No invented Serrian Tide mechanics/canon; specifications and imports separately reviewed | Reviewed canonical package supplied |
| ADR-015 | Adopted foundation | GLB/glTF runtime portability; original primitive-only placeholder; provenance registry and immutable revision/hash | First approved asset import |
| ADR-016 | Proposed | Same-origin dedicated game HTML iframe with narrow validated postMessage bridge; direct WSS from Godot | V0.0.1 browser integration spike |
| ADR-017 | Proposed | Immutable template revisions, pinned campaign instances, bounded chunk streaming, declarative content vocabulary | Reviewed content model and measured prototype |
| ADR-018 | Proposed | Shared intent authorization pipeline for human, AI and hybrid GOD; AI never bypasses rules | Reviewed AI scope and privacy model |
| ADR-019 | Required | Stylized quality, browser support and ~4 GB integrated-GPU target require measurement | Reference hardware/scene selected |
| ADR-020 | Deferred | Skeleton, body variation, retargeting, textures/LOD budgets, chunk dimensions, physics/tick/prediction rates | Measured technical/visual approvals; no guessed rules |
| ADR-021 | Deferred | Identity provider, invitations, campaign permissions, reconnect security and desktop credentials | Approved session/auth design |
| ADR-022 | Deferred | Hosting, public TLS topology, object storage, backup retention, public licensing | Deployment/legal scope authorized |
| ADR-023 | Required | Complete V0.0.0 only; owner review before V0.0.1 | Explicit owner approval |
| ADR-024 | Adopted foundation | ESLint 9.39.5 retained for declared React/JSX/import plugin compatibility; ESLint 10 excluded despite latest status | Compatible plugin upgrade; upstream ESLint 9 deprecation tracked |

Version verification sources, metadata and constraints are recorded in
TOOLCHAIN.md and toolchain.json. A later patch may supersede a pin; no claim of
future latest/safe status is implied by this dated verification.
