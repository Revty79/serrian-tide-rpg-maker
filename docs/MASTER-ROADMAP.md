# Master roadmap

Architectural Supplement 001 supplies the revised early sequence. Only
**V0.0.1** is authorized by docs/specifications/V0.0.1-REQUEST.md; V0.0.0 and
Supplement 001 are approved. Each later build needs its own approved scope.
Version numbers describe outcomes, not permission, dates or capability claims.

| Milestone | Intended outcome | Gate/dependency |
| --- | --- | --- |
| V0.0.0 | Application architecture, independent repository and development environment, revised for hybrid rendering | Approved for progression; unavailable database/hardware evidence remains explicit |
| V0.0.1 | Browser-based hybrid rendering environment: illustrated assets and 3D geometry inside the website, runtime art revisions, zoom and bounded transport | Implemented for owner review; COMPLETION-V0.0.1.md; no animation/customization system implied |
| V0.0.2 | Detailed 2D terrain and environmental asset rendering | Bounded licensed/original test art; seamless transitions, perspective, anchors, runtime loading and chunk boundaries |
| V0.0.3 | Animated 3D character movement | Reviewed rig/animation test asset, input/authority contracts and natural visual motion; no invented RPG movement rules |
| V0.0.4 | Character customization and equipment swapping | Rigged base bodies, removable/layered equipment, fit/coverage/attachments; appearance separate from progression |
| V0.0.5 | Environmental collision, lighting, depth and occlusion | Browser-tested mixed-asset perspective, transparency, ground contact, stairs/elevation, interiors and navigation; reviewed authority boundaries |
| V0.0.6 | Polished playable demonstration village | Assemble bounded approved test assets and previous systems; this is not mass production or full Creator Studio |
| V0.0.7 | Browser performance and graphical quality validation | Named hardware/browser matrix, texture/quality settings, download/memory/frame-time measurements and simultaneous animated characters |
| V0.0.8 | Multiplayer demonstration | Reviewed identity/session/permission and synchronization contracts, limited persistence as needed, reconnection and measured load; demo is not production-session acceptance |
| V0.1.0 | Production accounts, campaigns and session foundation | Hardened identity, invitations/readiness, authorization, durable state/reconnect, audit, backup/restore and operational acceptance |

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

Later version numbers/dependencies will be assigned through reviewed build plans.
The following objectives from the original roadmap remain required:

| Objective | Dependency / retained scope |
| --- | --- |
| Content foundation | Unified versioned/licensed catalog, immutable world templates and pinned campaign instances, bounded chunk storage/loading/rendering; independently updateable artwork |
| Creator/runtime workflow | After graphical approval, create → publish → play without Godot or application rebuilds; premade mixed assets, placement/scale/permitted rotation, footprints, doors/stairs/transitions, floors and NPC/creature placement |
| Character-system expansion | Extend V0.0.4 to approved races/adult body proportions, facial/skin/hair choices, clothing compatibility/coverage and reusable animations; no class-based appearance restrictions |
| Canonical mechanics | Implement separately supplied/reviewed classless Serrian Tide specifications and migration packages on the authoritative server |
| Persistent multiplayer campaigns | Expand V0.0.8/V0.1.0 proof toward measured 2–12 players plus GOD, invitations, readiness, reconnection and durable campaign operation |
| Player, GOD and Administration environments | Preserve the four-environment product alongside Creator Studio, with reviewed role/permission boundaries |
| Human, AI and hybrid GOD | Reviewed orchestration through the same authoritative command/permission pipeline; canon/privacy/tool boundaries and audit |
| Expansion and release | Larger expandable worlds, browser and desktop play, adjustable quality, distribution licensing, security/restore/operations and explicitly authorized deployment |

No experimental 2D prototype, existing website/database or Atlas integration is
introduced. Current stop is V0.0.1 owner review; do not begin V0.0.2.
