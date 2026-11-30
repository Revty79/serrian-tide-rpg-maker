# Canonical mechanics audit for V0.0.5

Static, read-only planning audit for V0.0.5. Source repository:
[Revty79/serrian-tide-website](https://github.com/Revty79/serrian-tide-website), pinned
to [d6b0721df0bfa29cd3e91cced1a621f29fc2ef76](https://github.com/Revty79/serrian-tide-website/commit/d6b0721df0bfa29cd3e91cced1a621f29fc2ef76).
This is evidence of existing implementation, not certification of canon,
completeness, deployed state or correctness. No mechanics were imported into RPG
Maker. Graphical dimensions, gait speeds and routes remain noncanonical.

Inspection used an ignored, separate sparse reference checkout under
`.local/canonical-reference-v005`. Only authorized committed source, selected schemas,
specifications, package script declarations and canonical JSON were read. No
original local checkout, configuration, credentials, database, application or test
command was accessed or executed; no original branch, service or deployment was
changed. The reference is not a build or runtime dependency. The reproducible
[source inventory](evidence/v0.0.5/canonical-source-inventory.json) records exact
paths, Git blob IDs, working-byte SHA256, exported symbols/line numbers, imports,
adjacent test names and source links for the inspected files. Git blobs identify
repository bytes independently of Windows checkout line endings.

In the table, paths are relative to that pinned repository. **E** means executable
domain calculation/transition, **D** database definition, **C** content candidate,
**V** validation, **U** website/presentation/action logic, **S** service integration,
and **P** specification. A feature can occupy several categories. SQL schema
presence does not establish actual database records or deployment migrations.

| Subject | Actual source and symbols | Classification and dependency implications |
| --- | --- | --- |
| Races and racial mechanics | `src/db/race-schema.ts`: `race`, `raceForm`, movement/protection/attack/Skill links; `src/features/races/race-form-mechanics.ts`: `RaceFormMechanics`; `race-natural-attack-service.ts`: `readRaceNaturalAttacksInTransaction` | D/E/V/S. Authored race/form/anatomy and effect/capability dependencies. Requires approved content and effective-form resolution, not a generic race enum or GLB body fit. |
| Attributes | `src/features/characters/models.ts`: `CHARACTER_ATTRIBUTE_KEYS`; `character-rules.ts`: `getAttributeModifier`, `getAttributeRollTarget`; `attribute-reference.ts`: `getAttributeReference`; `src/db/attribute-reference-schema.ts`: `attributeScoreReference` | E/D/C. Six-attribute model and table-driven references; lookup data must be versioned alongside formulas. A field named CHA is normalized to CHR in existing code; preserve explicit migration semantics. |
| Character creation | `src/app/characters/actions.ts`: `createCharacterForPlayer`, `saveCharacter`; `src/features/characters/character-rules.ts`: readiness, allocation and purchase helpers; `character-creation.ts`: `getCharacterCreationTabs` | S/U/E/V/D. The short creation module is tab policy, not the complete creation engine. Actions assemble authorized campaign/race/Skill/item state and write transactions; cannot copy their Next/session/DB wrapper into a domain package. |
| Derived statistics | `character-rules.ts`: `getCharacterHp`, `getCharacterHpMultiplier`, `getCharacterHpBreakdown`, `getBaseInitiative`, `getMovementInitiative`, movement/magic bonuses; `character-sheet-rules.ts`: `getCharacterEncumbrance`, `getCharacterWeaponDamage` | E/U. Several helpers combine mechanics with display strings and aggregates. Separate typed numeric results from summaries and retain table/rounding inputs. |
| Character resources | `src/features/active-state/active-health-service.ts`: `readActiveHealthInTransaction`; `active-mana-service.ts`: `spendActiveManaInTransaction`, `restoreActiveManaInTransaction`; `health-rules.ts` | S/D/E. Current pools, locks, effective forms, combat freeze and projection services are involved. Resource changes need one transaction/consequence boundary. |
| Skills and prerequisites | `src/features/skills/recursive-skill-library.ts`: `validateCanonicalSkillPath`, `buildRecursiveSkillLibrary`, `getRecursiveSkillPath`; `characters/character-campaign-skill-access.ts`; `campaigns/campaign-skill-access.ts`; `src/db/skill-schema.ts`: `skillRelationship` | E/V/D. Path identity, inherited attribute/system, alternatives and explicit campaign exclusions matter. Do not flatten to Skill ID or reconstruct ancestry from a label. Character rules consume this access policy. |
| Equipment and item creation | `src/db/item-schema.ts`: `item`, `itemRuntimeProfile`; `src/app/heavens/items/actions.ts`; `src/features/items/item-ownership.ts`, `equipment-state.ts`: `EQUIPMENT_STATES`, stack/instance contexts | D/U/S/E/V. Catalog authoring, ownership strategy and current equipment state are distinct. Visual layer/prop selection is neither ownership nor equipped/worn/wielded eligibility. |
| Weapons | `items/weapon-profile-authoring.ts`: profile checks; `weapon-skill-governance.ts`: `selectApplicableCanonicalWeaponSkillPaths`; `firearm-timing.ts`: `calculateFirearmTiming`; `attacks/attack-authoring.ts`: `AttackAuthoring`, `normalizeAttackDescription` | E/V/D/S. Structured ranges, authored attack effects, ammunition and weapon-Skill governance precede attack resolution. There is no inspected `attacks/attack-resolution.ts`; actual resolution spans Tabletop modules. |
| Armor | `items/armor-coverage.ts`: `normalizeArmorCoverageKeys`, `armorCoversLocation`; `equipment-state.ts`: `WornArmorRuntimeContext`; `ordinary-attack-consequence-service.ts` | E/S/D. Authored anatomical coverage and active ownership/equipment contexts feed consequences. Garment mesh coverage cannot substitute for protection or body-location coverage. |
| Inventory and containers | `items/container-rules.ts`: `normalizeContainerRules`; `container-physics.ts`: weight/volume conversions; `inventory-access.ts`: `resolveInventoryAvailability`; `inventory-containment-service.ts`: `authorizeInventoryInTransaction`, `resolveContainmentAncestry`; `src/db/container-schema.ts` | E/V/S/D. Recursive containment, custody/access, stack/instance distinctions, capacity and magical container behavior require adaptation. Do not infer volume/capacity from rendered meshes. |
| Movement | `characters/character-rules.ts`: `getCharacterMovementBaseValue`; `tabletop-operations/combat-movement-service.ts`: `resolveCombatMovementInTransaction`, `declareCombatMovementInTransaction`, `recordCombatMovementProgressInTransaction` | E/S/D. Uses authored mode, effective creature/form statistics, modifiers, injury timing and initiative. Declared distance is labeled in feet; the current presentation uses metres. Existing declaration notes leave spatial suitability to the table. Collision geometry is an additional input, not an already integrated canonical spatial solver. |
| Continuous initiative | `tabletop-operations/initiative-runtime.ts`: `initializeInitiativeRuntime`, `getNextInitiativeTimelineEvent`, `startInitiativeAction`, `advanceInitiativeTimeline`, hold/pass/interruption/round functions; `initiative-affordability.ts`; `src/lib/decimal.ts` | E/V/S/D. Continuous event timing with pending multi-round actions, deferred costs and decimal operations. Preserve this model; a generic turn-order replacement would create competing rules. Runtime integration services persist transitions. |
| Combat | `tabletop-operations/action-declaration-service.ts`: drafts/locks/commits and actor authority; `runtime-integration-service.ts`; `action-effect-bridge.ts`; `src/db/tabletop-operations-schema.ts` | S/E/V/D. Encounter membership, immutable source/roll snapshots, response windows, effect proposals, review/application and completion are separate stages. These are not a single portable API already ready for graphical play. |
| Attack and defense resolution | `percentile-resolution.ts`: `calculateFinalPercentileTarget`, `resolvePercentileCheck`, `calculatePerSuccessQuantity`; `defense-intervention.ts`: `resolveDodgeGovernance`, `resolveDefenseGroup`, `resolveTackle` | E/V. Strong extraction candidates after prerequisite types/governance and canon review. Preserve rounding, outcome bands, defender/source identities and intervention timing. |
| Body locations | `characters/character-rules.ts`: humanoid HP pools/hit locations; `races/race-anatomy.ts`: `normalizeRaceAnatomy`, `raceHitLocations`; `src/db/race-schema.ts` | E/D/V/C. Humanoid defaults coexist with authored anatomy. A 53-bone rendering rig does not define canonical hit locations, HP pools or protection. |
| Damage and injuries | `active-state/health-rules.ts`: `resolveLocalizedDamageTarget`, `applyLocalizedDamage`, `applyAreaDamage`, `applyFullBodyDamage`; `ordinary-attack-consequence-service.ts`: `calculateOrdinaryAttackDamage`, `buildOrdinaryAttackConsequenceProposalInTransaction`; `combat-injury-timing.ts` | E/S/D. Source-specific ordinary/firearm/spell calculations and incoming protection/effect resolution coexist. A small damage helper is not the entire attack consequence pipeline. Preserve frozen evidence and explicit rulings. |
| Healing | `health-rules.ts`: `applyFullBodyHealing` and other health transitions; `incoming-effects/runtime-plan-service.ts`: projected sequential Health state; `tabletop-operations/periodic-health.ts` | E/S/D. Healing and timed effects need reviewed clock, cap and anatomy behavior; continuous world catch-up is not established by these helpers. |
| Magic systems | `characters/character-spell-casting.ts`: `getAvailableSpellCastingContexts`, `resolveCharacterSpellCastingContext`; `character-rules.ts`: mana/access helpers; spell construction data/models | E/V/C. Casting context and authored systems are actual dependencies. Do not reduce all spellcasting to a generic mana/animation operation. |
| Spell construction | `spell-construction/engine/calculateSpell.ts`: `calculateRuleCost`, `calculateSpell`; `validateSpell.ts`: `validateSpell`; `data/spellRules.ts`: `serrianTideRules`; practitioner/progressive/circumstance engines | E/V/C/U. Self-contained calculations depend on rule profiles, identity, container/effect/modifier structures and mastery. The authoring interface alone does not prove runtime support for every construction. |
| Spell execution and active effects | `characters/character-spell-runtime.ts`: plans and `manualEffects`; `character-spell-runtime-service.ts`: preparation/execution transactions; `mechanical-effects/validation.ts`: `validateMechanicalEffect`; `planning.ts`: `planMechanicalEffect`; `incoming-effects/runtime-plan-service.ts` | E/V/S/D. Some effects deliberately produce manual or requires-GOD-ruling outcomes. Keep those explicit; do not invent automatic effects to close gaps. Health, Mana, item charges, targets and permissions span services. |
| Advancement | `characters/character-advancement-rules.ts`: `getSkillAdvancementCost`, `buildCharacterAdvancementPlan`; `quintessence-rules.ts`: purchase costs/steps; `tabletop-operations/combat-xp.ts`, `closeout-awards.ts` | E/V/S/D. Permanent investment, projected allocations, XP awards and Quintessence are distinct flows. No class/level progression should be substituted. Historical allocations and audit evidence need migration policies. |
| Creatures | `creatures/creature-size-rules.ts`: `resolveEffectiveCreatureStatistics`; `creature-ability.ts`: normalization/adapters; `src/db/creature-schema.ts`; forms/evolution modules | E/V/S/D/C. Template, effective form and occurrence-local state differ. Creature size modifies authored statistics, not graphical scaling authority. |
| NPCs | `npcs/npc-workflow.ts`: creation origins/build modes and normalization; `src/db/realm-schema.ts`; Tabletop participant identity/services | E/U/S/D. Race/creature NPC authoring and persistent characters exist. Direct encounter creature occurrences and persistent campaign characters have different identities. This does not establish AI memory, navigation or autonomous decisions. |
| Economy and currency | `characters/currency-rules.ts`: `convertCreditsToDerivedUnits`, `getCanonicalCreditsFromHoldings`, money breakdowns; `tabletop-operations/shop-commerce-service.ts`; `src/db/shop-schema.ts` | E/S/D/U. Campaign currency definitions, stored holdings, pricing and authorized commerce are separate from formatted money labels. Precision and retry semantics need extraction tests. |
| GOD permissions/interventions | `src/lib/server-access.ts`: `requireSession`, `requireCampaignOwner`, `requireCampaignAccess`; `lifecycle/policy.ts`; `player-encounter-policy.ts`; `player-combat-ruling-service.ts`; declaration/effect services | S/E/U/D. Next headers/auth, roles, ownership, campaign membership and operation-specific rights are coupled. Admin visibility is not universal actor authority. Future AI delegation must pass the same command checks and filtered knowledge policy. |

## Existing content, specifications and tests

Six committed JSON candidates under `data/canon` were found: catalog classification,
attribute references, CR/XP, firearm Skills, human Skill system and six-attribute
Skill rebuild. Their exact filenames, hashes and top-level structure are recorded
in the inventory. `spell-construction/data` also contains executable rule-profile
data. Drizzle schema and numbered SQL migrations describe storage, seeded content
and feature evolution. This audit did not read live records: complete races,
items, Skills, Spells, creature catalogs, private author content and current
campaign configuration cannot be reconstructed from schema presence alone.

Relevant specification families include `docs/architecture/race-anatomy.md`,
recursive Skill/campaign restrictions, special-ability mechanics passes and
`incoming-effect-resolver.md`. The September combat/initiative audit is a
**historical report**, including UI removal and backend gaps at that date. The
pinned tree also contains a later combat screen and implemented ordinary attack
consequence service. Treat the old report as a review checklist, not proof those
gaps remain unchanged. Source, tests, dated reports and owner canon must be
reconciled per feature before extracting a release.

Adjacent tests exist for character/attribute/advancement, recursive Skills,
equipment/container/access, initiative/decimal/percentile/defense, active health,
spell casting, creature/NPC and currency behavior. `package.json` declares unit,
canonical-content, campaign, tabletop, magic and disposable DB/browser validators.
Some tests inspect source/UI shape; others exercise pure behavior or DB workflows.
Presence is not coverage measurement. **None of the original repository's tests
were run**; no pass count or current database/deployment claim is made. The
inventory records adjacent filenames; follow imports and executable test bodies
in an isolated future extraction before claiming parity.

## Conflicts, ambiguities and required decisions

| ID | Evidence / uncertainty | Required disposition before applicable rules build |
| --- | --- | --- |
| CAN-001 | Source contains formulas, authored tables and prose with different revision histories | Owner identifies the approved canonical baseline and precedence; pin content and code separately. A `canon` path/name is not automatic approval. |
| CAN-002 | Presentation metres/seconds vs existing authored feet/initiative and injury timing | Define exact units/conversion, path distance and approval/execution timing. Preserve canonical values; never derive costs from wall-clock frame rate. |
| CAN-003 | Existing movement declaration leaves spatial suitability to the table | Decide authorized route checks, floor/door/headroom, interruption and partial progress semantics; physical availability stays separate from permission. |
| CAN-004 | Humanoid default hit locations coexist with custom race/form anatomy | Approve anatomical identity/mapping and supported body variants. Mesh region labels and bones do not settle it. |
| CAN-005 | Recursive Skill alternatives, explicit campaign exclusions, authored grants and historic investment coexist | Preserve exact path identity and investment; decide version-pinning/migration behavior for changed canonical paths. |
| CAN-006 | Rich authored effects can remain manual or require GOD ruling | Publish a supported automatic-effect matrix and manual workflow; parity tests must reject unsupported automation. |
| CAN-007 | Pure rules import aggregate/UI types, campaign schema types and cross-feature helpers | Review transitive dependencies and break cycles without changing results. A file without `server-only` is not necessarily portable. |
| CAN-008 | Original transactions, live invalidations and several subsystem histories do not by themselves establish complete replay | Define independent authoritative state/event boundaries, idempotency and transaction recovery. Do not promise replay from partial historical records. |
| CAN-009 | Database definitions and six public content candidates do not expose full approved catalogs | Future owner-approved, sanitized/versioned content export and licensing/provenance review; no direct original DB access/runtime linking. |
| CAN-010 | Historical reports describe removed UI/gaps while pinned code contains later implementations | Reconcile current call sites/tests against dated reports; do not import obsolete assumptions or certify all later code. |
| CAN-011 | NPCs/creatures, players, GOD and later AI share mechanics but differ in actor authority and viewpoint | Define typed actor/delegation and campaign-isolated filtered knowledge; no AI direct DB writes or unrestricted knowledge. |
| CAN-012 | No general source/content reuse license was established in this audit | Confirm owner-approved extraction/content rights and provenance before copying code into a separately distributed package. |

These decisions are queued for the applicable future build. They do not block or
authorize changes beyond V0.0.5. See the [integration proposal](RULES-INTEGRATION-PLAN.md)
and [proposed dependency roadmap](PROPOSED-DEPENDENCY-ROADMAP.md).
