# Serrian Tide RPG Maker
## Architectural Supplement 001 — Hybrid Rendering Direction

### 1. Purpose

Following additional graphical and asset production discussions, the project owner has approved a revised graphical direction.

Serrian Tide RPG Maker will use **fully animated, customizable 3D characters within predominantly 2D illustrated environments**, supported by lightweight 3D geometry.

This supplement supersedes previous requirements for fully modeled 3D environments. All other approved project requirements remain in effect.

### 2. Core product vision

The application remains a browser-first interactive virtual tabletop and RPG creation platform.

Players must be able to physically control their characters, explore environments, interact with objects, participate in combat and experience adventures within a rendered world.

This is not a traditional token-based VTT.

### 3. Approved rendering direction

Use Godot 4 Standard, GDScript and the Compatibility renderer, subject to continued browser compatibility validation.

The gameplay environment should exist within a three-dimensional coordinate space while supporting both 2D and 3D visual assets.

**Primarily 3D assets:**

- Player characters.
- NPCs.
- Creatures.
- Character bodies.
- Clothing and armor.
- Weapons and shields.
- Character accessories.
- Skeletal animations.
- Collision and navigation geometry.

**Primarily 2D environmental assets:**

- Detailed terrain textures.
- Buildings and architectural artwork.
- Trees and vegetation.
- Furniture.
- Environmental decorations.
- Dungeon artwork.
- Background scenery.
- Inventory icons and portraits.

Lightweight 3D geometry may support elevation, terrain, walls, stairs, water, collision, navigation, lighting and environmental depth.

Individual environmental assets may use full 3D geometry when it provides a meaningful advantage.

Do not enforce a rigid separation that prevents mixing asset types within the same environment.

### 4. Visual quality requirements

The owner does not want the application to resemble a low-resolution 1990s RPG.

Prioritize:

- High-quality illustrated fantasy environments.
- Detailed character models.
- Natural character proportions.
- Smooth animations.
- Seamless terrain transitions.
- Consistent environmental perspective.
- Appropriate lighting and shadows.
- Natural environmental depth and occlusion.
- A clean, modern interface.

Avoid excessive reliance on small, visibly repetitive tiles.

Logical placement grids and world measurements must remain independent of artwork resolution.

The previous 32 × 32 pixel-art standard is superseded.

### 5. Character system

Characters must be constructed from customizable, rigged base bodies rather than permanently dressed models.

The architecture must accommodate:

- Multiple adult body types and anatomical proportions.
- Different races.
- Customizable skin, hair and facial features.
- Independently removable clothing.
- Interchangeable armor.
- Visible weapons and shields.
- Layered equipment and accessories.
- Reusable skeletal animations.
- Equipment attachment points.
- Body and clothing compatibility.
- Appropriate body coverage and mesh visibility to prevent clipping.
- Real-time appearance updates.

Character appearance must remain independent of mechanical character progression.

Serrian Tide is classless. Visual equipment choices must not introduce artificial character-class restrictions.

### 6. Environment creation

Creator Studio must eventually allow users to construct worlds without opening the Godot development environment.

Support simple creation workflows using:

- Premade terrain artwork.
- Premade buildings.
- Modular architectural components.
- Trees and vegetation.
- Interior furnishings.
- Dungeon components.
- Adjustable placement, scale and permitted rotation.
- Collision footprints.
- Doors, stairs and map transitions.
- Multiple floors.
- NPC and creature placement.

Large maps must use chunk-based storage, loading and rendering.

Do not repeat the limitations of the experimental 2D map maker or the existing Atlas system.

### 7. Asset architecture

Establish a unified asset catalog capable of supporting:

- PNG and WebP environmental artwork.
- GLB/glTF 3D models.
- Skeletal animation resources.
- Materials and textures.
- Collision geometry.
- Multiple graphical quality levels.
- Permanent asset identifiers.
- Versioned asset packages.
- Asset licensing and attribution.
- Runtime asset loading.
- Independent artwork updates.

Asset metadata should support physical dimensions, placement anchors, collision footprints, visual offsets, rendering type, orientation restrictions, quality variants and compatibility information.

New artwork must not require recompiling the entire application.

Do not begin mass-producing assets until the visual pipeline has been tested and approved.

### 8. Camera and perspective

The initial recommendation is a fixed or restricted elevated camera perspective with adjustable zoom.

Do not assume unrestricted camera rotation.

Investigate how illustrated environmental assets remain visually consistent with animated 3D characters, including:

- Perspective matching.
- Lighting consistency.
- Character occlusion behind buildings and vegetation.
- Ground contact and shadows.
- Transparent artwork rendering.
- Elevation and stairs.
- Interior visibility.

The final camera specification requires owner approval following a visual demonstration.

### 9. Browser-first requirement

Browser functionality remains mandatory.

All rendering architecture decisions must account for:

- Godot web export compatibility.
- Integrated graphics.
- Memory consumption.
- Asset download sizes.
- Dynamic asset loading.
- Texture quality settings.
- Rendering performance.
- Multiple simultaneous animated characters.

Our aspirational minimum hardware target remains inexpensive computers with approximately 4 GB of RAM and integrated graphics.

Do not claim this target has been achieved without appropriate testing.

### 10. Revised initial development roadmap

- **V0.0.0:** Application architecture, repository and development environment.
- **V0.0.1:** Browser-based hybrid rendering environment.
- **V0.0.2:** Detailed 2D terrain and environmental asset rendering.
- **V0.0.3:** Animated 3D character movement.
- **V0.0.4:** Character customization and equipment swapping.
- **V0.0.5:** Environmental collision, lighting, depth and occlusion.
- **V0.0.6:** Polished playable demonstration village.
- **V0.0.7:** Browser performance and graphical quality validation.
- **V0.0.8:** Multiplayer demonstration.
- **V0.1.0:** Production accounts, campaigns and session foundation.

Retain all subsequent major development objectives from the existing master roadmap, adjusting dependencies and numbering where appropriate.

Introduce foundational security, networking contracts and persistence architecture early rather than postponing them until their dedicated milestones.

### 11. First graphical acceptance demonstration

Before committing to large-scale asset production, demonstrate:

1. A detailed illustrated environment running inside the website.
2. A fully animated 3D character within that environment.
3. Natural character movement.
4. Clothing, armor and weapon swapping.
5. Consistent character and environmental perspective.
6. Natural depth and occlusion behind environmental objects.
7. Functional collision and navigation.
8. Adjustable camera zoom.
9. Adjustable graphics quality.
10. Measured browser performance.

The owner must approve the visual direction before proceeding to mass asset production or full Creator Studio development.

### 12. Current authorization

Continue the previously authorized V0.0.0 foundation work.

Update the architecture documentation, master roadmap, decision register, asset standards and development ledger to incorporate this supplement.

Preserve all completed work that remains compatible.

Do not restart unrelated components.

Do not begin V0.0.1 implementation until V0.0.0 has been reviewed and approved.

Include a summary of architectural changes, potential risks and any unresolved technical decisions in the V0.0.0 completion report.