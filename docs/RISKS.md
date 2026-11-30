# Technical risks and unresolved decisions

## V006 additions

- The pinned Windows native engine can intermittently exit with0xC0000005 when
  forced to quit while the village scene remains loaded; both2/8frame attempts
  reproduced it. Native animation and pure construction tests exit normally.
  The validation driver now explicitly loads, processes, queues disposal and
  verifies a balanced root before engine exit; six repeated checked runs passed.
  The exact stack/cause is unproven. [Upstream resource-lifetime discussion](https://github.com/godotengine/godot/issues/119279)
  provides related context, not identification of this Windows fault. Native
  desktop play and total memory reclamation are not claimed by these checks.
- Retargeted authored motion is a substantial candidate change, not owner
  acceptance. Residual foot sliding, slope/stair foot placement, carry contact,
  turn/stop blending and low-poly fit require visual review. Whole-pelvis blend
  clearance is bounded and is not individual terrain IK.
- Illustrations have baked perspective/light; lit procedural furniture is less
  detailed. Binary-alpha foliage and whole-facade cutaways are bounded techniques,
  not final roof/floor/depth artwork. Furniture shapes have authored rectangular
  presentation collision, not mesh-derived gameplay contact.
- Background actors mirror the foreground wardrobe, use designated deterministic
  paths and have no actor-actor collision. Allocated actor counts may include
  hidden/frozen actors outside loaded support. This is not multiplayer/NPC AI.
- Browser startup, frame pacing and memory need actual measurements; driver/shader
  caches vary even in new contexts. Partial engine/JS counters omit residency.
  Windows WebKit is not actual Safari or an Apple-device test. Low-end4GB,
  integrated GPU and physical mobile/native touch remain unvalidated.
- Physical adapter staging must reject invalid furniture before mutating the
  active tree. Native JSON numbers are floats: exact int-only membership rejected
  all16 initial furniture descriptors in a real browser; finite0/90 checks and
  actual JSON round-trip coverage now guard this path.
- Failed initial animation prevents launch. A failed later refresh retains the
  previously validated library with explicit feedback; it must not claim the new
  resource loaded. Physical failure remains latched until explicit valid reload.
- All ten owner graphical gates remain Pending. No V007, canonical mechanics,
  deployment, full Creator, mass artwork or AI is authorized by this checkpoint.

## V005 additions

- Circle/rectangle support queries are presentation geometry, not racial size,
  canonical movement/reach/protection or a full overlapping-floor engine. Require
  approved server mechanics before gameplay and reject missing physical support.
- Local A* uses currently available nearby support; long/complex requests can
  reject and cause CPU spikes. Preserve expansion/waypoint bounds and report
  query timers plus frame times honestly.
- A hash cache is not proof of chunk ownership. Check the exact registered
  coordinates/revision on cache hits and wait for a stable graphical generation
  before physical commit. Camera inspection must not fabricate floor transitions.
- Facade cutaway and three-band binary-alpha foliage retain a fixed view, abrupt
  visibility changes and incomplete volumetric depth. Baked paintings and lit
  geometry approximate one light direction; owner visual review remains pending.
- Partial scene/texture/source/JS counters do not prove total WASM/native/GPU
  residency or driver reclamation. Windows WebKit/viewport emulation do not prove
  Safari, iOS, physical touch,4GB or integrated-GPU support. Compare V004 startup
  and Firefox variation without weakening validation.
- Canonical source includes database/website coupling, manual effects, versioned
  content and historical reports. Resolve applicable CAN-001–012 before extraction
  and require parity/transaction tests. Source/test/schema presence does not prove
  approved canon or live DB state.
- Read-only remote-source permission does not authorize original local credentials,
  config, DB, application/test execution, branch/service changes, runtime linking,
  migration or canonical implementation. Proposed early rules/V006 work needs
  owner authorization. Optional campaign-isolated V011/V012/V013 AI remains planning.

## Preserved earlier risk register

As of V0.0.0, 2026-11-29. These are explicit next-review inputs, not capability
claims or permission to expand scope.
Updated through V0.0.2. Its implementation is authorized from9e14685 while
final camera/visual/hardware/production-asset acceptance remains pending. Prototype rendering
choices and current browser evidence are separate from owner acceptance.
Supplement 002 adds future AI design requirements only; all AI runtime evidence
and detailed implementation choices remain deferred to reviewed builds.

| ID | Risk / dependency | Present evidence and next resolution |
| --- | --- | --- |
| R-01 | Browser WASM/WebGL2 startup, memory and context loss on low-end devices | Actual Web export/engine lifecycle tested; named browser measurements in V0.0.1/V0.0.2 reports. Low-end/context-loss/device coverage remains limited |
| R-02 | ~4 GB RAM / integrated GPU target may be below practical browser needs | Aspirational; choose reference hardware and record runtime memory/frame time; dev-machine needs differ |
| R-03 | Single-thread CPU limits vs multithread COOP/COEP integration costs | Single-thread baseline; measure before enabling threads |
| R-04 | Safari/mobile rendering, audio, memory, focus and browser lifecycle | Windows Chrome/Edge/Firefox and supporting WebKit results recorded separately. Actual Safari/macOS/iOS/physical mobile remain unverified |
| R-05 | Node ws and Godot protocol interoperability | Actual Web Godot/Node probe and bridge verified, including unsupported replies and bounded retries; native client/general game transport remain future work |
| R-06 | Physics, server tick, prediction, reconciliation, latency and 13 participants | Undecided, unmeasured; no engine/client authority or claimed multiplayer capacity |
| R-07 | Canon mechanics/content not supplied | Implementation blocked on separately reviewed specifications; do not infer rules |
| R-08 | Modular clothing, race proportions and skeleton interoperability | No rig selected; orientation/scale/retarget proof and visual approval required |
| R-09 | Expandable worlds, chunk sizes and template/campaign version compatibility | Separation designed; concrete schema and streaming budgets deferred |
| R-10 | Identity, invitations, permissions and reconnect ticket security | No accounts/session state; current Origin restriction is not authentication; public exposure prohibited |
| R-11 | DB SQL and container build execution unavailable on workstation | Docker/psql absent; run documented isolated checks before persistence work |
| R-12 | Export-template availability and identical editor/export versions | Exact Standard 4.7.2 archive/template hashes verified, matching Web templates installed and exports exercised; bootstrap reproduces Windows tooling |
| R-13 | Generated content, uploads and AI operations can cross trust/canon/privacy boundaries | Supplement 002 requires server-validated actions, filtered context and no mechanics/DB bypass; generated content grants no authority. Concrete policies/contracts and AI runtime proof remain deferred |
| R-14 | Backups, restore, storage/CDN, TLS, secrets and deployment topology | Deferred before real campaign data or external hosting; Dockerfiles are not deployment acceptance |
| R-15 | Licensing of engine/export dependencies, source assets and future third-party content | Original primitives plus three registered AI test PNGs with prompts/hashes/provenance; UNLICENSED project status retained; future distribution inventory/rights review outstanding |
| R-16 | Toolchain security/support drift | Exact lockfile and dated verification; audit and review before upgrades; do not force incompatible peer dependencies |
| R-17 | Public repository publication differs from app deployment | V0.0.1 explicitly authorizes checkpoint commit/push to established origin; record SHA/remote CI honestly. No public application deployment |
| R-18 | Owner acceptance remains pending for this build | Foundation/supplement approved; V0.0.1 technical checks do not grant final visual/camera/product or V0.0.2 approval |
| R-19 | Illustrated scenery and 3D characters may disagree in perspective under zoom/rotation | Fixed/restricted elevated view recommended, no free-rotation assumption; projection/angle/orientations/final camera require a visual demonstration and owner approval |
| R-20 | Alpha edges, transparency sorting and depth/occlusion around buildings/vegetation | Fixed-view alpha-scissor trees and a partial 3D overlap are prototype evidence only; soft edges, complex architecture and broader depth solution remain open |
| R-21 | Baked illustration lighting, runtime character light, ground contact and shadows may disagree | Define/test a shared visual policy, including stairs/elevation, interiors and floor visibility; no natural-lighting claim from primitives |
| R-22 | Detailed images can impose download/decoded/texture memory and overlapping-pixel costs | Measure art quality variants, chunk residency and simultaneous rigged characters on named browsers/integrated GPUs; hybrid does not establish 4 GB support |
| R-23 | Logical footprints/anchors may drift with pixel resolution, transparent margins or art updates | Separate physical dimensions, placement anchors, visual offsets, orientation and quality metadata; test revisions/resolution changes and chunk seams |
| R-24 | Current catalog is smaller than the unified production design | GLB1/preview PNG2 preserved; environment3 and character4, quality variants, bounded registration and one native rig/animation profile work. WebP/general glTF packages/retargeting and production catalog remain future work |
| R-25 | Layered equipment and varied adult bodies can clip, expose hidden regions or break animations | Demonstrate rig/body/garment fit, coverage, mesh visibility, sockets and live swaps; exact profiles unresolved; appearance remains independent of progression/class |
| R-26 | A new art revision could silently change collision/navigation or campaign history | Immutable visual/physical package dependencies and pinned references; runtime art-only update proof must preserve placement, physical behavior and state |
| R-27 | Roadmap or partial visual proof could be mistaken for mass-production approval | All ten combined graphical criteria and final camera need recorded owner approval; full Creator Studio and mass assets remain gated |
| R-28 | Late networking/persistence/security design could force visual prototypes to become client authority | Preserve early contracts/data ownership; review new commands, identity/permissions and state before dependent features, not only at V0.0.8/V0.1.0 |
| R-29 | Browser differences can hide CSP/compression/close-timing defects or pause offscreen rendering | Corrected double gzip handling, queued reply/close race and Firefox Zod evaluation attempt; sticky viewport keeps WebKit visible during narrow-layout control use. Actual browser regression suite retains strict CSP and per-browser errors; background simulation remains unproven |
| R-30 | NPC memory or AI GOD retrieval can leak campaign/role secrets through derived stores or provider sessions | Require campaign-instance and viewpoint partitioning, current permission checks, scoped summaries/caches/embeddings/audit; verify cross-instance and revoked-access rejection before AI use |
| R-31 | Generated beliefs/rumors can be mistaken for facts, canon or accepted consequences | Preserve provenance/observer and epistemic/disclosure status; server events and reviewed content establish facts; validate AI proposals and machine-readable mechanics independently of narrative |
| R-32 | Provider coupling or cloud retention can breach privacy boundaries | Independent server-owned local/cloud adapters, minimal scoped context, reviewed transmission/retention/deletion policies and credential/audit access; no provider selected or connected |
| R-33 | Unbounded inference cost/latency or outages can prevent human play | Configurable token/cost/rate/concurrency/time/compute limits, selective inference, bounded retries/cancellation and safe failure; demonstrate AI-disabled and unavailable-provider human-led play |
| R-34 | Autonomous/hybrid GOD can exceed delegation or race human intervention | Explicit campaign-scoped revocable capabilities, human override/handoff and authoritative command arbitration/idempotency; exact V0.12.0 policies require review |
| R-35 | Persistent simulation can duplicate events, overwhelm resources or cross campaign boundaries during catch-up | Deterministic routine behavior, bounded server jobs and campaign-isolated history; V0.13.0 must review pause/resume/offline/recovery/conflict policies and measure budgets; no simulation proof now |
| R-36 | Generated terrain edges and mirrored patterns may remain perceptible | Raw opposite-edge mismatch is measured and disclosed; continuous world-space mirrored/clamped and offset sampling handles the jump, but actual seams/repetition/blend softness require browser and owner review |
| R-37 | Quality/revision swaps and asynchronous chunk changes can amplify memory temporarily | Active/staging pin ownership,32 textures/96MiB estimate,64 JSON cache and49 active/98 transient chunk caps; preserve last valid scene on failure. Engine/browser counters remain partial |
| R-38 | Missing chunks, inconsistent ownership or failed resources can cause holes/jumps | Canonical signed owner identities, chunk hashes/revisions, registered refs and transactional load/unload; missing neighbors are explicit, failed center/registered loads retain old view. Very large/elevated overhangs and huge-coordinate precision remain unverified |
| R-39 | Tracking Next generated type references makes dev/build changes look like authored regressions |9e14685 changed only generated dev references; next-env is now ignored/untracked, typegen and strict route/app/build checks retained; exercise development/production transitions |
| R-40 | Baked illustrated buildings are not full3D geometry or final lighting/occlusion | Camera-facing planes preserve image proportions, footprints are descriptive, basic supporting geometry remains separate; natural depth/interiors/complete physical behavior await V0.0.5 and owner approval |
| R-41 | Detailed original/standard artwork and serial loads increase startup/download cost | Prepared384px variants avoid full-size downloads; shared resident resources and immutable image HTTP cache reduce repetition. Record actual cold/warm/quality/chunk tradeoffs versus V0.0.1 rather than infer low-end readiness |

| R-42 | Source and generated character art may be mistaken for production-approved material | CC0 source/GPL tooling/project-derived rights distinguished; recorded pins/recipe; owner reviews proportions, gait and clothes before library expansion |
| R-43 | GLB parser/skin/import can accept unsafe or incompatible content | Bounded structural and binary checks, exact profile/rest/clips, safe registered paths, no URIs/extensions; invalid metadata/hash/model cases tested; no general upload |
| R-44 | Cached model metadata, stale revision or reload failure can corrupt the current actor | Revalidate cached stats/profile, immutable hashes, atomic candidate swap, retain last good body/position, bounded two-template cache and explicit retry |
| R-45 | Root reset/input sticking/late streams can move actor into absent scenery | Actor outside chunks, focus/key release, local intent lease/sequence, required-owner check,8m preload and explicit blocked state; full collision/navigation deferred |
| R-46 | Gait, planted feet, illustrated depth and lighting remain approximate | Flat y0 and lightweight contact shadow only; ankle telemetry is not foot IK; fixed-view partial cutouts can hide character; V0.0.5 and owner visual review required |
| R-47 | New rest profile or equipment can break skinning/coverage | Only one exact53-bone A-rest profile/three clips supported; separate meshes/descriptors do not prove retargeting or interchangeable clothing; reviewV0.0.4 contracts first |
| R-48 | Microbenchmark gains may be confused with low-end support or full memory reclamation | Same-build metadata experiment and actual browser cohort; code/cache/order/camera confounds disclosed; engine/JS estimates partial;4GB/integrated GPU and Safari unverified |
| R-49 | Local presentation intentions could be promoted into authoritative NPC/AI controls | No canonical rules/persistence/permission via preview; future server validates campaign, actor, delegation, mechanics and idempotent actions; Supplement002 isolation/optional-AI gates retained |

| R-50 | Firefox standard character scene is slower than the prior environmental-only study | Record actual frame/startup/quality and animation-toggle costs; initial final samples35–37FPS versus prior50–51. Functional checks do not establish the later performance milestone; optimize under reviewed scope before low-end or multiple-character claims |

| R-51 | Modular parts can add duplicate rigs, invalid cached bindings or excess render work | One live skeleton/player, named Skin extraction, actual group/create/dispose/draw counters, native 22-model checks and repeated Web swaps; validate cached body/part/bind metadata again |
| R-52 | Coverage can expose anatomy, remove sleeves or imply protection | Mandatory underwear, pelvis anatomy omitted, explicit highest-layer regions and restoration tests; visual coverage only; owner fit review pending |
| R-53 | Props may align at rest but drift in animation | Known rest-space conversion, actual BoneAttachment3D and animated native world-position checks; open-hand grip remains provisional, no IK/combat proof |
| R-54 | Concurrent changes or failed loads can leave a partial appearance | Invisible candidate group, latest sequence, retained old look and restored controls; explicit reload/retry and initial teardown |
| R-55 | Authoring exports can vary despite pinned tools | Canonical rigid topology before triangulation; retain rounded boots rather than unstable decimation; compare expanded geometry, named weights/binds and animation semantics after a fresh build; pin released bytes |
| R-56 | Separate GLBs repeat transport rig/clip overhead | Live controllers are shared, but standalone files carry compatible metadata/animation; measure bytes/startup and defer mesh/clip package optimization |
| R-57 | Unattended technical authority can be confused with final acceptance | Supplement 003 authorizes reversible technical work/publication; retain ten Pending owner gates and stop before V0.0.5 implementation |

| R-58 | A female body or future morph can be labeled compatible without an actual garment fit | Two deliberate fit IDs, fitted linen/trouser/chest GLBs, preserved shared extremities, both-body native/browser checks; unsupported body/quality combinations fail closed; no universal fit claim |
| R-59 | JSON reconstruction can silently resolve newer resources or imply a saved authoritative character | Bounded strict definition pins catalog/profile, body/slots, revisions/quality hashes and palettes; mismatches fail closed, native equivalence checked; no account/campaign persistence |
| R-60 | Repeated body/quality changes can reset controllers or retain duplicate meshes/anchors | Retain actual native skeleton/player IDs and actor/controller, stage mesh groups, measure body create/dispose and visible-group counts, test12 body replacements and seven animated anchors |

| R-61 | Local graphical stress may be mistaken for connected-player capacity | Separate 1/2/4/8/12/13/24 real-rig matrices and measured limits; no network sessions, canonical actions or multiplayer capacity claim. |
| R-62 | Visual reconstruction can reset background position or cadence | Transfer the existing motion, route target/pause, gait/phase and matching carry blend; long-route actual browser displacement and continued-phase checks, with no persistent removed-actor cache. |
| R-63 | Coalesced pose evaluation can create large-step grounding defects | Consume only accumulated physics time, preserve all foot correction queries, and retain separate coarse/alternating-delta native checks. Rejected ground-query shortcut produced 4.315mm penetration and was removed. Deferred skinning/rendering remains a bottleneck. |
| R-64 | Nominal cache or process counters can imply a total memory guarantee | Retained Low image estimate is 32MiB after commit, with validated old-view staging within 96MiB. Partial engine/JS/private-commit/working-set counters and bounded soaks do not prove total GPU residency, zero leakage or 4GB support. |

No open choice is silently settled by a placeholder value. In particular, asset
scale does not establish canonical body dimensions, the transport hello does not
establish authentication, and liveness does not establish database readiness.
