// Validate and build the pure-declarative `tron.old-school` theme capability
// pack, mirroring the Framework manifest rules and the current Tron theme pack
// format. Node.js >= 22 and Python >= 3.9, zero npm dependencies.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { archive } from './archive.mjs';

export const PACK_ID = 'tron.old-school';
export const PACK_CATEGORY = 'themes';
export const EXPECTED_PLATFORM = 'any';
export const EXPECTED_RUNTIME = 'declarative';
export const THEME_ID = 'old-school-v3';
export const THEME_NAME = 'Old School';
export const THEME_PROTOCOL_VERSION = 3;
export const THEME_SOURCE = `themes/${THEME_ID}`;
export const THEME_MANIFEST = 'tron/themes.json';
export const THEME_SKIN_ENTRY = `${THEME_SOURCE}/skin.json`;
export function themeCssRel(root) {
  const skin = readJson(root, THEME_SKIN_ENTRY);
  const css = skin?.resources?.css;
  if (typeof css !== 'string' || !/^assets\/[A-Za-z0-9_.-]+\.css$/.test(css)) {
    throw new Error(`Theme resources.css must be assets/<name>.css, got ${JSON.stringify(css)}`);
  }
  return css;
}
export function themeCssEntry(root) {
  return `${THEME_SOURCE}/${themeCssRel(root)}`;
}
export const BUILD_INFO = 'build-info.json';
export const TOOL_DIR = 'tools/tron-theme-spec';
export const PYTHON = process.env.PYTHON || 'python3';
export const RESERVED_PATHS = ['manifest.json', 'checksums.json', 'signature.json', 'receipt.json'];
export const GENERATED_RESOURCES = new Set([BUILD_INFO]);

const DECLARATION_ONLY_KEYS = [
  'backend',
  'implementations',
  'plugins',
  'extension_points',
  'pages',
  'tools',
  'http_tools',
  'mcp',
  'permissions',
  'skills',
  'dependencies',
  'oauth2_providers',
  'external_accounts',
  'config_schema',
];
const FORBIDDEN_ENTRY_SUFFIXES = ['.exe', '.dll', '.dylib', '.so', '.wasm'];
const MACH_O_MAGICS = ['feedface', 'cefaedfe', 'feedfacf', 'cffaedfe', 'cafebabe', 'bebafeca', 'cafebabf'];
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

const readJson = (root, name) => JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');

export function validateId(id) {
  if (typeof id !== 'string' || id === '' || id.startsWith('.') || id.length > 128 || !/^[A-Za-z0-9._-]+$/.test(id)) {
    throw new Error(`Invalid pack id: ${JSON.stringify(id)}`);
  }
}

export function safeRelative(relative) {
  if (typeof relative !== 'string' || relative === '' || /[\\:\x00-\x1f\x7f]/.test(relative)) {
    throw new Error(`Invalid relative path: ${relative}`);
  }
  for (const part of relative.split('/')) {
    if (!part || part === '.' || part === '..' || /[. ]$/.test(part) || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part)) {
      throw new Error(`Invalid relative path: ${relative}`);
    }
  }
  return relative;
}

export function caretMinimum(range) {
  const match = typeof range === 'string' ? /^\^(\d+)\.(\d+)\.(\d+)$/.exec(range.trim()) : null;
  return match ? match.slice(1).map(Number) : null;
}

const atLeast = (version, minimum) => {
  for (let index = 0; index < 3; index += 1) {
    if (version[index] !== minimum[index]) return version[index] > minimum[index];
  }
  return true;
};

export function nativeMagic(head) {
  if (head.length >= 4 && head.subarray(0, 4).equals(Buffer.from([0x7f, 0x45, 0x4c, 0x46]))) return 'ELF';
  if (head.length >= 4 && MACH_O_MAGICS.includes(head.subarray(0, 4).toString('hex'))) return 'Mach-O';
  if (head.length >= 0x40 && head[0] === 0x4d && head[1] === 0x5a) {
    const offset = head.readUInt32LE(0x3c);
    if (offset + 4 <= head.length && head.subarray(offset, offset + 4).toString('latin1') === 'PE\0\0') return 'PE';
  }
  return null;
}

