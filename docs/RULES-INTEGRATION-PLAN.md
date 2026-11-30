# Independent Serrian Tide rules integration proposal

Planning only. Based on the pinned [source audit](CANONICAL-MECHANICS-AUDIT.md).
No rules package, content migration or canonical game command is implemented by
V0.0.5. All implementation slices below require a reviewed, explicitly authorized
build. Detailed subversions are provisional.

Adopt an independent TypeScript domain package as the preferred next foundation,
subject to owner review of CAN-001 through CAN-012. It should contain one reviewed
implementation of the actual Serrian Tide rules. The authoritative server consumes
it; website/Godot consume permitted definitions and accepted outcomes. Avoid a
second generic combat, movement, equipment or AI rules engine.

```mermaid
flowchart TD
  Content[Versioned approved rules and content] --> Domain[Pure typed domain resolution]
  State[Authoritative character and campaign state] --> Commands[Versioned validated commands]
  Actor[Human NPC GOD or delegated AI] --> Commands
  Commands --> Domain
  Domain --> Outcome[Accepted consequences or explicit rejection/manual ruling]
  Outcome --> Transaction[Atomic state and persistent events]
  Transaction --> View[Permission-filtered projection]
  View --> Render[Website Godot animation and local physical execution]
```

The diagram describes a proposal, not existing production authority. Today's
WebSocket hello is infrastructure negotiation; visual appearance, door and route
messages never become gameplay commands merely by crossing the bridge.

## Extraction and migration classification

| Disposition | Concrete candidates from the audit | Conditions / required adaptation |
| --- | --- | --- |
| Direct algorithm reuse candidate | `src/lib/decimal.ts`, percentile calculations, isolated Quintessence arithmetic, pure health transitions | Canonical approval, owner-authorized reuse, transitive dependency review, extracted behavior tests and unchanged rounding/boundary outcomes. No source was copied now. |
| Extract with type/dependency adaptation | Character derived values and readiness, recursive Skill/path policy, initiative engine, armor coverage, container rules/physics, currency, spell calculation/validation, creature effective statistics | Replace website aggregates, aliases and schema-type imports with explicit domain inputs; retain path/instance/anatomy identity and versioned tables. Preserve semantics through fixtures and differential tests. |
| Adapt as server orchestration | Character save/completion, equipment/containment, active resources, declarations/defenses/effect application, spell runtime, commerce and closeout | Replace Next session/actions/headers and original Drizzle transactions with this server's actor/campaign authorization, repositories, locks, command IDs and accepted/rejected event boundary. Preserve supported manual GOD rulings. |
| Content migration candidate | Six `data/canon` records, spell rule profiles, owner-approved race/Skill/item/creature tables | Sanitized export, provenance/license/canon review, stable source identities, schema/version/checksum and explicit conflict resolution. Database schema alone is insufficient content. Never query the original DB at runtime. |
| Rebuild presentation adapter | Character creation tabs/sheet formatting, combat panels, Creator forms, GOD ruling UI | Bind to actual typed definitions, permissions and validation outcomes. Keep local drafts and explicit commits distinct. Graphical meshes/clips provide no mechanics. |
| Missing independent integration | Campaign-scoped command/event API, accepted route execution and interruption, complete replay/recovery contract, rendering-to-canonical anatomy mapping, AI filtered context | Design before dependent play. Existing original services/histories provide evidence, not a ready independent protocol. |

## Proposed dependency slices

These labels express dependencies without renumbering approved milestones.

1. **Rules source and package boundary.** Resolve applicable audit decisions,
   establish approved content/code revisions and permitted extraction, typed units,
   identities, deterministic randomness/clock ports and no Next/DB imports in the
   domain. Extract a very small approved formula/content set with parity tests.
2. **Character and definition foundation.** Approved races/forms/anatomy,
   attributes/references, recursive Skills/prerequisites/campaign exclusions,
   derived values/resources and readiness. Define creation/save/completion
   transitions and exact historical content references.
3. **Equipment and ownership slice.** Approved catalog definitions, stack vs
   instance ownership, containment/custody/access, worn/wielded state, authored
   weapon/armor/body coverage and resource effects. Only accepted equipment state
   drives graphical wardrobe adapters. Do not reinterpret V004 appearance JSON as
   inventory or migrate it silently.
4. **Authoritative movement and initiative slice.** Reviewed actor/campaign
   permissions and commands, continuous initiative, authored movement mode/unit,
   injury timing, route/floor/door checks, interruption and partial progress.
   Reuse V005 physical queries as geometry inputs and execution support, while
   the server controls permission, costs and accepted state. Human and deterministic
   NPC controllers submit the same command shapes.
