# Project vision

Serrian Tide RPG Maker is a new, standalone, browser-first interactive virtual
tabletop and RPG creation platform. It combines tabletop freedom, RPG Maker-style
creative tools, persistent multiplayer campaigns and an explorable rendered RPG.
Players will control characters, interact with environments and objects, and
experience adventures together.

The owner-approved graphical direction is fully animated, customizable **3D
characters within predominantly 2D illustrated environments**, supported by
lightweight 3D geometry. The environment retains three-dimensional coordinates
and may mix both asset types wherever useful. This supersedes fully modeled 3D
environment requirements; it does not reduce the product to a token-based VTT.

The website is the primary application. Godot provides visualization, animation,
input, cameras and interactive presentation. An independent game server owns
rules, permissions, synchronization, authoritative state, persistence and future
AI operations. PostgreSQL stores permanent content and campaign state.

The long-term product includes Player Environment, Creator Studio, GOD
Environment and Administration; modular animated bodies and equipment; varied
races/proportions; chunked expandable worlds; modular terrain, buildings,
interiors and dungeons; runtime content without engine rebuilds; independently
versioned world templates and campaign instances; invitations, readiness,
reconnection and persistence for 2–12 players plus the GOD; human, AI and hybrid
GOD operation; browser and desktop play; adjustable graphics quality; and the
existing classless Serrian Tide system supplied through reviewed specifications.

Architectural Supplement 002 makes intelligent NPCs (V0.11.0), autonomous AI GOD
and hybrid human/AI GOD operation (V0.12.0), and persistent living world simulation
(V0.13.0) explicit core requirements. Campaign AI is optional: human-led play
remains usable without an AI service. Routine NPC activity should be deterministic
where practical; inference serves meaningful dialogue, decisions, storytelling
and authorized actions. Local/cloud providers sit behind an independent server
interface with configurable limits, privacy, audit and graceful failure.

All AI actions pass authoritative command/permission/mechanics validation. AI
cannot directly mutate databases or receive unrestricted knowledge. NPC memory
and AI GOD knowledge stay within authorized campaign instances and viewpoints,
with established facts distinguished from beliefs, rumors and secret disclosure.
The roadmap introduces prerequisite structures during earlier reviewed work;
detailed AI subversions remain provisional. This planning update preserves the
hybrid direction and authorizes no AI implementation in graphical milestones.

Graphics should be attractive, optimized and stylized. Inexpensive integrated-GPU
computers with about 4 GB RAM are an **aspirational measured player target**, not a
capability claim. Browser compatibility is a continuing release gate.

The visual target is high-quality illustrated fantasy environments, detailed
characters with natural adult proportions, smooth animation, seamless terrain
transitions, consistent perspective, appropriate lighting/shadows, natural depth
and occlusion, and a clean modern interface. Avoid visibly repetitive small tiles
and a low-resolution 1990s RPG appearance. The prior 32×32 pixel-art standard is
superseded; world measurements and placement grids are independent of artwork
resolution. Final camera specification follows owner review of a demonstration;
a restricted elevated view with adjustable zoom is the initial recommendation.

Characters use rigged customizable base bodies, independently removable clothing,
interchangeable armor, visible weapons/shields and layered accessories. Body,
race, skin, hair and facial variation, reusable animations, attachments, coverage
and clothing compatibility must support live appearance updates. Appearance is
separate from mechanical progression; asset choices must not invent classes or
class restrictions in Serrian Tide's classless system.

Creator Studio will eventually assemble premade artwork and mixed-dimensional
assets, collision footprints, doors/stairs/transitions and multiple floors without
requiring the Godot editor. Chunked storage/loading/rendering and a unified,
versioned, licensed runtime asset catalog must support artwork updates without
recompiling the application. The full graphical demonstration must receive owner
approval before mass asset production or full Creator Studio development.

The existing Serrian Tide website, its databases, Atlas, and experimental 2D
prototype are outside the foundation. Canonical content/mechanics will enter
only through separately reviewed specifications and migration packages. No
replacement mechanics are authorized.

V0.0.0 creates the repository, component boundaries, schemas, tooling, minimal
launchable applications, database isolation, assets conventions and documentation.
The foundation was reviewed and approved for V0.0.1. The owner's original request is preserved in
`specifications/V0.0.0-REQUEST.md`. The later
`specifications/ARCHITECTURAL-SUPPLEMENT-001.md` takes precedence where its visual
direction and milestone sequence differ. All compatible original requirements
remain in effect. The subsequent specifications/V0.0.1-REQUEST.md explicitly
authorizes the first hybrid preview and its checkpoint push, while excluding
public deployment and V0.0.2. Chrome, Edge, Firefox and Safari are intended browser
targets; actual cross-browser and hardware evidence remains a continuing gate.
The AI supplement is preserved in
[specifications/ARCHITECTURAL-SUPPLEMENT-002.md](specifications/ARCHITECTURAL-SUPPLEMENT-002.md);
it does not supersede the current graphical review/authorization boundaries.
Historical progression: the later [V0.0.2 request](specifications/V0.0.2-REQUEST.md) authorizes progression
from9e14685 into the bounded environmental rendering/asset/chunk study and its
checkpoint push. It preserves both supplements and excludes full editors,
characters, gameplay/persistence, AI and public deployment. Stop after V0.0.2 for
owner review; final graphical/camera/hardware/production-asset approval and V0.0.3
authorization remain separate.

The subsequent V0.0.3 request and Architectural Supplement 003 authorize the
bounded animated character and modular appearance demonstrations. Supplement 003
explicitly removes the intermediate V0.0.3 to V0.0.4 approval stop, delegates
reversible technical choices and requires separate reproducible GitHub checkpoints.
It preserves hybrid rendering, authoritative mechanics, future optional campaign-
isolated AI, standalone application/data and the full owner graphical gate.
Current stop is after V0.0.4 and its provisional V0.0.5 recommendation, before
V0.0.5 implementation. Owner artistic/gameplay/hardware acceptance remains pending.