function assertNoNative(relative, data) {
  const lower = relative.toLowerCase();
  if (FORBIDDEN_ENTRY_SUFFIXES.some((suffix) => lower.endsWith(suffix))) {
    throw new Error(`Declarative pack must not contain native binaries: ${relative}`);
  }
  const format = nativeMagic(data.subarray(0, 4096));
  if (format) throw new Error(`Declarative pack must not contain native binaries (${format}): ${relative}`);
}

function assertNoControl(text, label) {
  if (typeof text !== 'string' || /[\u0000-\u001f\u007f-\u009f]/.test(text)) {
    throw new Error(`${label} must be a single-line string without control characters`);
  }
}

function themeTool(root) {
  const tool = path.join(root, TOOL_DIR, 'scripts', 'theme_pack.py');
  if (!fs.existsSync(tool) || fs.lstatSync(tool).isSymbolicLink() || !fs.lstatSync(tool).isFile()) {
    throw new Error(`Missing vendored theme validator: ${TOOL_DIR}/scripts/theme_pack.py`);
  }
  return tool;
}

export function runThemePack(root, args) {
  const tool = themeTool(root);
  const result = spawnSync(PYTHON, [tool, ...args], { encoding: 'utf8' });
  if (result.error) throw new Error(`Could not run ${PYTHON}: ${result.error.message}`);
  if (result.stderr.trim()) process.stderr.write(result.stderr);
  if (result.status !== 0) {
    throw new Error(`theme_pack.py ${args[0]} failed: ${(result.stderr || result.stdout || '').trim()}`);
  }
  return result.stdout.trim();
}

export function assertPythonVersion() {
  const result = spawnSync(PYTHON, ['-c', 'import sys; print(".".join(map(str, sys.version_info[:3])))'], { encoding: 'utf8' });
  if (result.error) throw new Error(`Could not run ${PYTHON}: ${result.error.message}`);
  if (result.status !== 0) throw new Error(`Could not determine Python version: ${(result.stderr || '').trim()}`);
  const version = result.stdout.trim();
  const [major, minor] = version.split('.').map(Number);
  if (major < 3 || (major === 3 && minor < 9)) throw new Error(`Python >= 3.9 required, got ${version}`);
  return version;
}

export function checkThemeSource(root) {
  const skinPath = path.join(root, THEME_SOURCE, 'skin.json');
  if (!fs.existsSync(skinPath) || fs.lstatSync(skinPath).isSymbolicLink() || !fs.lstatSync(skinPath).isFile()) {
    throw new Error(`Missing theme source: ${THEME_SOURCE}/skin.json`);
  }
  const skin = readJson(root, `${THEME_SOURCE}/skin.json`);
  if (skin.id !== THEME_ID) throw new Error(`Theme id must be ${THEME_ID}, got ${JSON.stringify(skin.id)}`);
  if (skin.name !== THEME_NAME) throw new Error(`Theme name must be ${THEME_NAME}, got ${JSON.stringify(skin.name)}`);
  if (skin.version !== THEME_PROTOCOL_VERSION) throw new Error(`Theme protocol version must be ${THEME_PROTOCOL_VERSION}`);
  if (!skin.variants || !skin.variants.light || !skin.variants.dark) throw new Error('Theme must provide both light and dark palettes');
  if (typeof skin.resources?.css !== 'string' || !/^assets\/[A-Za-z0-9_.-]+\.css$/.test(skin.resources.css)) {
    throw new Error('Theme resources.css must be assets/<name>.css');
  }
  if (skin.resources?.background || skin.resources?.font) throw new Error('Old School is an offline CSS-only theme: background/font resources must stay null');
  runThemePack(root, ['validate', path.join(root, THEME_SOURCE)]);
  return skin;
}

