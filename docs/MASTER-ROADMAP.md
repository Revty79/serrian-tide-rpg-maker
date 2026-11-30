# Master roadmap

Current authorization: [V0.0.7](specifications/V0.0.7-REQUEST.md) extends completed
V005/V006 checkpoints to graphical polish, measured optimization and technical
consolidation. The exact V006 baseline is e6aa8c3 / v0.0.6-review. Preserve all
earlier work and approved numbering. Stop after V007 and planning deliverables;
no V008, canonical mechanics, production multiplayer or deployment is authorized.
The [proposed dependency changes](PROPOSED-DEPENDENCY-ROADMAP.md) introduce an early
rules foundation for owner review; they do not renumber or authorize later builds.

Architectural Supplement 001 supplies the revised early sequence. Supplement 003
authorizes unattended completion through **V0.0.4** without an intermediate owner
approval between V0.0.3 and V0.0.4. V0.0.3 is preserved at 735a841/tag v0.0.3-review.
V0.0.4 completed that bounded queue. Its earlier stop was superseded by the
explicit V005 request above. Reversible technical decisions are delegated; art/gameplay,
camera, hardware and production-asset acceptance remain reserved for the owner.
Preserve prior work, standalone boundaries and Supplements 001/002. Later builds
need their own authorization; numbering alone grants none.
Version numbers describe outcomes, not permission, dates or capability claims.
Architectural Supplement 002 adds the required AI milestones and incremental
prerequisites below. It authorizes planning only; the approved hybrid direction,
current graphical review boundary and each later build's approval gate remain in force.

| Milestone | Intended outcome | Gate/dependency |
| --- | --- | --- |
| V0.0.0 | Application architecture, independent repository and development environment, revised for hybrid rendering | Approved for progression; unavailable database/hardware evidence remains explicit |
| V0.0.1 | Browser-based hybrid rendering environment: illustrated assets and 3D geometry inside the website, runtime art revisions, zoom and bounded transport | Implemented for owner review; COMPLETION-V0.0.1.md; no animation/customization system implied |
| V0.0.2 | Detailed environmental rendering and asset foundation | Generic PNG assets/instances, blended repeating terrain, prepared quality variants, bounded chunk loading/cache, panning and independent art/scene updates; technical evidence and owner review in COMPLETION-V0.0.2.md |
| V0.0.3 | Animated 3D character movement | Implemented bounded 53-bone runtime GLBs, idle/walk/run, local movement, follow camera and signed chunk travel; COMPLETION-V0.0.3.md; artistic acceptance pending, no invented RPG movement rules |
| V0.0.4 | Modular character customization and equipment foundation | Implemented under Supplement 003 and the formal request from735a841: adult male/female fit profiles, independent layers/props, shared live rig, strict JSON reconstruction, seven anchors and runtime resource validation; COMPLETION-V0.0.4.md separates technical evidence and pending owner art/gameplay acceptance |
| V0.0.5 | Physical interaction, collision, lighting, depth and canonical integration preparation | Explicitly authorized from55d224c: independent physical definitions, grounded elevation/door/interior/navigation presentation, browser evidence and read-only canonical audit/proposals. No canonical implementation; stop after this checkpoint and V006 recommendation |
| V0.0.6 | Playable demonstration village and animation quality | Bounded three-interior village, licensed retargeted animation/carry, deterministic background actors and browser evidence; owner graphical acceptance pending. See COMPLETION-V0.0.6.md; no mass production/full Creator |
| V0.0.7 | Browser performance and graphical quality validation | Implemented technical checkpoint for owner review; see COMPLETION-V0.0.7.md. Baseline comparisons, bounded texture reads/parallel loading, reusable character/animation refinements, provisional quality profiles, controlled1/2/4/8/12/13/24 local graphical actors, expanded streaming, extended-session and owner-review evidence; no connected-player capacity claim |
| V0.0.8 | Multiplayer demonstration | Reviewed identity/session/permission and synchronization contracts, limited persistence as needed, reconnection and measured load; demo is not production-session acceptance |
| V0.1.0 | Production accounts, campaigns and session foundation | Hardened identity, invitations/readiness, authorization, durable state/reconnect, audit, backup/restore and operational acceptance |

