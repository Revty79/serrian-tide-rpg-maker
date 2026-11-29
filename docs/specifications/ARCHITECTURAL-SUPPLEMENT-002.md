# Architectural Supplement 002 — AI Integration Roadmap

Intelligent NPCs, autonomous AI GOD operation and hybrid human/AI GOD operation are core project requirements.

Update the master roadmap, architecture documentation and decision register to explicitly include:

- V0.11.0 — Intelligent NPCs.
- V0.12.0 — AI GOD and hybrid GOD operation.
- V0.13.0 — Persistent living world simulation.

AI prerequisites must be introduced incrementally during earlier milestones, including:

- Versioned authoritative action interfaces.
- NPC navigation and character action controls.
- Campaign-scoped permissions and persistent event history.
- Structured world and character knowledge.
- Machine-readable Serrian Tide mechanics.
- NPC personality, relationship, schedule and memory structures.
- Human GOD world intervention interfaces.
- Structured quest, adventure and consequence tracking.

AI must operate through the authoritative game server and its validated permission and command interfaces. AI must not bypass Serrian Tide mechanics, directly mutate databases or receive unrestricted world knowledge.

NPC memories and AI GOD knowledge must remain isolated to their authorized campaign instances. Distinguish established facts from beliefs, rumors and secrets.

Support future local and cloud AI providers through an independent provider interface. Include configurable usage limits, privacy boundaries, audit records and graceful failure handling.

Ordinary NPC activities should use traditional deterministic behavior wherever practical. AI inference should be invoked for meaningful dialogue, decisions, storytelling and authorized actions rather than continuously processing every NPC.

AI functionality must remain optional. Human-led campaigns must remain playable without an AI service.

This supplement is a roadmap and architectural planning update only. Do not implement the full AI systems during the current graphical development milestones.

Preserve the approved hybrid rendering direction and all previously authorized development work. Record detailed AI implementation subversions as provisional until their respective builds are reviewed.