export function validateManifest(manifest, { root = process.cwd() } = {}) {
  validateId(manifest.id);
  if (manifest.id !== PACK_ID) throw new Error(`Pack id must be ${PACK_ID}`);
  if (manifest.manifest_version !== 1) throw new Error('manifest_version must be 1');
  if (typeof manifest.name !== 'string' || !manifest.name.trim() || manifest.name.length > 120) throw new Error('Missing or invalid manifest.name');
  assertNoControl(manifest.name, 'manifest.name');
  if (!SEMVER.test(manifest.version ?? '')) throw new Error('manifest.version must be valid SemVer');
  if (manifest.category !== PACK_CATEGORY) throw new Error(`Pack category must be ${PACK_CATEGORY}`);
  if (manifest.platform !== EXPECTED_PLATFORM || manifest.runtime !== EXPECTED_RUNTIME) {
    throw new Error(`Pack must declare platform: "${EXPECTED_PLATFORM}" and runtime: "${EXPECTED_RUNTIME}"`);
  }
  const framework = caretMinimum(manifest.framework);
  if (!framework || !atLeast(framework, [1, 2, 0])) {
    throw new Error('manifest.framework must be a ^x.y.z range >= ^1.2.0');
  }
  for (const key of DECLARATION_ONLY_KEYS) {
    const value = manifest[key];
    const empty = value === undefined || value === null || (Array.isArray(value) && value.length === 0)
      || (typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 0);
    if (!empty) throw new Error(`Pure resource theme pack must not declare manifest.${key}`);
  }
  if (!manifest.description || typeof manifest.description !== 'object' || Array.isArray(manifest.description)) {
    throw new Error('manifest.description must be a localized object');
  }
  for (const [locale, text] of Object.entries(manifest.description)) {
    assertNoControl(locale, 'manifest.description locale');
    if (typeof text !== 'string' || !text.trim() || [...text].length > 280) {
      throw new Error(`manifest.description.${locale} must be 1-280 characters`);
    }
  }
  for (const required of ['zh-CN', 'en']) {
    if (!manifest.description[required]?.trim()) throw new Error(`manifest.description is missing ${required}`);
  }
  if (!Array.isArray(manifest.resources)) throw new Error('manifest.resources must be an array');
  const resources = new Set();
  for (const resource of manifest.resources) {
    safeRelative(resource);
    if (RESERVED_PATHS.includes(resource)) throw new Error(`Reserved path cannot be listed in resources: ${resource}`);
    if (resources.has(resource)) throw new Error(`Duplicate resource entry: ${resource}`);
    resources.add(resource);
    if (GENERATED_RESOURCES.has(resource)) continue;
    const target = path.join(root, resource);
    if (!fs.existsSync(target) || fs.lstatSync(target).isSymbolicLink() || !fs.lstatSync(target).isFile()) {
      throw new Error(`Resource file missing, symlink, or not a regular file: ${resource}`);
    }
  }
  const cssEntry = themeCssEntry(root);
  for (const required of ['README.md', 'README.zh-CN.md', BUILD_INFO, THEME_MANIFEST, THEME_SKIN_ENTRY, cssEntry]) {
    if (!resources.has(required)) throw new Error(`manifest.resources must include ${required}`);
  }
  if (resources.has(`${THEME_SOURCE}.zip`)) {
    throw new Error('Capability packs declare unpacked theme files via tron/themes.json; do not embed a nested theme ZIP');
  }
  const themesDeclaration = readJson(root, THEME_MANIFEST);
  if (themesDeclaration.version !== 1 || !Array.isArray(themesDeclaration.themes) || themesDeclaration.themes.length !== 1) {
    throw new Error(`${THEME_MANIFEST} must declare version 1 and one theme entry`);
  }
  if (themesDeclaration.themes[0]?.file !== THEME_SKIN_ENTRY) {
    throw new Error(`${THEME_MANIFEST} themes[0].file must be ${THEME_SKIN_ENTRY}`);
  }
  return manifest;
}