## Required later AI milestones

Intelligent NPCs, autonomous AI GOD and hybrid human/AI GOD operation are core
product requirements. Their use is optional for a campaign: human-led play must
remain available without an AI service. These milestones do not renumber the
approved early sequence or assign the still-unreviewed intervening builds.

| Milestone | Required outcome | Gate/dependency |
| --- | --- | --- |
| V0.11.0 | Intelligent NPCs | Campaign-scoped personality, relationships, schedules, memory and filtered knowledge; navigation/action controls; reviewed machine-readable mechanics; deterministic ordinary behavior with bounded inference for meaningful dialogue and decisions; validated server actions only |
| V0.12.0 | AI GOD and hybrid GOD operation | Explicitly delegated autonomous operation and shared human/AI operation; human GOD intervention, handoff/override and command arbitration; structured quest/adventure/consequence tracking; permission-filtered knowledge, provider limits and audit; human-led fallback without AI |
| V0.13.0 | Persistent living world simulation | Campaign-isolated durable schedules, events and consequences; bounded deterministic simulation with optional selective AI; reviewed pause/resume, offline catch-up, recovery and resource policies; no continuous inference for every NPC |

Detailed V0.11.x, V0.12.x and V0.13.x implementation subversions are **provisional**
until their respective builds are reviewed. Candidate slices are knowledge and
NPC behavior, then delegated/hybrid orchestration, then durable simulation and
recovery. Exact patch numbers, schemas, providers, budgets and scheduling rates
are unassigned; these candidate slices authorize no implementation.

## Incremental AI prerequisites

Introduce these foundations in the earlier feature that needs them, under that
build's approved scope. This is a dependency plan, not an instruction to add AI
services, gameplay commands or persistence to the current graphical preview.

| Prerequisite | Earlier milestone or feature home | Required before AI depends on it |
| --- | --- | --- |
| Versioned authoritative action interfaces | Foundation contract design; reviewed character/action features and V0.0.8 multiplayer | Server checks actor/delegation, campaign instance, version, permissions, applicable mechanics, state preconditions and command identity; accepted/rejected outcomes and retry/idempotency semantics. Current hello/preview controls grant no gameplay authority |
| NPC navigation and character action controls | V0.0.3 presentation/action boundaries and V0.0.5 collision/navigation; server validation before gameplay use | Reusable movement/interaction controls for humans and NPC controllers; validated routes/actions and deterministic execution, without invented Serrian Tide rules |
| Campaign permissions and persistent event history | V0.1.0 accounts/campaigns/session foundation | Instance-scoped grants, durable accepted events and attributable actor/action/consequence records; reviewed recovery and read filtering |
| Structured world and character knowledge | Earlier content foundation, character records and campaign-instance models | Stable entity/content revisions, sources and visibility; authorized facts and viewpoint-specific beliefs/rumors/secrets, with retrieval scoped to the campaign and actor |
| Machine-readable Serrian Tide mechanics | Earlier canonical mechanics/import milestone, before applicable AI actions | Separately supplied and reviewed versioned rules packages executed by the server; no inferred canon or second AI rules engine |
| NPC personality, relationships, schedules and memory | Earlier NPC authoring and persistent campaign models, before V0.11.0 | Explicit instance ownership, provenance and visibility; deterministic schedules/behavior first; memory derived from permitted observations and events |
| Human GOD world intervention interfaces | Earlier human GOD environment and permissioned server commands, before V0.12.0 | Human-led tools work independently; reviewed intervention permissions/mechanics, event history, human override and conflict handling are reused by AI delegation |
| Structured quest, adventure and consequence tracking | Earlier content authoring and persistent campaign workflows, before dependent V0.11.0/V0.12.0 features | Versioned definitions and campaign-instance progress, dependencies and accepted consequences; generated proposals do not become state or established facts until validated |
| Independent local/cloud provider boundary | Design before the first reviewed AI integration | Server-owned adapters, scoped context and structured proposals; configurable budgets/privacy/audit, cancellation and bounded failure; disabled/unavailable provider leaves human-led play usable |

