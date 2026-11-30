# Windows V0.0.5 launch and review

Use this independent checkout, not the original Serrian Tide website. No database,
AI account or Blender installation is required for the supplied runtime assets.
Pinned versions and optional authoring tools remain in `toolchain.json`.

## Build and launch

Close this project's preview processes before rebuilding: Windows can lock the
running Next standalone directory (`EBUSY`). Do not stop unrelated Node processes.

```powershell
Set-Location D:\serrian-tide-rpg-maker
npm.cmd ci
npm.cmd run setup
npm.cmd run validate
npm.cmd run godot:check
npm.cmd run godot:export
```

`setup` preserves existing local configuration. If the pinned Godot Standard SDK/
matching templates are missing, run `npm.cmd run godot:bootstrap`, then repeat the
checks/export. Do not use .NET, another Godot release or mismatched templates.

Start compiled services in two separate PowerShell terminals in this directory:

```powershell
node apps/server/dist/index.js
```

```powershell
node scripts/start-web.mjs
```

Open [http://127.0.0.1:3100/physical](http://127.0.0.1:3100/physical), or use the
home page's Open graphical preview link. Server listens on127.0.0.1:4100. This is
a local compiled preview, not a public/home-server deployment. `start-web.mjs`
copies generated public/static output into the standalone build; stop/restart it
after a new export/build so it serves the matching files. Ctrl+C closes each
foreground service when review is finished.

For development after shared build/export, `npm.cmd run dev` launches the website
and independent server together. Keep one service pair, not compiled and dev
copies competing for the same ports.

## Owner demonstration

1. Select Standard detail, Launch environment and wait for Environment ready plus
   verified appearance/character/environment/physical/server statuses. Startup
   measurements and browser limits are in [PERFORMANCE-V0.0.5.md](PERFORMANCE-V0.0.5.md).
2. Choose the adult male/female body, palettes, separate layers, Armor study or
   Staff study; inspect sword/shield or carried props while moving. Portable
   appearance JSON reconstruction remains available under the appearance controls.
3. Focus the canvas with Control traveler. WASD/arrows walk; Shift runs; release
   stands idle. Escape releases focus. Inspect environment/middle drag pans;
   Follow traveler/Home returns; wheel or buttons zoom within8–18m.
4. Set Destination X0, Z3 and Travel to destination. Hold W toward the visible
   marker/plinth, then W+D to slide around it. The physical study deliberately
   stops solids rather than allowing the earlier unconstrained graphical travel.
5. Choose Workshop doorstep. Inside workshop initially reports no available route.
   Try walking north at its closed door. Approach and use Open nearby door or E.
6. Travel to X6, Z-4 and attempt Close nearby door: occupied doorway closure is
   refused. Choose Inside workshop, observe the cutaway/floor/walls, then return
   to the doorstep. Close the door from clear space. State resets on relaunch.
7. Choose Ramp foot. Walk right onto the .96m terrace, watching foot contact and
   vertical camera follow. Move toward X-4,Z10 and walk south down the six stairs;
   reverse north to ascend. Try Raised terrace to see deterministic routing.
8. Change graphical quality while elevated. Position/floor/collision remain the
   same; low uses prepared small textures/models and contact-only shadows.
9. Choose In front of the oak and Behind the oak, then compare close/wide zoom.
   Foliage can partially cover the character through spatial depth and alpha masks.
   Owner judgment on edges, depth, baked lighting and character visibility remains
   pending; these are actual study assets, not final universal art standards.
10. Run east/west across chunk boundaries, away from the workshop/obstacles. Gold
    lines at±32m mark demonstration limits. Preview measurements exposes active
    chunks, collision/path timings, geometry and partial memory observations.
11. Repeat entry/exit and appearance/body/quality changes. Stop travel cancels a
    route; keyboard takes over. A local route does not grant canonical movement.
12. Exit environment, relaunch and Return to website. Each exit removes the engine
    iframe. No character/campaign/door state is saved to a database.

Buttons use currently loaded local physical support. Long routes beyond the
bounded search can reject; use keyboard travel rather than expecting whole-world
navigation. Click-to-travel projects onto ground y0; elevated targets are better
selected with the named points/coordinate form in this bounded study.

## Checks, independent revisions and recovery

With compiled services running, execute suites **sequentially**:

```powershell
npm.cmd run smoke
npm.cmd run physical:check
$env:PREVIEW_BROWSER = 'chrome'
$env:PREVIEW_SERVICE_MODE = 'compiled services; Godot Web Compatibility'
$env:PREVIEW_EVIDENCE_ROOT = '.local/evidence/v0.0.5/local-review'
npm.cmd run physical:test
npm.cmd run appearance:test
npm.cmd run character:test
npm.cmd run environment:test
npm.cmd run preview:test
```

Other harness browser values are `msedge`, `firefox`, `webkit`. Install Playwright
Firefox/WebKit runtimes if absent (`npx.cmd playwright install firefox webkit`).
Windows Playwright WebKit is not Safari/iOS acceptance. A narrow viewport is not
a physical phone/touch test. Run on named hardware and preserve failed receipts.

Harnesses deliberately inject faults and temporarily register immutable test
revisions, with source backups under each evidence directory's `recovery` folder.
They restore files in `finally`. After a forced interruption, inspect the saved
recovery receipt and `git diff` before retrying. For physical testing, restore only
`assets/scenes/physical/world.json` from its matching `recovery/physical-world.json`;
verify the temporary `physical-xp0-zp0-r9001.json` is unregistered before removing
that exact known fixture. Never reset/clean the whole checkout. Other suites have
their own catalog/provenance/chunk backups and reserved revision files.

Physical data failure pauses travel and keeps the previous character/position.
Restore registered definitions and select Reload physical world. Initial failure
removes the incomplete runtime and offers Retry environment. Missing/invalid
graphical resources retain the earlier explicit recovery controls. A quality
change does not authorize replacing physical definitions or mechanics.

`npm.cmd run physical:check` reproduces the deliberate immutable JSON recipe; it
does not infer physics from artwork. See [PHYSICAL-WORLD.md](PHYSICAL-WORLD.md) for
new physical revisions and the existing appearance/environment pipeline guides
for immutable graphical revisions. Do not overwrite published assets. No mass
artwork, full Creator or actual Serrian Tide gameplay is included.

The [canonical audit](CANONICAL-MECHANICS-AUDIT.md),
[rules proposal](RULES-INTEGRATION-PLAN.md),
[proposed roadmap](PROPOSED-DEPENDENCY-ROADMAP.md) and
[V006 recommendation](V0.0.6-PLAN.md) are review documents only. Stop after V005;
do not start V006 or canonical implementation without owner authorization.
