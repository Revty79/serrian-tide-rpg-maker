# V0.0.2 Windows launch, registration and owner tests

Use this independent repository only. Node 24.18.0/npm 12.2.1 remain pinned;
Godot Standard 4.7.2 Compatibility with matching verified templates builds the Web
client. Players need only a compatible browser, not Godot. No database is needed.

## Launch

Fresh checkout/build host, PowerShell:

```powershell
Set-Location -LiteralPath 'D:\serrian-tide-rpg-maker'
npm.cmd ci
npm.cmd run setup
npm.cmd run godot:bootstrap
npm.cmd run godot:export
npm.cmd run dev
```

In this already-provisioned workspace, ordinary review needs `npm.cmd run dev`.
Open **http://127.0.0.1:3100/environment** in Google Chrome, Edge or Firefox.
The website's Open graphical preview link goes there; /preview preserves the
original study. Use127.0.0.1 consistently because the WS origin is exact.

Source/prepared test artwork, catalog and default 16 m scene data are checked in.
Do not rerun the no-argument preparation initializer over an existing catalog.
New definitions use the explicit preparation workflow below. Godot exports,
SDK/templates, caches and private env remain ignored. Setup preserves existing env.

## Development and production type workflow

next-env.d.ts is generated and deliberately untracked/ignored. Development uses
.next/dev/types; typegen/build generate .next/types. Keep both includes and run:

```powershell
npm.cmd run typecheck
```

This still runs route type generation before strict tsc. Do not hand-edit
next-env, remove route includes or disable build checking to hide a failure.
The development→production→development sequence was exercised without tracked
web config/type-reference changes.

For production review, stop the project's owned development terminal first, then:

```powershell
npm.cmd run validate
npm.cmd run godot:export
```

In terminal A:

```powershell
Set-Location -LiteralPath 'D:\serrian-tide-rpg-maker'
npm.cmd run start -w @serrian/server
```

In terminal B:

```powershell
Set-Location -LiteralPath 'D:\serrian-tide-rpg-maker'
npm.cmd run start -w @serrian/web
```

Use the same URL. Stop owned services before rebuilding on Windows; a running
standalone process can lock generated output. Terminal closure alone may leave a
watcher. Check reserved listeners before calling a benchmark production evidence:

```powershell
Get-NetTCPConnection -State Listen -LocalPort 3100,4100 |
  ForEach-Object {
    Get-CimInstance Win32_Process -Filter ('ProcessId = ' + $_.OwningProcess) |
      Select-Object ProcessId,CommandLine
  }
```

Production must be the .next/standalone/apps/web/server.js and compiled
dist/index.js processes. A next start-server.js development watcher or tsx
src/index.ts is a different mode. Stop the actual owned project terminal/process;
do not kill unrelated Node/browser applications. Stop owned services when finished.

## Owner acceptance sequence

1. Before launch, choose Standard detail or Lower memory. Reduced quality must
   start using prepared 384 px files directly. Click Launch environment; check
   loading, ready and verified independent-server connection. There must be one
   iframe/engine. No editor install or database is involved.
2. Inspect the two buildings, vegetation, rocks/log, flowers/lantern, four terrain
   surfaces and small 3D marker/steps. Judge painterly consistency, image/model
   perspective, base contact, alpha edges, repetition and transition softness.
   These are test assets, not the final V0.0.6 village or visual approval.
3. Zoom in/out and wheel over the scene. Candidate: orthographic,~35° elevated,
   fixed yaw 0,8–18 m. Cutouts face that camera with fixed pitch −35°. Pan with the
   buttons, focused WASD/arrows or middle-mouse drag; Home/Return to clearing
   restores the configured home view. No free rotation or character movement.
4. Pan south to inspect the dirt/grass/sand transition near Z20m; return home.
   Cross positive and negative X/Z chunk boundaries and check stable object
   placement and uninterrupted terrain sampling. Inspection is bounded to ±32 m;
   the default data covers −64..64 m. These are study bounds, not a final world size.
