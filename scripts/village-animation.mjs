import { readFile, writeFile, mkdir, access, copyFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, URLSearchParams } from "node:url";
import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import { inflateRawSync } from "node:zlib";
import { spawnSync, execFileSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const local = resolve(root, ".local/animation-v006"), output = resolve(local, "output");
const archiveSha = "cc73fc4e495b82958207316596317a3f40b9fa38065bde1027937452da537724";
const sourceSha = "be684571ed655a1b892c2c07e6e2aeca053b606c442d34004adaf1d944090d01";
const selected = ["Idle_Loop", "Walk_Loop", "Jog_Fwd_Loop", "Sprint_Loop", "Sword_Idle", "Idle_Torch_Loop"];
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const mode = process.argv[2] ?? "prepare";
if (!["prepare", "register", "check"].includes(mode)) throw Error("Use prepare, register or check");
await mkdir(output, { recursive: true });

async function downloadFreeStandard() {
  const base = "https://quaternius.itch.io/universal-animation-library";
  const page = await fetch(base + "/purchase"), html = await page.text();
  const cookie = page.headers.getSetCookie().map(v => v.split(";")[0]).join("; ");
  const token = html.match(/name="csrf_token" value="([^"]+)"/)?.[1];
  if (!page.ok || !token) throw Error("Official public free-download form is unavailable");
  const headers = { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookie, Referer: base + "/purchase", "X-Requested-With": "XMLHttpRequest" };
  const navigation = await fetch(base + "/download_url", { method: "POST", headers, body: new URLSearchParams({ csrf_token: token }) });
  const destination = await navigation.json();
  if (!navigation.ok || !destination.url) throw Error("Official free download navigation failed");
  const downloadPage = await fetch(destination.url, { headers: { Cookie: cookie } }), body = await downloadPage.text();
  if (!downloadPage.ok || !body.includes("Universal Animation Library[Standard].zip")) throw Error("Free Standard package is not available; no paid substitute is permitted");
  const upload = body.match(/data-upload_id="([^"]+)"/)?.[1], csrf = body.match(/name="csrf_token" value="([^"]+)"/)?.[1] ?? token;
  if (!upload) throw Error("Free upload registration missing");
  const response = await fetch(base + "/file/" + upload + "?source=game_download", { method: "POST", headers, body: new URLSearchParams({ csrf_token: csrf }) });
  const link = await response.json();
  if (!response.ok || !link.url) throw Error("Official free Standard download was rejected");
  const file = await fetch(link.url);
  if (!file.ok || Number(file.headers.get("content-length") ?? 0) > 30000000) throw Error("Unexpected archive response");
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length !== 15904933 || hash(bytes) !== archiveSha) throw Error("Upstream archive differs from reviewed CC0 revision; review before changing the pin");
  await writeFile(resolve(local, "ual-standard.zip"), bytes);
  // Anonymous public CSRF/cookie/CDN URLs remain only in memory, never in files.
  return bytes;
}

