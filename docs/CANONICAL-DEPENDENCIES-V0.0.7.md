# V0.0.7 canonical dependency proposal

Planning only, dated 2026-11-30. V0.0.7 authorizes this recommendation, not rules
implementation, source extraction, content migration or a new game command.
The approved milestone numbers in [MASTER-ROADMAP.md](MASTER-ROADMAP.md) remain
unchanged; this is a dependency overlay, not a replacement sequence.

## Evidence and unresolved authority

The controlling local evidence is the [V0.0.5 audit](CANONICAL-MECHANICS-AUDIT.md),
its [source inventory](evidence/v0.0.5/canonical-source-inventory.json), the
[integration proposal](RULES-INTEGRATION-PLAN.md), the
[proposed dependency roadmap](PROPOSED-DEPENDENCY-ROADMAP.md) and
[V0.0.6 review](CANONICAL-DEPENDENCIES-V0.0.6.md). Their original application source
is pinned to **d6b0721df0bfa29cd3e91cced1a621f29fc2ef76**. No original repository,
server, credentials or database was accessed for this V0.0.7 planning task.
The old audit is static evidence of implemented code, not canon certification or
proof of complete content, test parity, deployed state or current source changes.

CAN-001–CAN-012 remain applicable review decisions. In particular, owner approval
must establish source/content precedence (CAN-001), sanitized complete content
and provenance (CAN-009), and extraction/distribution rights (CAN-012). Six
committed content candidates and storage schemas do not supply all approved races,
items, Skills, spells or campaign settings. Do not copy SQL history, query the
original DB or link the existing website into this application as a shortcut.

## Proposed dependency order

The rows are dependency layers, not new milestone versions. Some definitions can
be prepared together. Commands, permission boundaries and persistence ports begin
early; they are not postponed until every combat/magic feature is finished.

| Order | Required foundation or feature | Actual audit anchor and dependency gate |
| --- | --- | --- |
| 0 | Approve canonical baseline and permitted reuse | CAN-001/009/010/012: reconcile code, tables, dated reports and owner specifications; identify authorized export/extraction and unresolved contradictions |
| 1 | Independent canonical TypeScript package | CAN-007: explicit numeric/domain inputs, content versions, actor/entity IDs, units, clock/random ports and typed errors/manual outcomes; no Next/session/DB/renderer imports. Decimal/percentile and isolated formula/table candidates need reviewed parity fixtures |
| 2 | Canonical content migration contract | CAN-001/005/009/012: sanitized versioned definitions, stable source IDs, checksums, dependency graph and explicit migration policy; staging validation and isolated rehearsal before any later authorized import |
| 3 | Race/form/anatomy and attribute definitions | Audited race/form mechanics, race-anatomy and attribute-reference/character-rules modules; CAN-004 governs anatomy identity, CAN-001/009 govern approved tables and CHA→CHR migration semantics |
| 4 | Recursive Skill definitions and access | validateCanonicalSkillPath/buildRecursiveSkillLibrary plus campaign/character Skill access; CAN-005: exact paths, alternatives, inherited context, explicit exclusions and preserved historical investment, not Skill ID alone |
| 5 | Character creation and base derived statistics/resources | Reviewed allocation/readiness/save/completion transitions, attribute/race/Skill grants, HP/initiative/movement/magic reference calculations; separate pure rules from original action/transaction wrappers. Creation tabs or graphical body selection are not the creation engine |
| 6 | Equipment definitions, inventory and equipment state | Item runtime profiles, weapon/armor authoring, stack/instance ownership, containment/custody/access, worn/wielded state and anatomical coverage. CAN-004/005/006/009 apply; reproject derived values after accepted effects/encumbrance. Mesh size, wardrobe JSON and sockets confer no capacity/protection/eligibility |
| 7 | Continuous initiative and action lifecycle | initiative-runtime, initiative-affordability and decimal operations: retain pending/deferred/multi-round/hold/interruption semantics. CAN-002/007/008 require approved timing units, deterministic transitions and orchestration boundaries; no generic turn-order replacement |
| 8 | Canonical movement declaration and progress | getCharacterMovementBaseValue and combat-movement-service, with effective form/statistics, mode, modifiers, injury timing and initiative from preceding layers. CAN-002/003 settle authored feet versus presentation metres, route suitability, floors/doors, interruption and partial progress before play |
| 9 | Combat declaration, attack/defense and frozen resolution | Action declaration/authority, weapon-Skill governance, percentile-resolution and defense-intervention; preserve source/defender identities, evidence and response/review windows. A pure die calculation alone is not complete combat |
| 10 | Body-location damage, protection, injuries and resource consequences | Canonical anatomy, health-rules and ordinary-attack-consequence pipeline; CAN-004/006/008: source-specific protection/damage, exactly-once consequences, explicit GOD rulings and transaction recovery. Combat is not complete until its actual consequence path is supported |
| 11 | Magic construction, casting and active effects | calculateSpell/validateSpell, casting contexts and spell/runtime/effect planning services; approved systems, targets, Mana/charges, duration/clock and sequential Health effects. CAN-006 preserves manual/requires-GOD-ruling cases rather than inventing automatic effects |
| 12 | Advancement | Skill advancement plans, Quintessence, XP/closeout awards and permanent investment histories; CAN-005/008. Reuse prerequisite arithmetic where creation needs it earlier, but permanent awards/transitions require attributable accepted state/history. No class/level substitute |
| Cross-cutting before first mutation | Authoritative gameplay commands | CAN-008/011: exact campaign instance, actor/controller/delegation, permissions, command identity, expected state/content versions, ordering, explicit rejection/manual ruling and deterministic outcome evidence |
| Cross-cutting before durable claims | Campaign persistence and recovery | Independent repositories/transactions, atomic accepted state/events, immutable input/rule references, idempotency and isolated restore proof. CAN-008 forbids assuming complete replay from partial original histories. Production account/campaign hardening retains V0.1.0 |
| After applicable domain/state boundary | Multiplayer synchronization | Publish permission-filtered accepted positions/actions/appearance and resync snapshots; reconcile transport retries/order/reconnect without rerunning effects. CAN-011; graphical actor stress is not connected-participant capacity |

