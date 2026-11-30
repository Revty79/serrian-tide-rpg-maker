# V0.0.3 Windows launch and owner review

Use this independent repository. Node 24.18.0/npm 12.2.1, Godot Standard 4.7.2
Compatibility and matching Web templates remain pinned. Players need a compatible
browser only. Database, Blender and MPFB are not required to play the preview.

## Launch

Fresh checkout, PowerShell:

```powershell
Set-Location -LiteralPath 'D:\serrian-tide-rpg-maker'
npm.cmd ci
npm.cmd run setup
npm.cmd run godot:bootstrap
npm.cmd run godot:export
npm.cmd run dev
```

Already provisioned and exported: `npm.cmd run dev`. Open
**http://127.0.0.1:3100/character**, or use the website's graphical-preview link.
Use 127.0.0.1 consistently. /environment and /preview retain earlier studies.
Setup preserves existing private configuration; generated exports/caches stay
ignored. Restart both processes after changing shared contracts.

Production verification: stop only this project's owned services before building,
then run `npm.cmd run validate` and `npm.cmd run godot:export`. In terminal A:

```powershell
Set-Location -LiteralPath 'D:\serrian-tide-rpg-maker'
npm.cmd run start -w @serrian/server
```

In terminal B:

```powershell
Set-Location -LiteralPath 'D:\serrian-tide-rpg-maker'
npm.cmd run start -w @serrian/web
```

Before benchmarking confirm listeners are the compiled server and Next standalone,
not watchers. Do not stop unrelated processes:

```powershell
Get-NetTCPConnection -State Listen -LocalPort 3100,4100 |
  ForEach-Object {
    Get-CimInstance Win32_Process -Filter ('ProcessId = ' + $_.OwningProcess) |
      Select-Object ProcessId,ParentProcessId,ExecutablePath,CommandLine
  }
```

## Owner checks

1. Launch environment; wait for Environment ready, Traveler verified, Environment
   verified and independent server verified. The traveler must be visible in the
   actual illustrated Godot scene. Click Control traveler/canvas to focus it.
2. Use WASD/arrows. Move diagonally and turn; release keys for idle. Hold Shift or
   select Run mode, then Walk mode. These are noncanonical 1.8/3.6 m/s demo values.
   Escape returns website focus and stops held movement. Website typing must not
   move the traveler.
3. Use Follow traveler and zoom in/out (wheel over scene or buttons). Switch to
   Inspect environment to pan without moving the actor, then return to follow.
   Judge the ~35° view, 1.82 m body, scale against buildings/trees, gait and foot contact.
4. Run left/right and forward/back across multiple 16 m boundaries. Nearby chunks
   should change while actor coordinates and animation continue. The small test
   world stops at its boundary. Missing required landscape gives an explicit
   paused-travel status; reload/return to follow permits retry after repair.
5. Switch Standard/Reduced quality while stopped. Scenery and GLB change together;
   location/scale remain stable. Reload character repeatedly; no duplicate actor
   appears. In Preview measurements inspect bones/model/frames/cache counters.
6. Walk behind illustrated trees/buildings. Review transparency, partial overlap,
   shadow/ground and perspective. Collision/obstacle avoidance, stairs/elevation,
   natural volumetric occlusion and final lighting are deferred to V0.0.5.
7. Exit, relaunch, navigate back to website and retry after an unavailable service.
   One iframe/actor should exist; held keys must not carry into a new session.
8. Record accepted/rejected art, movement, camera and scale with browser/hardware.
   Technical checks do not constitute owner approval. Explicit V0.0.4 authorization
   is required before the provisional next plan can begin.

## Automated checks and content workflow

With both compiled services running:

```powershell
npm.cmd run smoke
$env:PREVIEW_SERVICE_MODE = 'verified compiled Node + Next standalone'
foreach ($browserName in 'chrome','msedge','firefox','webkit') {
  $env:PREVIEW_BROWSER = $browserName
  npm.cmd run character:test
  npm.cmd run environment:test
  npm.cmd run preview:test
}
Remove-Item Env:PREVIEW_BROWSER,Env:PREVIEW_SERVICE_MODE
```

Playwright's Firefox/WebKit builds must be installed (`npx playwright install
firefox webkit`); installed Chrome/Edge are tested via their own channels. Windows
WebKit is supporting evidence, not Safari/macOS/iOS or physical touch proof.
Suites temporarily publish reserved test revisions and always attempt recovery.
If interrupted, stop services/tests, compare `.local/evidence/v0.0.3/<browser>/recovery`
with registered metadata, restore the exact saved manifest/provenance only after
checking identity, then archive only unregistered reserved 9001/9002 GLBs. Do not
delete genuine authored assets. Tests refuse stale reserved files before launch.

Optional authoring: `npm.cmd run character:tools`, then `npm.cmd run character:build
-- --preview`. The recipe preserves registered files. Check current content with
`npm.cmd run character:check`. For the trusted demo revision operator, see
CHARACTER-PIPELINE.md; never overwrite a released model or use test revisions as
production content. No public upload/importer is implemented.

Known unavailable checks: actual Safari/macOS/iOS, physical phone/tablet/touch,
approximately 4 GB low-cost integrated graphics, Docker/PostgreSQL/container run,
and owner visual acceptance. Do not report these as passed.
