# Verified toolchain

V0.0.7 retains the exact V006 SDK/framework/export-template/tool pins and source
asset bytes; no new dependency or authoring tool is introduced. Runtime reads
are bounded and up to1MiB; parallel image jobs retain all existing verification.
The native lifecycle workaround below remains necessary until an independently
verified engine fix; no unsupported native desktop or total-memory claim follows
from headless success. Named browser/actual renderer/OS/hardware evidence belongs
to the separately fingerprinted V007 cohorts. Process-local Chromium adapter
selection must be verified by WebGL output, not by a flag or DXGI enumeration.

V0.0.6 retains the runtime SDK/framework/tool pins. The authored-animation
retarget uses the already pinned optional Blender4.5.17 toolchain; players use
the registered JSON animation package and unchanged runtime GLBs. No new AI
provider, account, paid asset or runtime service dependency is introduced.
Actual installed browser versions and hardware belong to the V006 evidence,
not an assertion that these pinned versions are the latest available.
The village native scaffold uses an explicit load/process/dispose lifecycle
check. Forced engine exit with a live scene intermittently faults on this pinned
Windows SDK; see RISKS.md. The lifecycle check supplements real native rig/mesh
tests and browser validation; it does not establish native desktop acceptance.

V0.0.4 reuses the existing runtime and authoring pins unchanged. Modular preparation
uses the same optional offline Blender/MPFB toolchain; players use checked-in GLBs.
No new SDK/provider, paid asset or framework/engine upgrade was introduced.

V0.0.3 retains all runtime pins and adds optional character authoring tools in
toolchain.json: Blender4.5.17 LTS official portable archive (SHA256 checked by
scripts/install-character-tools.ps1), MPFB2.0.18 at fixed commit
d0a32e57a7f915cb2f2b95410e2117648c7bbb7e. SDKs/cache stay ignored; neither is a
player/runtime dependency. GPL program tooling is separate from core CC0 source
data/output; see CHARACTER-PIPELINE.md and assets/licenses/CHARACTER-001.md.

Verified **2026-11-29**, using official sources plus live npm registry metadata.
Exact direct versions live in package.json files; transitives are frozen by
package-lock.json. `npm ci` is the reproducible installation command.

| Component | Pin | Compatibility evidence |
| --- | --- | --- |
| Node / npm | 24.18.0 / 12.2.1 | Installed versions exercised; Node 24 is LTS; Next requires Node ≥20.9 |
| CI actions | checkout 7.0.1 / setup-node 7.1.0, commit-pinned | Official release/tag/README verified; hosted ubuntu-latest requires runner ≥2.327.1; CI explicitly installs pinned npm |
| Godot / templates | 4.7.2-stable / 4.7.2.stable Standard | Official stable release and matching release assets; downloaded Windows editor SHA-256 verified |
| Next / React / React DOM | 16.4.6 / 19.3.1 / 19.3.1 | Live peer metadata accepts React 19; DOM requires React ^19.3.1 |
| TypeScript | 6.0.3 | Next ≥5.1; typescript-eslint 8.74.0 supports ≥4.8.4 and <6.1.0; TS 7.0.2 excluded |
| ESLint / typescript-eslint | 9.39.5 / 8.74.0 | React, JSX-a11y and import lint plugins currently declare ESLint support through 9; ESLint 10 excluded |
| Zod / ws / pg | 4.6.7 / 8.23.1 / 8.23.1 | Live package metadata, Node engines and runtime tests/builds |
| Playwright test tooling | 1.65.1 | Live registry engine requirement Node ≥20; actual Windows Chrome/Edge and managed browser channels exercised in V0.0.1 |
| esbuild (explicit bridge bundler) | 0.28.2 | Live registry requires Node ≥18; same exact installation helper already approved in foundation; browser bridge build exercised |
| PostgreSQL | 18.7-bookworm + digest in toolchain.json | Supported stable major with current maintenance release; Docker Hub tag/digest checked |
| Blender / Python | Not selected for asset pipeline | Python 3.14 present; Blender absent. No Blender API/version claim before first asset experiment |

