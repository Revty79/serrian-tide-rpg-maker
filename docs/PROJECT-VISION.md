# Project vision

Serrian Tide RPG Maker is a new, standalone, browser-first interactive 3D virtual
tabletop and RPG creation platform. It combines tabletop freedom, RPG Maker-style
creative tools, persistent multiplayer campaigns and an explorable rendered RPG.
Players will control characters, interact with environments and objects, and
experience adventures together.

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

Graphics should be attractive, optimized and stylized. Inexpensive integrated-GPU
computers with about 4 GB RAM are an **aspirational measured player target**, not a
capability claim. Browser compatibility is a continuing release gate.

The existing Serrian Tide website, its databases, Atlas, and experimental 2D
prototype are outside the foundation. Canonical content/mechanics will enter
only through separately reviewed specifications and migration packages. No
replacement mechanics are authorized.

V0.0.0 creates the repository, component boundaries, schemas, tooling, minimal
launchable applications, database isolation, assets conventions and documentation.
It stops for foundation review. The owner's original request is preserved in
`specifications/V0.0.0-REQUEST.md`.