export function checkProject(root) {
  for (const forbidden of ['native', 'packager', 'wasm-src']) {
    if (fs.existsSync(path.join(root, forbidden))) throw new Error(`Declarative pack must not contain ${forbidden}/ directory`);
  }
  const manifest = validateManifest(readJson(root, 'manifest.json'), { root });
  const skin = checkThemeSource(root);
  // Catch accidental theme files the packager would silently ignore.
  const themeFiles = [];
  const walk = (directory, prefix = '') => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isSymbolicLink()) throw new Error(`Theme source must not contain symlinks: ${relative}`);
      if (entry.isDirectory()) walk(path.join(directory, entry.name), relative);
      else themeFiles.push(relative);
    }
  };
  walk(path.join(root, THEME_SOURCE));
  for (const expected of ['skin.json', themeCssRel(root)]) {
    if (!themeFiles.includes(expected)) throw new Error(`Theme source is missing ${THEME_SOURCE}/${expected}`);
  }
  return { manifest, skin, themeFiles };
}

export function buildThemeZip(root) {
  checkThemeSource(root);
  const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'tron-old-school-theme-'));
  try {
    const destination = path.join(staging, `${THEME_ID}.zip`);
    runThemePack(root, ['pack', path.join(root, THEME_SOURCE), destination]);
    const bytes = fs.readFileSync(destination);
    runThemePack(root, ['validate', destination]);
    return bytes;
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
}

export function buildInfo({ manifest, cssEntry, skinBytes, cssBytes, themeBytes }) {
  return {
    mode: EXPECTED_RUNTIME,
    platform: EXPECTED_PLATFORM,
    runtime: EXPECTED_RUNTIME,
    platformScope: 'universal',
    targetOs: 'any',
    targetArch: 'any',
    framework: manifest.framework,
    theme: {
      id: THEME_ID,
      name: THEME_NAME,
      protocolVersion: THEME_PROTOCOL_VERSION,
      entry: THEME_SKIN_ENTRY,
      stylesheet: cssEntry,
      skinSha256: sha256(skinBytes),
      cssSha256: sha256(cssBytes),
      standaloneZipBytes: themeBytes.length,
      standaloneZipSha256: sha256(themeBytes),
    },
  };
}

export function build(root, { version = '', destinationDir = null } = {}) {
  const { manifest } = checkProject(root);
  if (version && version !== manifest.version) throw new Error('VERSION must match manifest.json');
  const themeBytes = buildThemeZip(root);
  const files = new Map();
  let info = null;
  for (const resource of manifest.resources) {
    if (resource === BUILD_INFO) continue;
    const target = path.join(root, resource);
    const data = fs.readFileSync(target);
    assertNoNative(resource, data);
    files.set(resource, data);
  }
  const cssEntry = themeCssEntry(root);
  info = buildInfo({
    manifest,
    cssEntry,
    skinBytes: files.get(THEME_SKIN_ENTRY),
    cssBytes: files.get(cssEntry),
    themeBytes,
  });
  files.set(BUILD_INFO, Buffer.from(`${JSON.stringify(info, null, 2)}\n`));
  files.set('manifest.json', Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`));
  for (const [relative, data] of files) assertNoNative(relative, data);

  const packBytes = archive(files);
  const output = destinationDir ? path.resolve(destinationDir) : path.join(root, 'output');
  if (fs.existsSync(output) && fs.lstatSync(output).isSymbolicLink()) throw new Error('output must not be a symlink');
  fs.mkdirSync(output, { recursive: true });
  if (!destinationDir) {
    for (const name of fs.readdirSync(output)) {
      if (/^tron\.old-school\.any-.*\.zip$/.test(name) || name === `${THEME_ID}.zip`) {
        fs.rmSync(path.join(output, name), { force: true });
      }
    }
  }
  const packName = `${PACK_ID}.any-${manifest.version}.zip`;
  const themeDestination = path.join(output, `${THEME_ID}.zip`);
  const packDestination = path.join(output, packName);
  fs.writeFileSync(themeDestination, themeBytes);
  fs.writeFileSync(packDestination, packBytes);
  return {
    manifest,
    info,
    packDestination,
    packName,
    themeDestination,
    packBytes: packBytes.length,
    themeBytes: themeBytes.length,
    fileCount: files.size + 1,
  };
}

// Used by `make doctor` and `make test`.
export function projectRoot() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(here, '..');
}