5. Switch quality after launch. The actual mesh/anchor transforms must stay fixed.
   Lower-quality files are independently prepared; the original source is not
   downloaded and resized first in this scene. Returning to resident standard
   textures should reuse them without another decode.
6. Expand Preview measurements. Observe nearby chunks/instances, image requests
   and decodes, cache hits/estimate, chunk additions/removals and load time. The
   default 16 m view loads 25 nearby chunks from 64 references. Moving should reuse
   unchanged nodes and textures. Counters are partial, not total process/GPU memory.
7. Follow the operator workflow below or run the browser suite to demonstrate a
   new identity/instance and art revision without build/export/restart. Failed
   registered data must preserve the complete last valid view and permit retry.
8. Focus the scene, Escape to the website's Exit button, exit/relaunch three
   times and navigate Return to website. Check idle/retry, focus and cleanup.
   Resize to 390 px and confirm controls/no horizontal overflow. This is not proof
   of physical touch/phone/iOS behavior.
9. Repeat in actual Chrome, Edge and Firefox. Windows WebKit is supporting engine
   evidence; actual Safari/macOS/iOS and ~4 GB/integrated-GPU hardware remain
   unverified. Record version, OS, actual renderer, quality and scene identity.
10. Report visual/camera/anchor/performance concerns and stop. V0.0.3 requires
    explicit owner review/approval; current progression grants no final graphical,
    hardware or production-asset acceptance.

## Trusted artwork preparation and registration

This is local development-side data authoring, not an upload marketplace. Preserve
originals and record source/rights/prompts before registration. The current test
package accepts ENVIRONMENT-001 original AI test provenance only; other license
families need a reviewed extension. Never place credentials or executable files
in these directories.

To exercise the workflow with an already documented original, first back up the
three current metadata files under ignored .local/owner-artwork-backup. Use a
fresh asset ID/revision and source filename; published artifact names are immutable.

```powershell
New-Item -ItemType Directory -Force .local/owner-artwork-backup | Out-Null
Copy-Item assets/manifests/environment.json .local/owner-artwork-backup/catalog.json
Copy-Item assets/licenses/environment-provenance.json .local/owner-artwork-backup/provenance.json
Copy-Item assets/scenes/environment/world.json .local/owner-artwork-backup/world.json
Copy-Item assets/runtime/environment/bush-r1.png assets/runtime/environment/example-bush-r1.png
$exampleAssetDefinition = @'
{
  "assetId":"serrian.environment.example-bush","revision":1,
  "displayName":"Example bush","sourceFile":"example-bush-r1.png",
  "category":"vegetation","renderingType":"cutout",
  "physical":{"width":3.2,"height":2.3,"depth":2.6},
  "anchor":{"u":0.5,"v":0.85},
  "footprint":{"shape":"ellipse","width":2.4,"depth":1.7},
  "transparency":"alpha-cutout"
}
'@
[IO.File]::WriteAllText((Join-Path (Get-Location) '.local/example-bush.json'), $exampleAssetDefinition, [Text.UTF8Encoding]::new($false))
npm.cmd run environment:prepare -- .local/example-bush.json
npm.cmd run environment:register -- .local/packages/serrian.environment.example-bush-r1.json
```

Preparation makes separate 1024/384 px PNGs and computes actual metadata/hashes.
Registration rejects duplicate identities/files, changed physical metadata in an
art-only revision, wrong PNG/hash/size and missing provenance. New original art
must have its own truthful source/prompt entry, not a copied provenance claim.

Add an instance to a new revision of its owner chunk. Example anchor X2/Z3 belongs
to chunk0/0 in the default 16 m world:

