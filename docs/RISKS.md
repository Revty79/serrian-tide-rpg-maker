# Technical risks and unresolved decisions

As of V0.0.0, 2026-11-29. These are explicit next-review inputs, not capability
claims or permission to expand scope.

| ID | Risk / dependency | Present evidence and next resolution |
| --- | --- | --- |
| R-01 | Browser WASM/WebGL2 startup, memory and context loss on low-end devices | Headless scene proof only; export/browser/profile gate in V0.0.1 |
| R-02 | ~4 GB RAM / integrated GPU target may be below practical browser needs | Aspirational; choose reference hardware and record runtime memory/frame time; dev-machine needs differ |
| R-03 | Single-thread CPU limits vs multithread COOP/COEP integration costs | Single-thread baseline; measure before enabling threads |
| R-04 | Safari/mobile rendering, audio, memory, focus and browser lifecycle | No implied pass; actual named OS/browser/device matrix required |
| R-05 | Node ws and Godot protocol interoperability | TS probe tested; GDScript WebSocketPeer/JSON parity and embed bridge remain next-slice work |
| R-06 | Physics, server tick, prediction, reconciliation, latency and 13 participants | Undecided, unmeasured; no engine/client authority or claimed multiplayer capacity |
| R-07 | Canon mechanics/content not supplied | Implementation blocked on separately reviewed specifications; do not infer rules |
| R-08 | Modular clothing, race proportions and skeleton interoperability | No rig selected; orientation/scale/retarget proof and visual approval required |
| R-09 | Expandable worlds, chunk sizes and template/campaign version compatibility | Separation designed; concrete schema and streaming budgets deferred |
| R-10 | Identity, invitations, permissions and reconnect ticket security | No accounts/session state; current Origin restriction is not authentication; public exposure prohibited |
| R-11 | DB SQL and container build execution unavailable on workstation | Docker/psql absent; run documented isolated checks before persistence work |
| R-12 | Export-template availability and identical editor/export versions | Exact 4.7.2 pin and digests recorded; templates not installed, export not proven |
| R-13 | Generated content, uploads and AI operations can cross trust/canon/privacy boundaries | Declarative reviewed content and same authorized intent pipeline proposed; policies require review |
| R-14 | Backups, restore, storage/CDN, TLS, secrets and deployment topology | Deferred before real campaign data or external hosting; Dockerfiles are not deployment acceptance |
| R-15 | Licensing of engine/export dependencies, source assets and future third-party content | Original primitive placeholder only; inventory/attribution and owner project license required before distribution |
| R-16 | Toolchain security/support drift | Exact lockfile and dated verification; audit and review before upgrades; do not force incompatible peer dependencies |
| R-17 | Configured remote is public and initially empty | Local checkpoint only; public origin verified as Revty79/serrian-tide-rpg-maker; no public push or remote CI performed |
| R-18 | Owner acceptance remains pending | Technical checks do not grant visual/product or next-build approval |

No open choice is silently settled by a placeholder value. In particular, asset
scale does not establish canonical body dimensions, the transport hello does not
establish authentication, and liveness does not establish database readiness.