Content, NPC authoring, canonical mechanics and human GOD work retain their
required places among the intervening major objectives. Their exact versions
remain unassigned until review; they must precede the AI features that consume
them. Architecture details and future evidence gates are in
[ARCHITECTURE.md](ARCHITECTURE.md) and
[ACCEPTANCE-CRITERIA.md](ACCEPTANCE-CRITERIA.md).

## Work that begins before dedicated milestones

Security, networking contracts and persistence architecture are foundation concerns.
Retain isolated data ownership, versioned contracts, server authority and explicit
trust boundaries from V0.0.0. Before any feature uses new state or commands, review
its schemas, validation, permission/identity requirements and persistence behavior.
Do not defer these to V0.0.8 or V0.1.0, and do not turn visual previews into public
or privileged game APIs. V0.0.1 implements only its nonprivileged probe and
read-only artwork delivery; later networking/state capabilities are not implied.

Browser export/compatibility is a gate throughout, with incremental performance
measurements from the first render slice. V0.0.7 consolidates evidence rather than
providing the first performance check. Desktop cannot substitute for browser proof.
The ~4 GB integrated-GPU target and 2–12 players plus GOD capacity require separate
measurements; the milestone list establishes neither capability.

## First graphical acceptance demonstration

Before mass asset production or full Creator Studio development, the owner must
approve a combined demonstration of all ten graphical criteria in
ACCEPTANCE-CRITERIA.md. The early milestones build toward that demonstration;
completing V0.0.1, adopting the hybrid direction, or reaching a version number does
not satisfy the gate. Final camera specification follows the visual demonstration.
Use only the bounded original/licensed assets needed to test and review the pipeline.

## Retained subsequent major objectives

Except for the explicit AI milestones above, later version numbers/dependencies
will be assigned through reviewed build plans. The following objectives from the
original roadmap remain required:

| Objective | Dependency / retained scope |
| --- | --- |
| Content foundation | Unified versioned/licensed catalog, immutable world templates and pinned campaign instances, bounded chunk storage/loading/rendering; independently updateable artwork |
| Creator/runtime workflow | After graphical approval, create → publish → play without Godot or application rebuilds; premade mixed assets, placement/scale/permitted rotation, footprints, doors/stairs/transitions, floors and NPC/creature placement |
| Character-system expansion | Extend V0.0.4 to approved races/adult body proportions, facial/skin/hair choices, clothing compatibility/coverage and reusable animations; no class-based appearance restrictions |
| Canonical mechanics | Implement separately supplied/reviewed classless Serrian Tide specifications and migration packages on the authoritative server |
| Persistent multiplayer campaigns | Expand V0.0.8/V0.1.0 proof toward measured 2–12 players plus GOD, invitations, readiness, reconnection and durable campaign operation |
| Player, GOD and Administration environments | Preserve the four-environment product alongside Creator Studio, with reviewed role/permission boundaries |
| Intelligent NPCs, human/AI/hybrid GOD and living worlds | Human GOD tools and incremental prerequisites precede the explicit V0.11.0/V0.12.0/V0.13.0 sequence; optional AI through the authoritative pipeline, campaign-isolated knowledge and audit |
| Expansion and release | Larger expandable worlds, browser and desktop play, adjustable quality, distribution licensing, security/restore/operations and explicitly authorized deployment |

No experimental 2D prototype, existing website/database or Atlas integration is
introduced. Current implementation stop is after V0.0.6; no V0.0.7 or canonical
mechanics implementation without explicit owner authorization.
Supplement 002 is preserved in
[specifications/ARCHITECTURAL-SUPPLEMENT-002.md](specifications/ARCHITECTURAL-SUPPLEMENT-002.md).