```powershell
$studyIndex = Get-Content assets/scenes/environment/world.json -Raw | ConvertFrom-Json
$chunkReference = $studyIndex.chunks | Where-Object { $_.x -eq 0 -and $_.z -eq 0 }
$chunkDefinition = Get-Content (Join-Path 'assets/scenes/environment' $chunkReference.file) -Raw | ConvertFrom-Json
$chunkDefinition.revision = $chunkDefinition.revision + 1
$addedInstance = [pscustomobject]@{
  instanceId = $chunkDefinition.chunkId + '/example-bush'
  asset = @{ assetId = 'serrian.environment.example-bush'; revision = 1 }
  position = @{ x = 2; y = 0; z = 3 }; scale = 0.6; yaw = 0
}
$chunkDefinition.instances = @($chunkDefinition.instances) + $addedInstance
[IO.File]::WriteAllText((Join-Path (Get-Location) '.local/example-chunk.json'), ($chunkDefinition | ConvertTo-Json -Depth 20), [Text.UTF8Encoding]::new($false))
npm.cmd run environment:scene -- .local/example-chunk.json
npm.cmd run environment:check
```

Click Reload environment. The extra bush appears without recompilation/restart;
other unchanged chunk nodes remain. To revise art, use a new source filename and
incremented asset revision with the same physical/anchor/footprint data, prepare
and register it, then publish a new chunk revision referencing it. Reuse the same
asset ID/revision in multiple instances rather than duplicate PNGs.

To return from this operator example, restore the three backed-up metadata files
and click Reload environment. The new unregistered artifacts/chunk files are not
served once their references are removed; retain/delete only your own known files
as appropriate. Do not reset databases or remove another project's data.

## Automated checks and interrupted-run recovery

Keep the verified production services running. Run sequentially in terminal C:

```powershell
Set-Location -LiteralPath 'D:\serrian-tide-rpg-maker'
npm.cmd run smoke
npx.cmd playwright install chromium firefox webkit
$env:PREVIEW_BROWSER = 'chrome'
npm.cmd run environment:test
npm.cmd run preview:test
```

Repeat with msedge, firefox and webkit, then `Remove-Item Env:PREVIEW_BROWSER`.
Installed Chrome/Edge channels are distinct from managed Chromium. Avoid
concurrent browser jobs or changing source/exports/builds while measuring.
Run unit/build checks when the fixture-mutating browser suite is not active.

The suite registers temporary original-art copies/new revisions/instances,
compares application hashes, measures all chunk candidates/quality modes, injects
failures and restores the catalog/provenance/world in finally. Raw evidence,
temporary packages and exact metadata recovery copies stay under
.local/evidence/v0.0.2/<browser>. An interrupted process may skip finally. After
stopping that test, restore its saved copies, for example Chrome:

```powershell
Copy-Item .local/evidence/v0.0.2/chrome/recovery/catalog.json assets/manifests/environment.json
Copy-Item .local/evidence/v0.0.2/chrome/recovery/provenance.json assets/licenses/environment-provenance.json
Copy-Item .local/evidence/v0.0.2/chrome/recovery/world.json assets/scenes/environment/world.json
npm.cmd run environment:check
```

Choose that run's correct recovery set; do not overwrite intentional later
authoring with an old backup. Unregistered runtime-test PNGs/r900x chunks and
8/32 m experimental files remain ignored. Only canonical 16 m study data, intentional
assets and a small reviewed evidence set belong in the checkpoint.

The test reserves `chunk-xp0-zp0-r9001.json` and `chunk-xp0-zp0-r9002.json` and
checks for leftovers before launching a browser. After restoring metadata, confirm
that neither filename appears in world.json. Move only those files known to belong
to the interrupted test into ignored local storage before rerunning. Keep
intentional authored revisions and choose a separate clean test checkout instead
if ownership is uncertain. The operator deliberately refuses to overwrite an
immutable revision, even when an interrupted test created it.

Docker/PostgreSQL remains unavailable here. No migration or foreign Serrian Tide
database operation is part of these commands. Stop after V0.0.2 owner review.