function zipFile(zip, wanted) {
  let end = zip.length - 22;
  while (end >= Math.max(0, zip.length - 65557) && zip.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw Error("Invalid ZIP directory");
  let p = zip.readUInt32LE(end + 16), count = zip.readUInt16LE(end + 10);
  for (let i = 0; i < count; i++) {
    if (zip.readUInt32LE(p) !== 0x02014b50) throw Error("Invalid ZIP entry");
    const method = zip.readUInt16LE(p + 10), compressed = zip.readUInt32LE(p + 20), size = zip.readUInt32LE(p + 24), nameLength = zip.readUInt16LE(p + 28), extra = zip.readUInt16LE(p + 30), comment = zip.readUInt16LE(p + 32), offset = zip.readUInt32LE(p + 42);
    const name = zip.subarray(p + 46, p + 46 + nameLength).toString("utf8");
    if (name === wanted) {
      if (size > 12000000 || compressed > 12000000 || ![0, 8].includes(method) || zip.readUInt32LE(offset) !== 0x04034b50) throw Error("Unsupported bounded source entry");
      const start = offset + 30 + zip.readUInt16LE(offset + 26) + zip.readUInt16LE(offset + 28), data = zip.subarray(start, start + compressed);
      const bytes = method === 8 ? inflateRawSync(data, { maxOutputLength: 12000000 }) : data;
      if (bytes.length !== size) throw Error("Source ZIP size mismatch");
      return bytes;
    }
    p += 46 + nameLength + extra + comment;
  }
  throw Error("Reviewed archive entry missing: " + wanted);
}

function selectedGlb(bytes) {
  const jsonLength = bytes.readUInt32LE(12), original = JSON.parse(bytes.subarray(20, 20 + jsonLength).toString("utf8")), bin = bytes.subarray(28 + jsonLength);
  const nodeMap = new Map(), nodes = [];
  original.nodes.forEach((n, i) => { if (n.mesh === undefined) { nodeMap.set(i, nodes.length); nodes.push({ ...n }); } });
  for (const n of nodes) if (n.children) n.children = n.children.filter(i => nodeMap.has(i)).map(i => nodeMap.get(i));
  const chunks = [], accessors = [], views = [], mapped = new Map(); let length = 0;
  function accessor(i) {
    if (mapped.has(i)) return mapped.get(i);
    const a = original.accessors[i], v = original.bufferViews[a.bufferView], width = { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type];
    if (!width || a.componentType !== 5126 || a.sparse) throw Error("Unexpected reviewed animation accessor");
    const data = Buffer.alloc(a.count * width * 4), start = (v.byteOffset ?? 0) + (a.byteOffset ?? 0), stride = v.byteStride ?? width * 4;
    for (let k = 0; k < a.count; k++) bin.copy(data, k * width * 4, start + k * stride, start + k * stride + width * 4);
    const id = accessors.length, viewId = views.length;
    chunks.push(data); views.push({ buffer: 0, byteOffset: length, byteLength: data.length }); length += data.length;
    accessors.push({ ...a, byteOffset: 0, bufferView: viewId }); mapped.set(i, id); return id;
  }
  const animations = selected.map(name => {
    const a = original.animations.find(v => v.name === name); if (!a) throw Error("Reviewed clip missing: " + name);
    return { ...a, channels: a.channels.map(c => ({ ...c, target: { ...c.target, node: nodeMap.get(c.target.node) } })), samplers: a.samplers.map(s => ({ ...s, input: accessor(s.input), output: accessor(s.output) })) };
  });
  const g = { asset: { version: "2.0", generator: "Serrian bounded Quaternius CC0 channel extraction" }, scenes: [{ nodes: original.scenes[original.scene ?? 0].nodes.filter(n => nodeMap.has(n)).map(n => nodeMap.get(n)) }], scene: 0, nodes, animations, accessors, bufferViews: views, buffers: [{ byteLength: length }] };
  const json = Buffer.from(JSON.stringify(g)), paddedJson = Buffer.concat([json, Buffer.alloc((4 - json.length % 4) % 4, 32)]), binary = Buffer.concat(chunks), paddedBin = Buffer.concat([binary, Buffer.alloc((4 - binary.length % 4) % 4)]), result = Buffer.alloc(28 + paddedJson.length + paddedBin.length);
  result.write("glTF"); result.writeUInt32LE(2, 4); result.writeUInt32LE(result.length, 8); result.writeUInt32LE(paddedJson.length, 12); result.writeUInt32LE(0x4e4f534a, 16); paddedJson.copy(result, 20); result.writeUInt32LE(paddedBin.length, 20 + paddedJson.length); result.writeUInt32LE(0x004e4942, 24 + paddedJson.length); paddedBin.copy(result, 28 + paddedJson.length);
  return { bytes: result, availableClips: original.animations.map(a => a.name) };
}

if (mode === "check") {
  const { animationManifestSchema, animationPackageSchema } = await import("@serrian/contracts");
  const manifest = JSON.parse(await readFile(resolve(root, "assets/manifests/animation.json"), "utf8")), bytes = await readFile(resolve(root, "assets/runtime/animation", manifest.package.file));
  animationManifestSchema.parse(manifest);
  if (hash(bytes) !== manifest.package.sha256 || bytes.length !== manifest.package.bytes) throw Error("Registered animation package changed");
  const data = JSON.parse(bytes), catalog = JSON.parse(await readFile(resolve(root, "assets/manifests/appearance.json"), "utf8"));
  animationPackageSchema.parse(data);
  if (JSON.stringify(data.rig) !== JSON.stringify(catalog.rig.bones) || hash(Buffer.from(JSON.stringify(data.rig))) !== data.rigRestSha256) throw Error("Animation rig changed");
  const provenance = JSON.parse(await readFile(resolve(root, "assets/licenses/animation-provenance.json"), "utf8"));
  if (provenance.runtime.sha256 !== manifest.package.sha256 || hash(await readFile(resolve(root, "assets/source/animation", provenance.selectedSource.filename))) !== provenance.selectedSource.sha256 || hash(await readFile(resolve(root, "assets/licenses", provenance.publisherLicense.filename))) !== provenance.publisherLicense.sha256) throw Error("Animation source/license provenance mismatch");
  console.log("Animation schemas, hashes, byte count, source/license provenance and exact existing53-bone rest profile verified");
} else {
  const archivePath = process.argv.includes("--archive") ? resolve(process.argv[process.argv.indexOf("--archive") + 1]) : resolve(local, "ual-standard.zip");
  if (process.argv.includes("--archive") && !existsSync(archivePath)) throw Error("Explicit reviewed archive path does not exist");
  const zip = existsSync(archivePath) ? await readFile(archivePath) : await downloadFreeStandard();
  if (hash(zip) !== archiveSha) throw Error("Archive pin mismatch");
  const raw = zipFile(zip, "Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard_RM.glb");
  if (hash(raw) !== sourceSha) throw Error("Source GLB pin mismatch");
  const license = zipFile(zip, "Universal Animation Library[Standard]/License.txt").toString("utf8").replaceAll("\r\n", "\n"), subset = selectedGlb(raw), subsetPath = resolve(local, "ual-selected-r1.glb");
  await writeFile(subsetPath, subset.bytes); await writeFile(resolve(local, "LICENSE-UPSTREAM.txt"), license);
  const catalog = JSON.parse(await readFile(resolve(root, "assets/manifests/appearance.json"), "utf8")), rigSha = hash(Buffer.from(JSON.stringify(catalog.rig.bones)));
  const executable = process.env.BLENDER_BIN ?? resolve(root, ".tools/blender/blender-4.5.17-windows-x64/blender.exe");
  if (!existsSync(executable)) throw Error("Install the pinned optional Blender tool using npm run character:tools");
  const config = resolve(local, "blender-config"); await mkdir(config, { recursive: true });
  const result = spawnSync(executable, ["--background", "--factory-startup", "--offline-mode", "--python-exit-code", "1", "--python", resolve(root, "scripts/prepare-village-animation.py"), "--", "--source", subsetPath, "--output-dir", output, "--rig-rest-sha256", rigSha], { cwd: root, stdio: "inherit", windowsHide: true, env: { ...process.env, BLENDER_USER_CONFIG: config, PYTHONHASHSEED: "0" } });
  if (result.error || result.status !== 0) throw Error("Animation preparation failed; registered files unchanged");
  const bytes = await readFile(resolve(output, "village-motion-r1.json"));
  const manifest = { schemaVersion: 1, catalogId: "serrian.animation.village", revision: 1, rigProfile: catalog.rig.profile, package: { file: "village-motion-r1.json", revision: 1, sha256: hash(bytes), bytes: bytes.length } };
  const { animationManifestSchema, animationPackageSchema } = await import("@serrian/contracts");
  animationManifestSchema.parse(manifest); animationPackageSchema.parse(JSON.parse(bytes));
  const preparation = JSON.parse(await readFile(resolve(output, "preparation-report.json"), "utf8"));
  const provenance = { id: "ANIMATION-001", publisher: "Quaternius", collaboratorsAcknowledgedByPublisher: ["Gonzalo Furnier"], license: "CC0-1.0", sourceUrl: "https://quaternius.itch.io/universal-animation-library", officialUrl: "https://quaternius.com/packs/universalanimationlibrary.html", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", sourceArchive: { filename: "Universal Animation Library[Standard].zip", bytes: zip.length, sha256: archiveSha, pricePaid: 0 }, originalSource: { filename: "Unreal-Godot/UAL1_Standard_RM.glb", bytes: raw.length, sha256: sourceSha }, selectedSource: { filename: "ual-selected-r1.glb", bytes: subset.bytes.length, sha256: hash(subset.bytes), clips: selected }, publisherLicense: { filename: "ANIMATION-SOURCE-CC0.txt", bytes: Buffer.byteLength(license), sha256: hash(Buffer.from(license)), normalization: "Publisher text CRLF converted to LF; wording unchanged" }, availableSourceClips: subset.availableClips, runtime: manifest.package, torsoRestCorrection: { angleDegrees: preparation.torsoRestCorrection.angleDegrees, maximumAllowedDegrees: 15, method: preparation.torsoRestCorrection.method }, preparationScript: "scripts/prepare-village-animation.py", animationAuthorship: "Authored upstream animation. No motion-capture or production-quality acceptance claim.", modifications: ["Bounded channel-only extraction with no mannequin meshes/materials", "53-bone physical-axis retarget preserving existing rest, inverse binds and wardrobe", "Constant bounded torso-rest offset compensation calibrated over24 source/target reference poses; relative authored joint motion preserved", "In-place root, pelvis/flat-ground contact calibration and cadence from measured foot travel", "Jog ankle fore/aft excursion scaled0.58 with unchanged limb lengths; bounded offline contact correction retained only if measured RMS improves", "Upper-body carry pose samples; runtime blends, visual pelvis clearance and noncanonical presentation lean"], ownerArtisticAcceptance: "Pending" };
  await writeFile(resolve(output, "animation-manifest.json"), JSON.stringify(manifest, null, 2) + "\n"); await writeFile(resolve(output, "animation-provenance.json"), JSON.stringify(provenance, null, 2) + "\n");
  if (mode === "register") {
    const copies = [[resolve(output, "village-motion-r1.json"), "assets/runtime/animation/village-motion-r1.json"], [resolve(output, "preparation-report.json"), "assets/source/animation/preparation-report.json"], [subsetPath, "assets/source/animation/ual-selected-r1.glb"], [resolve(local, "LICENSE-UPSTREAM.txt"), "assets/licenses/ANIMATION-SOURCE-CC0.txt"], [resolve(output, "animation-provenance.json"), "assets/licenses/animation-provenance.json"], [resolve(output, "animation-manifest.json"), "assets/manifests/animation.json"]];
    for (const [, relative] of copies) { if (execFileSync("git", ["ls-files", "--", relative], { cwd: root }).length) throw Error("Refusing published artifact: " + relative); try { await access(resolve(root, relative)); if (!process.argv.includes("--replace-unpublished")) throw Error("Refusing existing artifact: " + relative); } catch (e) { if (e.code !== "ENOENT") throw e; } }
    for (const [from, relative] of copies) { const to = resolve(root, relative); await mkdir(dirname(to), { recursive: true }); await copyFile(from, to); }
    console.log("Registered bounded animation source/license/package; immutable artifacts, manifest last");
  } else console.log("Prepared animation review output without modifying registered content: " + output);
}
