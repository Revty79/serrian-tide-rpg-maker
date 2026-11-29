# V0.0.1 Windows launch and owner testing

Use PowerShell in this independent repository. Node 24.18.0 and npm 12.2.1 are
pinned. These commands do not address any other Serrian Tide application/database.
V0.0.0/Supplement 001 are approved; V0.0.1 is the current review build.

## First launch or fresh clone

```powershell
Set-Location -LiteralPath 'D:\serrian-tide-rpg-maker'
npm.cmd ci
npm.cmd run setup
npm.cmd run godot:bootstrap
npm.cmd run godot:export
npm.cmd run dev
```

Leave that terminal running. Open **http://127.0.0.1:3100** in Google Chrome,
Edge or Firefox and select **Open graphical preview**, or visit
**http://127.0.0.1:3100/preview**. Use 127.0.0.1 consistently: the allowed local
WebSocket origin is exact. The preview is loaded over HTTP, never file://.

Bootstrap installs the build editor under ignored .tools and matching Web
templates under your per-user Godot export_templates directory, after SHA-256
verification. The first official template archive download is about 1.3 GB.
Existing verified archives are reused. A failed checksum stops extraction; keep
the bad archive in an ignored backup location and retry its download rather than
accepting a mismatch. This is build-host tooling: browser visitors install no
Godot software, plugin or extension. They download the generated WebAssembly client.

Setup preserves existing .env.local files. The graphical preview is nonpersistent
and requires no database. Docker/PostgreSQL validation remains unverified here;
do not replace its dedicated URL with another application's database.

## Production-build review

After the initial export, stop the owned development terminal with Ctrl+C. Build:

Before any later rebuild, also stop both owned production terminals. On Windows,
a running standalone server holds its .next/standalone working directory open;
building over it can fail with EBUSY. Do not delete that directory or kill
unrelated Node processes to bypass the lock.

```powershell
Set-Location -LiteralPath 'D:\serrian-tide-rpg-maker'
npm.cmd run validate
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

Visit the same preview URL. Website startup assembles the actual Next standalone
server with its public/static files. If a port is occupied, stop the project's
previous owned terminal first; do not kill unrelated applications or change a
database target. Stop both owned terminals with Ctrl+C when finished.

## Owner acceptance sequence

1. Open the website and enter the graphical preview. Check the idle state and
   readable navigation. Click **Launch environment** once; loading/progress must
   lead to **Environment ready**. You should see detailed illustrated ground and
   two tree cutouts, a freestanding 3D marker/plinth, steps and a small 3D block
   partly behind the right tree. This is a study, not the final village.
2. Confirm **Connection** reports Website ↔ Godot ↔ independent server verified.
   Click **Retry connection** and confirm another successful bounded check. The
   server has no gameplay/authentication/campaign capabilities in this build.
3. Click **Zoom in/out**, then use the wheel over the scene. Candidate camera:
   orthographic, about 35° elevated, fixed azimuth 0°, default 12 m size, limits
   8–18 m. No free rotation. Judge image/model perspective, trunk ground contact,
   marker/step shadows, cutout edges and the partial depth overlap. Record concerns;
   the camera and final visual execution still need your approval.
4. Select **Autumn tree**, then **Green tree**. The foliage should change while
   object position and physical size stay fixed. Select **Lower memory** and
   restore **Standard detail**. Texture dimensions change from 1254 to 512 px and
   back; ground stays 14 m wide and the tree mesh 3.6 m wide. The controls do not
   change world measurements or RPG mechanics.
5. Prove the separate live catalog update from another PowerShell terminal:

   ```powershell
   Set-Location -LiteralPath 'D:\serrian-tide-rpg-maker'
   npm.cmd run artwork:revision -- 2
   ```

   Click **Reload active artwork**. It should load autumn revision 2 with neither
   running service restarted and no export/build command. Then restore:

   ```powershell
   npm.cmd run artwork:revision -- 1
   ```

   Click **Reload active artwork** again. The automated suite also compares the
   exact WASM/PCK/JS/config/bridge, website BUILD_ID and compiled server hashes.
   It additionally registers a new revision 3 at a unique filename after the
   build and loads it without changing those artifacts; this is data-only loading,
   not a production importer or catalog UI.
6. Focus the scene and press Escape. Focus must return to **Exit environment**.
   Exit, relaunch and repeat three times. Only one engine/iframe should appear
   while active; none should remain after exit. Launch again, then choose
   **Return to website**. Navigation must release the scene. Reload/return to
   /preview starts in the idle state.
7. Resize the browser, including a narrow 390px-wide window. Check canvas resizing,
   readable controls, keyboard Tab access, exit/retry and absence of horizontal
   overflow. An emulated narrow window does not prove phone/iOS compatibility.
8. Expand **Preview measurements**. Record browser version, OS, actual GPU path,
   scene/quality settings, cold/warm startup, FPS/frame-time percentiles and any
   reported memory. Engine counters and Chromium heap estimates do not represent
   complete browser/GPU memory. The 4 GB integrated-GPU target is still unverified.
9. Repeat in actual Google Chrome, Edge and Firefox. Actual Safari on macOS/iOS
   remains a separate required review; Windows WebKit engine tests are supporting
   evidence only. Unsupported WebGL2/WebAssembly must show an understandable
   error. Do not infer all browsers/devices from a Chromium screenshot.
10. Report visual/camera/ground-contact/transparency issues and browser failures,
    then stop for review. V0.0.2, character systems and full graphical acceptance
    are not authorized by finishing this checklist.

## Reproducible rejection/recovery and browser checks

Keep both production services running; in a third terminal:

```powershell
Set-Location -LiteralPath 'D:\serrian-tide-rpg-maker'
npm.cmd run smoke
npm.cmd test
npx.cmd playwright install chromium firefox webkit
$env:PREVIEW_BROWSER = 'chrome'
npm.cmd run preview:test
$env:PREVIEW_BROWSER = 'msedge'
npm.cmd run preview:test
$env:PREVIEW_BROWSER = 'firefox'
npm.cmd run preview:test
$env:PREVIEW_BROWSER = 'webkit'
npm.cmd run preview:test
Remove-Item Env:PREVIEW_BROWSER
```

Chrome/Edge channels use the installed browser; managed engines are installed by
Playwright. Run performance jobs sequentially to avoid GPU contention. The suite
checks real Godot rendering/WS, live artwork/no-rebuild hashes, dimensions/zoom,
bad catalog, corrupt/missing PNGs, failed initial load/retry, wrong bridge version/
action/source, unsupported server replies with exactly two attempts, unavailable
WebGL2, focus, teardown/re-entry/navigation and narrow layout. Expected injected
resource errors are recorded separately from healthy-run errors.

Bulk screenshots/JSON go to .local/evidence/v0.0.1/<browser> and remain ignored.
The catalog and provenance's exact original bytes are restored in the suite's
finally block. An interrupted process may leave test registration data behind;
after stopping that test, run `npm.cmd run artwork:manifest` to regenerate the
three canonical registrations with active revision 1. Any unused preview-r3-*.png
test copies remain ignored and are not production assets. No database is used.
