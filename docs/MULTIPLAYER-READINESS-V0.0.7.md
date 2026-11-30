# Multiplayer readiness review for V0.0.7

Planning only, 2026-11-30. V0.0.8 retains its approved title **Multiplayer
demonstration** and needs further explicit authorization. This review adds no
networked gameplay, authentication, campaign state, persistence or server access.
It uses local code/docs, the [pinned audit](CANONICAL-MECHANICS-AUDIT.md) and
[canonical dependency proposal](CANONICAL-DEPENDENCIES-V0.0.7.md).

## Actual current boundary

The independent [server](../apps/server/src/server.ts) serves validated read-only
test resources and a bounded one-message /protocol hello probe, then closes it.
The hello returns empty gameplay capabilities; its Origin check is not identity.
The server has no application database or shared canonical character/world state.
The website/Godot bridge checks source, origin, instance, schema/version and local
sequence. Those checks protect presentation dispatch, not multiplayer authority.
Current movement, appearance, doors, navigation and background actors are local
unsaved studies. Their IDs, leases and counters are not player sessions, durable
commands, persistent NPC identities or accepted canonical outcomes.

V0.0.7 local actor configurations, including thirteen or an exploratory twenty-four,
measure graphical work only. Report allocated, resident and actually visible actors
separately. They establish no capacity for twelve connected players plus GOD,
server validation, network latency, independent clients or reconnect recovery.

## Required readiness boundaries

| Area | Future requirement / decision | Dependency |
| --- | --- | --- |
| Shared environment state | Pin world-template/campaign-instance, graphical/physical/content/rules revisions; authoritative entity/door/action state is separate from immutable artwork | Content/state model; CAN-001/008/009 |
| Identity | Distinguish account/test identity, controller, canonical character, creature occurrence, GOD/delegation and exact session/campaign instance | Reviewed auth/actor grants; CAN-011. Body asset IDs and preview UUIDs are insufficient |
| Appearance synchronization | Send validated visual revision/selection or accepted mechanical equipment projection as appropriate; verify permitted resources and technical fit | Preserve visual/mechanical separation; CAN-004/005/006/009 |
| Movement intentions | Clients request bounded destination/direction/action, never trusted position, elapsed budget or cost. Server validates current state and approved geometry/route | Applicable canonical movement/initiative gates CAN-002/003 before gameplay |
| Authoritative positions/results | Server determines accepted displacement, support/floor/door state and action consequences; client playback/reconciliation cannot overwrite them | Shared state/command revision model and complete domain slice |
| Animation synchronization | Transmit necessary accepted action/gait/phase cues and compatible asset references, not every skeleton transform by default; evaluate timing under latency | Presentation adapter consumes server outcomes; clip length does not define initiative/cost |
| Session isolation | Validate membership, operation-specific grant, delegated actor and audience for every command/projection/resource; deny cross-instance references | CAN-008/011; no campaign secrets in public preview endpoints |
| Ordering/rejection | Distinct command identity, client intent sequence, authoritative event/state sequence and expected revision; stale, duplicate, conflicting or unsupported requests have explicit bounded outcomes | Reviewed versioned contract; no reuse of preview counters as durable authority |
| Reconnection | Revalidate identity/grants/content version, recover accepted command outcomes, then send an audience-filtered snapshot and ordered continuation | Durable storage or an explicitly documented ephemeral-session boundary |
| Validation/resources | Strict schemas and authority checks; bounded bytes, rates, queued work, asset references, connections, timeouts and slow clients; measure limits before adoption | Current 4096-byte/16-connection probe limits are not game capacity settings |
| Persistence | Commit accepted state/events and idempotent results atomically when durability is claimed; isolate backups and restore | CAN-008; independent DB readiness, not original DB coupling |
| Human GOD | Explicit intervention/ruling grants, recorded source and conflict policy, human override/handoff; no blanket admin bypass | CAN-006/011; same state/command gate |
| Traditional NPCs | Deterministic controller uses reusable character/action interface with explicit entity ownership and pause/unload policy | No local controller may directly mutate authoritative campaign state |
| Intelligent NPC/AI GOD later | Scoped optional provider proposals, filtered context, revalidated commands, limits/audit/fallback | V0.11.0, V0.12.0 and V0.13.0 dependencies; no inference implementation now |

## Proposed command/outcome lifecycle

Review a separate gameplay protocol rather than extending the nonprivileged hello
by implication. A future envelope needs protocol/action version, command identity,
session/campaign instance, authenticated controller/actor/delegation, expected
state/content versions and a bounded intention payload. The server supplies or
verifies authority; client-supplied role labels never grant it.

Validate membership, permissions, visibility, source revisions and current state;
resolve the supported canonical action with recorded clock/random inputs; commit
the accepted state/event/result atomically where durable; publish only permitted
projections. Return explicit rejected, accepted/pending, completed or manual-ruling
states as required by the approved action. Identical retries return the prior
outcome without another debit/effect; conflicting identity reuse rejects. Exact
schemas, retention and sequencing rules require review before implementation.

A transport retry is not a new game action. Reconnect must not replay unacknowledged
costs blindly. If the bounded demo is memory-only, explain server-restart loss and
do not claim durable replay or persistent campaigns. Do not infer a canonical clock
from render frame time, network interval or animation duration.

## Work separable from unresolved rules

Transport framing/version negotiation, test identity/session isolation, bounded
queues, command correlation, explicit rejection, audience filtering and a
deterministic network test harness can be designed before rules extraction.
An authorized read-only or explicitly noncanonical synchronization study may test
those boundaries, but must remain labeled as such and confer no gameplay capacity.

Canonical movement cost/allowance, initiative, injury effects, equipment eligibility,
inventory, body-location consequences and spells require approved definitions and
the applicable complete rules slice first. Recommended gameplay proof is the
audited movement declaration/progress slice described in
[CANONICAL-DEPENDENCIES-V0.0.7.md](CANONICAL-DEPENDENCIES-V0.0.7.md). If its gates are
unresolved, preserve useful transport work and report gameplay acceptance incomplete;
do not introduce competing generic rules to finish the milestone.

## Evidence required for a later demonstration

Start with two independent browser clients and explicit controlled identities,
then evaluate measured configurations toward twelve players plus GOD where
practical. Test role/instance isolation, mismatched versions, duplicate/reordered/
stale commands, disconnect during an action, reconnect/resync, server restart
under the declared persistence mode, malformed frames and slow/resource-limited
clients. Verify local prediction, if later approved, never grants authority.

Record connected participants, visible actors, server CPU/memory/queue timings,
bandwidth, latency/loss conditions, client frame times, command/result timing and
exact software/content/rule revisions separately. A loopback hello, simulated
clients, local graphical stress or Windows WebKit cannot substitute for actual
multiplayer, home-server, low-end hardware or Safari evidence. No such proof is
produced by this document.
