# Provisional graphical quality profiles

The initial shared schema and profiles live in
[quality.ts](../packages/contracts/src/quality.ts). Names, values and permanent
thresholds remain provisional. Retained-budget changes apply to the current
village and graphical lab; the five historical reference previews preserve
their documented96MiB hot-swap retention and resident-texture reuse checks.
The safe larger reads/parallel request path is shared. These are presentation settings, with no
attributes, equipment eligibility, action allowance or other game-state fields.

| Setting | Standard | Low | Physical/state boundary |
| --- | --- | --- | --- |
| Environment artwork | Existing standard derivatives, up to1024 pixels in the registered set | Existing low derivatives, up to512 pixels; new village cutouts384 | Same asset anchors, physical dimensions, placements and definitions |
| Character detail | Registered standard GLBs | Registered reduced GLBs | Same53-bone rest/attachment profile, position and appearance identities |
| Character textures | Existing flat palette materials | Same palette system | No new texture-resolution tier or permanently combined model |
| Shadows/light | Directional plus contact and the existing local light | Contact-only; local light disabled | No changed collision, walkable surface, doorway or route eligibility |
| Background skeletal pose budget | Up to 60Hz | Up to 30Hz | At most one pose batch per rendered frame consumes accumulated physics time. Foreground animation and physical movement retain their original fixed rate. |
| Retained image-cache estimate |96MiB /32 entries |32MiB /24 entries after commit | A quality transition retains the old validated view within the existing96MiB staging ceiling; peak GPU/browser residency is not this estimate |
| Texture request batching |Up to4 |Up to4 | In-flight byte/count reservations, same-hash coordination, complete batch drain and unchanged integrity checks |
| HTTP read buffer |At most1MiB per request, bounded by request size |Same | Existing response caps, timeout and redirect refusal retained |
| Nearby chunk radius |2 for16m chunks |Same | Preserves the current physical-support availability while visual/physical streaming still share nearby ownership |
| Environmental density and placement |Authored fixture |Same | Reducing arbitrary objects could remove important occluders or landmarks; no density culling is claimed |

Visible distance, density, per-actor animation LOD and character texture tiers
were considered. They remain unchanged where this build cannot safely separate
them from existing support availability, authored appearance or the demonstrated
camera. Future independently authoritative physical state can support a separate
visual-distance policy after appropriate review. The expanded example's world
bounds and registry count are fixture data, not permanent architecture limits.

After a successful swap, inactive old-quality textures are evicted to the
selected retained budget. Returning to Standard may intentionally download its
evicted images again; a lower memory target trades cache reuse for retention.
Eviction never removes active or staging pins. The current registered Low set
fits the target; these measured fixture results are not a universal admission
guarantee for a future larger catalog. Review profile admission before allowing
content whose required pinned set exceeds its retained target. The existing
96MiB in-flight/transition ceiling remains the hard loader bound.
Queued old scene nodes and driver allocations can survive briefly after commit.
Rebuilding a background's visual wardrobe transfers its existing motion object,
route target, pause, gait and animation phase. An unchanged equipment mode also
retains its carry blend. These short-lived transfer snapshots do not persist
removed actors. The long-route browser check observes actual displacement away
from spawn across quality, body and shield changes.
Texture counters, source bytes and available JS heap remain partial indicators,
not total WASM/native/GPU residency or proof of support on a4GB computer.

The browser reports must distinguish theoretical reductions from measured
startup, frame-time and memory results. A lower-cost profile need not produce a
higher instantaneous FPS sample in every browser or scene. Physical Apple/mobile,
integrated-GPU and approximately4GB hardware acceptance remains unverified until
actual representative testing occurs.