Equipment/resource modifiers can change derived statistics and movement; keep
that as explicit deterministic projection from accepted inputs, not an import
cycle between a renderer and rules. Inventory/advancement history must retain the
exact definitions/paths used when investment or transactions occurred. Spell,
creature/NPC and commerce extensions each require a complete supported slice;
they must not silently broaden the first gameplay demonstration.

## Smallest complete canonical gameplay recommendation

Recommend **one server-authorized canonical combat-movement declaration through
progress and completion for one reviewed character in a bounded encounter**.
This comes from the audited combat-movement-service and initiative-runtime, not
from the village's demonstration speeds, animation clips or a newly invented
generic action. It directly proves that actual Serrian Tide outcomes control the
existing graphical environment while avoiding premature attack/damage/magic scope.

This is larger than a formula unit test but smaller than a complete combat system.
A first pure extraction/parity fixture may precede it; a standalone percentile
button must not be called a complete gameplay action without its audited authority,
governance, cost and consequence context.

Required owner/review gates before implementing this recommendation:

1. Resolve CAN-001/009/012 for the specific character, movement definitions/tables,
   source rights and exact supported action; record approved code/content revisions.
2. Resolve CAN-002/003 for units/conversion/rounding, movement mode, initiative,
   injury timing, route/floor/door suitability, progress/interruption/cancellation
   and the boundary between physical availability and mechanical permission.
3. Review transitive prerequisites under CAN-004/005/007, including any effective
   race/form, Skill access, equipment/resource modifier or injury data actually
   consumed. Do not omit dependencies to make the feature look smaller.
4. Define encounter/actor/campaign authority, state/event/idempotency boundaries
   and human GOD handling under CAN-008/010/011. An administrator view is not an
   automatic right to act; unresolved/manual outcomes remain explicit.

The proposed end-to-end proof starts with a reviewed character/state snapshot and
explicit encounter/controller grant. A destination/path intention is validated by
the server against the pinned canonical inputs and independently validated physical
world revision. The server calculates the actual permitted movement/cost and
initiative transition, then commits an accepted command outcome or an explicit
rejection/manual decision. Godot presents only the accepted route/progress and
reports presentation completion separately from authoritative state. The website
shows permitted mechanical results and rejection/review controls. No action length,
initiative cost, speed or rule formula is chosen by this document.

Acceptance must include one successful action through its real cost/progress/
completion, denied unauthorized/stale/impossible requests, duplicate-command
handling without a second cost, interruption/partial-progress cases required by
the approved action, and correct graphical/website playback. Golden/differential
cases must come from approved canon; original tests were not run by the audit.
Use an explicitly bounded nonpersistent session if that is the approved prototype
scope; label restart loss honestly. Durable campaign/reconnect claims additionally
require independent database transactions, event/state recovery and restore proof.

During later authorized work, if these gates cannot be settled for the movement
slice, continue independent package, fixture and transport preparation, but mark
gameplay integration incomplete.
Do not substitute free movement, a generic turn clock or guessed equipment rules.

## Existing interfaces that must consume authoritative outcomes

| Current presentation boundary | Future authoritative input/output |
| --- | --- |
| Website host.character/physical/village intentions and preview sequence | Reviewed gameplay command boundary with actor/session/content/state identity; preview sequence/instance ID is not authority or durable idempotency |
| Local movement, physical queries, destination/path and door/interior state | Server-approved route, support/floor/door revision and progress/cancellation outcomes. Client collision or a locally open door grants no permission |
| Gait/retarget/carry and body/wardrobe adapters | Animate accepted displacement/action state; canonical equipped state selects permitted visual resources. Clip duration, bones and coverage masks do not calculate costs, anatomy or protection |
| Chunk/catalog/quality/cutaway loading | Audience-filtered world/entity projections and immutable permitted resource references. Culling, camera view and high quality do not authorize secret disclosure |
| Local deterministic background travelers | Controller identity distinct from canonical entity; submit through the same server action gate, not direct state writes |

## Preserved AI and roadmap dependencies

V0.0.8 remains **Multiplayer demonstration**; V0.1.0 remains the production
accounts/campaign/session foundation. This proposal assigns no intervening versions.
V0.11.0 intelligent NPCs, V0.12.0 AI/hybrid GOD and V0.13.0 persistent living worlds
remain required, with detailed subversions provisional. Human-led play must work
without AI. Routine NPC controllers stay deterministic; optional local/cloud
providers propose actions through the same authoritative interfaces. Campaign and
viewpoint isolate knowledge/memory; facts, beliefs, rumors and secrets retain
distinct provenance/disclosure. Human GOD override, usage/privacy limits, audit,
bounded failure and persistent-event prerequisites arrive before dependent AI work.
No AI or canonical implementation is authorized by this V0.0.7 plan.
