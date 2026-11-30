# Windows V0.0.7 launch and review

Use the independent checkout at `D:\serrian-tide-rpg-maker`, Node 24.18.0 and
npm 12.2.1. Supplied assets require no Blender, AI service, original Serrian Tide
application or database. Stop this project's running preview terminals with
Ctrl+C before rebuilding; Windows can lock the Next standalone directory.

```powershell
Set-Location D:\serrian-tide-rpg-maker
npm.cmd ci
npm.cmd run setup
npm.cmd run contracts:check
npm.cmd run validate
npm.cmd run godot:check
npm.cmd run godot:export
npm.cmd run village:check
npm.cmd run consolidation:check
node scripts/village-animation.mjs check
```

`setup` preserves existing configuration. If the pinned Godot Standard 4.7.2 SDK
or matching 4.7.2.stable templates are absent, run `npm.cmd run godot:bootstrap`
and repeat check/export. Do not substitute .NET or mismatched templates.

Start two separate PowerShell terminals in the project directory:

```powershell
node apps/server/dist/index.js
```

```powershell
node scripts/start-web.mjs
```

Open [the website](http://127.0.0.1:3100),
[village](http://127.0.0.1:3100/village) or
[graphical lab](http://127.0.0.1:3100/consolidation).
The independent server listens only on 127.0.0.1:4100. Restart the pair after
build/export so served public files match the compiled website. `npm.cmd run dev`
is an alternative development pair after the shared build/export; do not run
both pairs on the same ports. This is local review, not deployment.

1. Launch Standard and wait for complete environment, appearance, character,
   animation, physical and server validation. Texture progress describes actual
   batches; Environment ready still requires all mandatory components.
2. Control traveler focuses the canvas. WASD/arrows walk, Shift runs, release
   stops and Escape releases focus. Walk/Run mode also affects destination travel.
   Example speeds are not canonical movement allowances.
3. Change both bodies, layers, armor, palettes and sword/staff/shield. Compare
   Improved gait with Original technical gait, then Refined shield carry with
   V0.0.6 shield carry while retaining the authored gait. Review wrist, fingers,
   shoulder/head clearance, clipping, stride and stair contact in motion.
4. Visit each named doorstep, use E or Use nearby door, select its interior,
   explore furnishings and return outside. Doors/floors are independent. Visit
   ramp, terrace and stair foot; inspect camera/depth and compare Low/Standard.
5. In the graphical lab, select background counts 0/1/3/7/11/12/23 for total
   actor counts 1/2/4/8/12/13/24. The foreground traveler is included. These are
   local graphical actors, not connected participants. Return to the plaza to
   compare all actors in the camera. Backgrounds freeze outside loaded support.
6. Visit Woodland path, then keyboard-run farther west and back along the trail.
   The expanded example extends beyond the original village. Local routing uses
   currently loaded support and bounded searches; use staged destinations or
   keyboard movement for longer journeys. The example edge is not a future
   world-size limit. Background actors have no collision or persistent identity.
7. Inspect measurement counters, including actual rigs/players, shared resources,
   character-center frustum inclusion and partial memory. Those are not pixel
   visibility, connected-player capacity or total GPU/browser residency proof.
8. Exit/relaunch and Return to website. A corrupt/missing initial resource tears
   down the incomplete runtime. Retry reconstructs it. Later physical failure
   pauses travel and retains validated position/floor; restore registered data
   and Reload village explicitly. An unrelated artwork refresh does not clear it.

For sequential automated verification on compiled services:

```powershell
npx.cmd playwright install chromium firefox webkit
$env:PREVIEW_SERVICE_MODE='compiled'
foreach ($targetBrowser in @('chrome','msedge','firefox','webkit')) {
  $env:PREVIEW_BROWSER=$targetBrowser
  foreach ($suiteName in @('preview','environment','character','appearance','physical','village','consolidation')) {
    $env:PREVIEW_EVIDENCE_ROOT=".local/evidence/v0.0.7/review/$suiteName"
    $runStartedUtc=[DateTime]::UtcNow
    npm.cmd run "${suiteName}:test"
    if ($LASTEXITCODE -ne 0) { throw "Failure: $targetBrowser / $suiteName" }
    $reportPath="$env:PREVIEW_EVIDENCE_ROOT/$targetBrowser/report.json"
    if (-not(Test-Path -LiteralPath $reportPath)) { throw 'Missing passing report' }
    if ((Get-Item -LiteralPath $reportPath).LastWriteTimeUtc -lt $runStartedUtc) { throw 'Stale passing report' }
  }
}
Remove-Item Env:PREVIEW_BROWSER,Env:PREVIEW_EVIDENCE_ROOT,Env:PREVIEW_SERVICE_MODE
```

Install Chrome/Edge separately if absent. Bundled Chromium is an explicit
alternative, not proof of a missing branded browser. The legacy suites mutate
only their own registered local test fixtures and restore exact bytes. Run them
sequentially; do not terminate mid-write. Preserve failed receipts and recover
the fixture's original registration before retrying an interrupted suite.
Require a fresh passing report as well as successful command status: the first
V007 extended driver failure was not propagated by the outer shell as expected.
The corrected lab explicitly exits nonzero after cleanup, and report freshness
prevents a missing or previous receipt being mistaken for a passing attempt.
Do not build/import, encode video or run another browser cohort during timings.

For a bounded sustained exploration run, before launching the consolidation
suite set the following; keep both compiled services running:

```powershell
$env:PREVIEW_BROWSER='chrome'
$env:PREVIEW_SERVICE_MODE='compiled'
$env:PREVIEW_EVIDENCE_ROOT='.local/evidence/v0.0.7/soak'
$env:CONSOLIDATION_SOAK_SECONDS='600'
$runStartedUtc=[DateTime]::UtcNow
npm.cmd run consolidation:test
if ($LASTEXITCODE -ne 0) { throw 'Exploration soak failed; preserve receipt' }
$reportPath="$env:PREVIEW_EVIDENCE_ROOT/$env:PREVIEW_BROWSER/report.json"
if (-not(Test-Path -LiteralPath $reportPath)) { throw 'Missing passing report' }
if ((Get-Item -LiteralPath $reportPath).LastWriteTimeUtc -lt $runStartedUtc) { throw 'Stale passing report' }
Remove-Item Env:PREVIEW_BROWSER,Env:PREVIEW_SERVICE_MODE,Env:PREVIEW_EVIDENCE_ROOT,Env:CONSOLIDATION_SOAK_SECONDS
```

The requested interval covers sustained exploration; launch/stress/final checks
add time, and the last complete iteration may extend beyond the interval.
Report actual duration and conditions. Partial memory and balanced live ownership
do not prove total driver reclamation or indefinitely stable sessions.

## Representative hardware procedure

Read-only local adapter enumeration is available with:

```powershell
powershell -NoProfile -File scripts/graphics-adapters.ps1
```

A Chromium run may select a current local adapter LUID using
`PREVIEW_ADAPTER_LUID='high,low'`, and require a renderer substring with
`PREVIEW_GPU_EXPECT`. The harness uses a disposable browser process and profile;
it changes no persistent Windows GPU preference. LUIDs are boot-session values,
not portable settings. A flag or enumerated adapter is not a successful hardware
test: inspect the actual WebGL renderer, completed scene and results. Do not call
SwiftShader/WARP or an ignored selection integrated-hardware proof. Clear both
environment variables before the ordinary browser matrix.

The read-only enumeration follows Microsoft's
[adapter description interface](https://learn.microsoft.com/en-us/windows/win32/api/dxgi/ns-dxgi-dxgi_adapter_desc1).
The process-local argument and decimal high/low order follow Chromium's
[Windows ANGLE adapter selection](https://chromium.googlesource.com/chromium/src/+/refs/heads/main/ui/gl/gl_display.cc),
reviewed 2026-11-30. The actual installed browser's renderer/result still decides
whether the requested path was exercised.

The workstation's 32GB RAM cannot establish the approximately 4GB target even if
its integrated adapter is selected. For future representative testing, use a
physical low-cost machine, record OS/driver/browser/actual adapter/RAM, run fresh
Standard/Low startup and actor/streaming/interior/soak checks, and observe total
process/system memory with appropriate native tools. Browser throttling or
simulated limits are not substitutes. Actual Safari/macOS/iOS, Android and native
touch require their own physical-device runs. All owner acceptance remains
separate from these technical checks.

Stop after V007. The V008, canonical mechanics, production multiplayer and
home-server documents are proposals requiring separate authorization.

The dedicated long-route graphical state regression is also reproducible with
`npm.cmd run village:state-test` while the two compiled services are running.
Select each named engine through `PREVIEW_BROWSER`; it observes quality, body
and shield replacement away from the original traveler's spawn, checks actual
displacement and continued animation, and tears down the iframe explicitly.
