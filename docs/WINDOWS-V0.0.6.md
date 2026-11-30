# Windows V0.0.6 launch and review

Use this independent checkout with Node 24.18.0 / npm 12.2.1. The supplied runtime
assets need no database, AI service, Blender or original Serrian Tide website.
Stop this project's foreground preview services with Ctrl+C before rebuilding;
Windows can lock a running Next standalone directory. Preserve unrelated apps.

```powershell
Set-Location D:\serrian-tide-rpg-maker
npm.cmd ci
npm.cmd run setup
npm.cmd run validate
npm.cmd run godot:check
npm.cmd run godot:export
npm.cmd run village:check
node scripts/village-animation.mjs check
```

`setup` preserves existing configuration. If the exact Godot Standard 4.7.2 SDK
and matching templates are absent, run `npm.cmd run godot:bootstrap`, then repeat
the check/export. Do not substitute .NET or mismatched export templates.

Start compiled services in two separate PowerShell terminals in this directory:

```powershell
node apps/server/dist/index.js
```

```powershell
node scripts/start-web.mjs
```

Open [the local website](http://127.0.0.1:3100) and choose Explore village,
or open [the village directly](http://127.0.0.1:3100/village). The independent
server listens on 127.0.0.1:4100. Restart the service pair after rebuilding/exporting
so the compiled website serves matching public files. This is a local review,
not deployment. For development after the shared build/export, `npm.cmd run dev`
starts one development pair; do not run both pairs on the same ports.

1. Select Standard detail and Launch environment; wait for Environment ready and
   verified environment, appearance, traveler, movement library, physical world
   and server. See PERFORMANCE-V0.0.6.md for measured startup limitations.
2. Control traveler focuses the canvas. WASD/arrows walk; Shift runs; release
   stops; Escape releases focus. Walk/Run mode also controls routed travel.
   Demonstration speeds 1.4 / 3.2 m/s are not canonical movement allowances.
3. Change Base body, clothing/armor, palettes and props. Compare empty hands,
   sword/shield and staff while moving. Keep an appearance exports/reconstructs
   a bounded registered JSON look; it saves no account or character.
4. Select Tavern doorstep, then Use nearby door or E. Select Inside tavern,
   move around the table/bed/counter, and return to Tavern doorstep. Repeat for
   Workshop and Store. Opening one door does not open the others. An occupied
   closing leaf remains open. Cutaway hides the corresponding facade.
5. Visit Village ramp foot, Village terrace and Village stair foot. Explore
   Woodland path, then keyboard-run further. The gold line bounds this example,
   not the future world architecture. Destination routing uses loaded support;
   use staged destinations or keyboard movement for longer journeys.
6. Use Inspect environment/middle drag and zoom, then return to following the
   traveler. Review foliage/building depth, furnishings, contact and scale.
7. Select zero/one/three Background travelers. They deterministically walk or
   pause and mirror the chosen wardrobe. Compare movement offers Improved gait
   and Original technical gait on the same rig/world. The diagnostic panel can
   pause/resume skeletal animation; it does not pause locomotion.
8. Switch Low/Standard graphical quality. Physical state remains independent;
   Low uses prepared low assets and contact shadows. Exit environment and launch
   again; Return to website destroys the embedded runtime.
9. A physical-data failure pauses travel while preserving the validated floor.
   Restore registered data and Reload village; unrelated artwork refresh does
   not clear the fault. A failed initial resource tears down the incomplete
   runtime; Retry environment reconstructs it. Failed later motion refresh keeps
   the last validated motion library and reports that refresh failed.

Review [actual captures and videos](evidence/v0.0.6),
[animation limitations](ANIMATION-V0.0.6.md) and the
[ten Pending graphical gates](GRAPHICAL-REVIEW-V0.0.6.md). Please record artistic
and gameplay judgments independently from automated technical checks.
The saved recordings are WebM files; open them in Chrome or drag them into a
browser tab. The recording receipt includes actual playback/seek verification.

For the reproducible sequential browser cohort, with the compiled pair running:

```powershell
npx.cmd playwright install chromium firefox webkit
$env:PREVIEW_SERVICE_MODE='compiled'
foreach ($targetBrowser in @('chrome','msedge','firefox','webkit')) {
  $env:PREVIEW_BROWSER=$targetBrowser
  $env:PREVIEW_EVIDENCE_ROOT='.local/evidence/v0.0.6/village'
  npm.cmd run village:test
  if ($LASTEXITCODE -ne 0) { throw "Village failure: $targetBrowser" }
  foreach ($suiteName in @('physical','appearance','character','environment','preview')) {
    $env:PREVIEW_EVIDENCE_ROOT=".local/evidence/v0.0.6/$suiteName"
    npm.cmd run "${suiteName}:test"
    if ($LASTEXITCODE -ne 0) { throw "Failure: $targetBrowser / $suiteName" }
  }
}
Remove-Item Env:PREVIEW_BROWSER,Env:PREVIEW_EVIDENCE_ROOT,Env:PREVIEW_SERVICE_MODE
```

Install Google Chrome and Edge separately if missing; bundled Chromium can be
selected explicitly but is not proof of an absent branded browser. The legacy
resource suites temporarily mutate only their own registered local fixtures and
restore exact bytes; do not run them concurrently or terminate mid-write. On an
interruption, recover from the receipt's original registry before retrying.
Do not build/import/encode videos or run competing browser tests during timings.
Windows WebKit does not establish actual Safari/macOS/iOS compatibility. No
physical-touch, integrated-GPU or approximately 4 GB-device acceptance is claimed.

Stop after V006. V0.0.7-PLAN.md and the canonical rules recommendation require
new owner authorization before implementation.