The Godot archive lists 4.8-rc1 as a prerelease, so it was excluded. PostgreSQL
19.0 is stable but the maintained 18.7 line is selected as the conservative initial
baseline. The Docker image is a verified artifact, not an exercised local engine.
The Node Docker image tag/digest was also verified in the official Docker Hub
metadata; container recipes explicitly install the pinned npm version before ci.

ESLint 9.39.5 carries an upstream deprecation warning. It is retained as the
compatible pinned set because the current Next lint plugins do not all declare
ESLint 10 support. An attempted 10 upgrade produced peer conflicts and was
rejected; no `--force` or `--legacy-peer-deps` override is used. Review the lint
stack's support/security status before the next upgrade.

Official sources:

- [Godot 4.7.2 release and downloads](https://godotengine.org/download/archive/4.7.2-stable/)
- [Official Godot release assets and digests](https://api.github.com/repos/godotengine/godot-builds/releases/tags/4.7.2-stable)
- [Godot Web export requirements](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)
- [Next installation and Node/TS requirements](https://nextjs.org/docs/app/getting-started/installation)
- [Node release support](https://nodejs.org/en/about/previous-releases)
- [PostgreSQL support policy](https://www.postgresql.org/support/versioning/)
- [Postgres image metadata](https://hub.docker.com/v2/repositories/library/postgres/tags/18.7-bookworm)
- [npm package metadata](https://registry.npmjs.org/next) (also queried for every direct dependency)
- [Official checkout release](https://github.com/actions/checkout/releases/tag/v7.0.1) and [setup-node release](https://github.com/actions/setup-node/releases/tag/v7.1.0)
- [Node image metadata](https://hub.docker.com/v2/repositories/library/node/tags/24.18.0-bookworm-slim)

Godot Standard Windows archive SHA-256:
`731980f9608d61333e5baf54a2ef17210acc7a538446c0cb9969f002aca1e953`.
Matching Standard templates archive SHA-256:
`f298490b8d44d934be425a5a65a51bf15f422428b229a06a6e11d9ffea248011`.
The template archive is not bundled or installed by this repository. Download
from the same official release and verify its hash before installation. Never
substitute a different Godot patch, prerelease, .NET build or template version.

V0.0.1's Windows bootstrap now downloads/verifies the two full official archives
and installs only their matching Web entries. The extracted single-thread release
ZIP hash is d3ee2f08cef0cf3cf6678a6355a92a8db48ccdd35cbd2e8bfd5f0e8a0b4032a0;
debug ZIP hash is 08962aefef811b603541d7951ac67ef00413aad2d978855183c28adee98f626a.
These were derived from the already SHA-256-verified official Standard archive.
Every export checks the engine version and the actual selected release-template
bytes. SDK downloads, installed templates, browser engines and generated exports
remain outside Git. This preset uses Godot's normal per-user versioned templates
directory; custom/self-contained template-directory overrides are not implemented.

V0.0.2 retains the engine/framework/Node/npm pins. Sharp **0.35.6**, already used
by the pinned Next build, is now an exact direct development dependency for
reproducible technical PNG variants. npm registry metadata was checked: Node
>=20.9.0; compatible with pinned Node24.18.0. Built-in imagegen created original
artwork; no provider SDK or runtime AI integration was added.

The installed Next16.4.6 config/typescript and CLI/typegen documentation identifies
next-env.d.ts as generated and recommends removing it from Git. V0.0.2 does so;
development and production generate their own references, and typecheck still
generates route declarations before strict tsc. This resolves9e14685's generated
reference churn without deleting includes or bypassing build validation.

The fresh V0.0.2 locked install emitted npm's support/deprecation notice for the
existing ESLint 9.39.5 pin. Installation and lint succeeded with that pin; it was
retained alongside the compatible plugins. Full validation and the separate
production dependency audit passed. Neither result extends upstream support or
establishes future security status.