5. **One complete playable resolution slice.** One approved attack source,
   declaration/defense, frozen roll, body location/protection, damage/injury,
   resource consequence, authorized GOD amendment, event/history and graphical
   playback. Include recovery and manual outcomes; extend to firearms/projectiles,
   effects and spells only through reviewed supported slices.
6. **Broaden actual play.** Approved construction/casting and effect lifecycles,
   healing/clocks, creatures/NPCs, advancement and commerce. Each slice ships its
   domain, server command, filtered view, UI/animation adapter and meaningful tests
   together. Creator Studio authoring follows the same validated definitions.

Identity/authorization and durable event infrastructure advance alongside the
first server-owned slice, before multiplayer relies on it. Avoid postponing all
rules until after graphical multiplayer. A bounded local presentation village can
remain useful for reviewing assets, but should not acquire substitute gameplay
state that later has to be discarded.

## Proposed command and state safeguards

Separate approved definitions, authoritative current state, commands, resolution,
presentation and events. A future command envelope identifies protocol version,
command ID/idempotency key, actor/controller/delegation, exact campaign instance,
entity and expected state/content versions. Server validates membership,
operation-specific grants, visibility, state preconditions and actual mechanics;
resolves deterministically from recorded random/time inputs; atomically commits
state plus attributable events. Repeated identical commands return the prior
outcome; conflicting reuse and stale state reject explicitly. This is a design
proposal, not a new permissive schema in the current bridge.

Use repository/clock/random/event ports rather than SQL or framework calls inside
pure rules. Keep application services responsible for transaction boundaries and
privacy-filtered read models. Historical evidence may retain superseded rule/input
revisions. Migration requires explicit, reversible policy and backups, never an
implicit update of saved campaign mechanics when artwork/content changes.

## Verification required before extraction acceptance

| Area | Existing evidence to port/review | Additional independent proof |
| --- | --- | --- |
| Attribute/character/Skill | Attribute-reference, character-sheet/readiness and recursive Skill tests | Approved table boundaries, CHA/CHR import mapping, alternate path identity, exact exclusions, invalid/cyclic data, preserved investment and explicit completion |
| Equipment/containers | Equipment-state, ownership, container-physics/access and governance tests | Stack/instance identity, nested/cyclic containment rejection, capacities/units, custody/visibility, exact anatomy coverage and no mesh-derived statistics |
| Movement/initiative | Initiative decimal/runtime/tracker, affordability and injury timing tests | Feet/metres conversion, accepted path vs permission, stale door/floor, partial execution/cancellation, crossing completion/round boundaries, deterministic replay |
| Combat/resources | Percentile, defense, health and consequence integration tests | Approved frozen inputs, direct creature identities, multi-target protection, manual GOD amendments, exactly-once resource debit/consequences and rollback |
| Magic/effects | Spell calculation/casting/runtime and effect planning tests | Supported vs manual matrix, target authorization, sequential projected state, duration/clock semantics and no unsupported automatic effects |
| Persistence/security | Original disposable DB tests and operation policies, reviewed statically only | Dedicated independent DB/recovery tests, ownership/delegation isolation, command retries, races/locks, atomic event/state commits, reconnect projections and forbidden-knowledge denial |
| Presentation | Existing V003/V004/V005 live browser receipts | Accepted-event playback/reconciliation, preview-state isolation and no client or AI route bypass of server mechanics |

Original tests were not run in this audit. Extraction acceptance requires a fresh
isolated harness and reviewed golden cases from actual approved canon, with
differential comparisons where legally/technically appropriate. Source-string or
UI-shape assertions cannot replace domain behavior or transaction tests.

## Optional AI remains downstream

Preserve V0.11.0 intelligent NPCs, V0.12.0 AI/hybrid GOD and V0.13.0 living worlds.
Earlier slices introduce versioned commands, character controls, campaign grants,
persistent events, structured world/character knowledge, machine-readable rules,
NPC personality/relationships/schedules/memory, human GOD intervention and
quest/adventure/consequence tracking only when their reviewed feature needs them.

Routine NPC schedules/navigation use deterministic behavior. Optional local/cloud
provider adapters request meaningful dialogue/decisions/storytelling; they never
write DB state or decide mechanics outside the server. Scope knowledge/memories
to campaign instance and viewpoint; distinguish established facts from beliefs,
rumors and authorized secrets. Configure usage limits, privacy, audit and graceful
timeouts/fallback. Human-led campaigns remain playable without any AI provider.
Detailed AI implementation subversions remain provisional until reviewed.
