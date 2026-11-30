# Proposed dependency roadmap for owner review

Dependency proposal, updated during V0.0.7. **Proposal only.** Approved milestone
numbers/titles and the hybrid direction are preserved. V007 is separately
authorized by its request; this dependency overlay authorizes no V008, canonical
mechanics, production multiplayer or deployment. The more detailed
[V007 sequence](CANONICAL-DEPENDENCIES-V0.0.7.md) and
[V008 recommendation](V0.0.8-PLAN.md) retain the applicable CAN approval gates.

The [audit](CANONICAL-MECHANICS-AUDIT.md) finds substantial original domain code
and transactional integration, with no ready independent graphical gameplay API.
Recommendation: introduce reviewed canonical definitions and a small independent
rules package before multiplayer depends on movement/equipment/combat. Otherwise
generic gameplay state would later compete with the actual Serrian Tide rules.

| Existing milestone | Preserved purpose | Proposed dependency adjustment, requiring owner review |
| --- | --- | --- |
| V0.0.0–V0.0.4 | Existing standalone hybrid/browser/character/appearance checkpoints | Preserve all checkpoints and compatible code; graphical appearance remains distinct from canonical equipment. |
| V0.0.5 | Physical environmental interaction and canonical integration preparation | Current authorized scope only: presentation geometry/navigation/door/interior, static audit and proposals; no mechanics implementation. |
| V0.0.6 | Polished playable demonstration village | Owner selects/reviews a bounded rules-foundation companion slice first or alongside assembly: approved definitions/units/identities, tiny TypeScript extraction and parity proof. Keep any village presentation clearly separated from actual canonical play. No new milestone number is assigned. |
| V0.0.7 | Browser performance and graphical quality validation | Measure accepted rules/event playback as it becomes available, alongside the existing graphical work. Do not drop required validation/features to meet frame targets. |
| V0.0.8 | Multiplayer demonstration | Require approved character/equipment definitions, actor/campaign command boundaries and applicable canonical movement/initiative before synchronizing gameplay. Include one complete authorized playable slice; avoid generic competing combat/inventory state. |
| V0.1.0 | Production accounts, campaigns and session foundation | Harden ownership/delegation, durable command/state/events, backup/recovery, reconnect and privacy. A multiplayer demo does not establish production authorization or operational readiness. |
| Later reviewed builds, numbers unassigned | Broaden actual Serrian Tide play and Creator Studio | Character creation and equipment precede dependent combat; then approved attack/defense/body-location/consequence and magic/effect/resource slices, followed by advancement, creature/NPC and commerce integration. Each complete slice includes domain, server, UI/presentation and tests. Creator forms reflect actual validated Serrian definitions. |
| V0.11.0 | Intelligent NPCs | Deterministic routine behavior, campaign-scoped personality/relationships/schedules/memory and filtered knowledge, optional bounded inference via validated authoritative commands. |
| V0.12.0 | AI GOD and hybrid GOD operation | Explicit delegation, human GOD interventions/override/handoff, command arbitration, structured adventure/quest/consequence tracking, privacy/limits/audit/fallback. |
| V0.13.0 | Persistent living world simulation | Durable campaign-isolated schedules/events/consequences, bounded offline catch-up/recovery; optional selective AI. Human-led play remains usable without a provider. |

Introduce versioned action interfaces, reusable navigation/action controls,
campaign permissions/events, structured knowledge and machine-readable mechanics
in the earlier reviewed feature that needs them. Add NPC personality, relationship,
schedule and memory structures with NPC authoring; human GOD interventions and
quest/adventure consequences before AI orchestration. Local/cloud AI providers
remain behind an independent interface with configurable usage, privacy, audit
and graceful failure. Facts, beliefs, rumors and secrets have separate provenance
and visibility; no campaign cross-contamination or unrestricted AI world view.

The [rules integration plan](RULES-INTEGRATION-PLAN.md) gives dependency slices and
verification requirements. Detailed V0.11.x/V0.12.x/V0.13.x subversions remain
provisional until their respective builds are reviewed. The combined ten-item
owner graphical gate still controls mass artwork/full Creator Studio. Technical
checkpoint completion does not settle art, gameplay, hardware or camera acceptance.
