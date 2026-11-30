# V0.0.4 Windows launch and owner review

This standalone repository uses Node 24.18.0/npm 12.2.1 and Godot Standard 4.7.2
with exactly matching Web templates and Compatibility rendering. A player needs
a compatible browser. Godot, Blender, MPFB and PostgreSQL are not player installs.

## Launch

Fresh checkout in PowerShell:

```powershell
Set-Location -LiteralPath 'D:\serrian-tide-rpg-maker'
npm.cmd ci
npm.cmd run setup
npm.cmd run godot:bootstrap
npm.cmd run godot:export
npm.cmd run dev
```

Already provisioned/exported: `npm.cmd run dev`. Open
**http://127.0.0.1:3100/appearance**, or follow the homepage graphical link.
Keep 127.0.0.1 consistent. Setup preserves existing ignored private configuration.
The checked-in models need no authoring SDK. Restart both processes after shared
contract changes. Earlier references remain at /character, /environment and /preview.

For production verification, stop only the owned preview processes, then run
`npm.cmd run validate` and `npm.cmd run godot:export`. In separate terminals:

```powershell
npm.cmd run start -w @serrian/server
```

```powershell
npm.cmd run start -w @serrian/web
```

Confirm ports 4100/3100 belong to this compiled server and Next standalone before
benchmarking. Do not stop unrelated Node processes. `npm.cmd run smoke` exercises
the actual HTTP/proxy/liveness and bounded WebSocket probe. No DB is required.

## Review the real demonstration

1. Launch environment. Wait for Environment ready plus verified environment,
   traveler, appearance and independent server. There should be one iframe.
2. Select Base layers. Confirm the body and mandatory underwear remain. Select
   Traveler, then remove/restore inner clothing, trousers and boots individually.
   Use Base body to compare Adult male and Adult female. The female neutral base
   also retains its chest wrap. Both bodies should keep the same actor position
   and animation controller while their fitted meshes change.
3. Select Armor study. Inspect bronze chest plate, retained linen sleeves, cap,
   sword and shield. Remove armor to restore the inner torso; remove cap to restore
   the selected hair. Try Staff study and alternate hair/right-hand staff.
   Remove the inner clothing while retaining the chest plate to compare the bare-
   arm armor configuration, then restore linen sleeves. Trousers and boots are
   independently removable. This demonstrates configurations of a small fitted
   set; only one chest-armor style is included.
4. Change skin, cloth and hair colors. Return to Traveler and confirm its defaults
   restore. No choice saves a character, creates inventory or changes game stats.
5. Change the right-hand prop between hand/back carry. Use Zoom in for closer fit.
   Click Control traveler, use WASD/arrows and Shift or Run mode, and inspect the
   prop/garment movement. Escape releases keys. Follow traveler exits inspection.
6. Switch clothes/props while moving, then change Graphical quality between standard
   and low. Actor position, ongoing motion and appearance should remain coherent.
   Pause/resume skeletal animation to inspect fit; this is a diagnostic control.
7. Pan/zoom or walk across the signed chunk boundaries. Illustrated scenery and
   worn props should retain world placement. Flat y=0 is the current ground model;
   collision, stairs/elevation, full lighting and depth policy are later work.
8. Exit and relaunch several times. Navigate Return to website and confirm the
   iframe disappears. Narrow the browser to 390 px; controls should fit and the
   scene remain visible while changing appearance. This is no physical-touch proof.

Record accepted/rejected examples for proportions, gait/sliding, clothes/armor
fit, open-hand grip, hair/cap, camera/perspective, scale and scenery overlap. All
artistic/gameplay decisions and the ten combined graphical gates remain Pending
until the owner records acceptance. Test art is deliberately bounded.

Open Keep an appearance and Export appearance. Copy the bounded Appearance JSON,
change the body and outfit, paste the definition and click Reconstruct appearance.
The same registered body, colors and layers should return. Restore default
appearance resets the demonstration explicitly. Invalid JSON or unavailable
registered revisions retain the current look. This is a portable demonstration
definition, not an account/campaign save or a production character-creation flow.

## Content update and recovery

`npm.cmd run appearance:check` validates the registered models and provenance.
The trusted local revision demonstration creates a new armor material revision:

```powershell
npm.cmd run appearance:revision -- 2
# Click Reload appearance. No app/server/export rebuild or restart.
```

Before an experiment, copy `assets/manifests/appearance.json` and
`assets/licenses/appearance-provenance.json` into an ignored review folder. Restore
those exact files afterwards and click Reload appearance again. Keep released
GLBs immutable; remove only explicitly identified unregistered experiment files,
or keep them ignored. Do not overwrite released r1 assets or run the browser suite
against an unreviewed registry. Do not run mutation suites concurrently.

A failed later component or reload retains the previous complete look and reports
the failure. Correct the registered content and explicitly reload. Initial package
failure removes the incomplete engine and offers Retry environment. There is no
silent substitute model, HTTP upload endpoint or database write.

Optional asset authoring: `npm.cmd run character:tools`, then
`npm.cmd run appearance:build`. This writes only ignored review outputs. The
preparation/registration rules and licensing are in APPEARANCE-PIPELINE.md.

## Repeat the browser checks

Install managed engines if absent with `npx playwright install chromium firefox webkit`.
With compiled services running, execute each suite sequentially:

```powershell
$env:PREVIEW_BROWSER = 'chrome' # repeat msedge, firefox, webkit
$env:PREVIEW_SERVICE_MODE = 'compiled server and Next standalone, verified'
npm.cmd run appearance:test
$env:PREVIEW_EVIDENCE_ROOT = '.local/evidence/v0.0.4/regressions/character'
npm.cmd run character:test
$env:PREVIEW_EVIDENCE_ROOT = '.local/evidence/v0.0.4/regressions/environment'
npm.cmd run environment:test
$env:PREVIEW_EVIDENCE_ROOT = '.local/evidence/v0.0.4/regressions/preview'
npm.cmd run preview:test
Remove-Item Env:PREVIEW_EVIDENCE_ROOT
```

The harness backs up registry bytes, checks reserved test filenames before use,
injects deliberate faults and restores its fixtures in finally blocks. Preserve
the recovery files if interrupted and restore them before rerunning. Cold means
a fresh browser context, not cold OS/driver/Internet; do not build, author assets
or record video during timed samples. Available-engine results and performance
limits are in PERFORMANCE-V0.0.4.md. Windows WebKit is supporting evidence only,
not actual Safari/macOS/iOS. Physical mobile/touch, 4 GB/integrated GPU and live
Docker/PostgreSQL/container checks remain unverified.

Supplement 003 ends after this checkpoint and the provisional V0.0.5 plan.
**Stop before V0.0.5 implementation.** No deployment or expanded asset library.
