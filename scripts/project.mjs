import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import {
  PACK_ID,
  PYTHON,
  THEME_ID,
  assertPythonVersion,
  build,
  checkProject,
  projectRoot,
  runThemePack,
} from './build.mjs';

const root = projectRoot();
const task = process.argv[2] ?? 'help';
const version = process.env.CAP_VERSION ?? '';

function help() {
  console.log(`${PACK_ID} (category: themes, platform: any, runtime: declarative)

Targets:
  make help     Show this help message
  make doctor   Verify Node.js/Python versions and project layout
  make install  No external dependencies to install
  make clean    Remove generated output artifacts
  make format   Format manifest.json, theme JSON, and market descriptor
  make lint     Validate capability manifest and Old School theme source
  make test     Validate and build into a temporary directory, then verify archives
  make build    Build the capability pack ZIP and standalone theme ZIP into output/
  make dev      Run lint + build
  make deploy   Alias for build (both artifacts are ready for GitHub Release)
`);
}

function doctor() {
  const [major] = process.versions.node.split('.').map(Number);
  if (major < 22) throw new Error(`Node.js >= 22 required, got ${process.versions.node}`);
  const pythonVersion = assertPythonVersion();
  const skin = JSON.parse(fs.readFileSync(path.join(root, `themes/${THEME_ID}/skin.json`), 'utf8'));
  const cssRel = skin?.resources?.css;
  if (!cssRel) throw new Error(`Missing resources.css in themes/${THEME_ID}/skin.json`);
  const required = [
    'manifest.json',
    'README.md',
    'README.zh-CN.md',
    'market/tron.old-school.json',
    'tron/themes.json',
    `themes/${THEME_ID}/skin.json`,
    `themes/${THEME_ID}/${cssRel}`,
    'tools/tron-theme-spec/scripts/theme_pack.py',
    'tools/tron-theme-spec/references/tokens.json',
  ];
  for (const relative of required) {
    const target = path.join(root, relative);
    if (!fs.existsSync(target) || fs.lstatSync(target).isSymbolicLink() || !fs.lstatSync(target).isFile()) {
      throw new Error(`Missing required file: ${relative}`);
    }
  }
  console.log(`Node.js: v${process.versions.node}`);
  console.log(`Python: ${pythonVersion}`);
  console.log('Doctor OK');
}

function formatJson(relative) {
  const file = path.join(root, relative);
  const raw = fs.readFileSync(file, 'utf8');
  const formatted = `${JSON.stringify(JSON.parse(raw), null, 2)}\n`;
  if (raw !== formatted) {
    fs.writeFileSync(file, formatted);
    console.log(`Formatted ${relative}`);
  }
}

function formatCheck() {
  for (const relative of ['manifest.json', 'tron/themes.json', `themes/${THEME_ID}/skin.json`, 'market/tron.old-school.json']) {
    formatJson(relative);
  }
}

function clean() {
  fs.rmSync(path.join(root, 'output'), { recursive: true, force: true });
  fs.mkdirSync(path.join(root, 'output'), { recursive: true });
  console.log('Cleaned output/');
}

function lint() {
  const { manifest, skin, themeFiles } = checkProject(root);
  console.log(`Validated ${manifest.id}@${manifest.version} (category=${manifest.category}, platform=${manifest.platform}, runtime=${manifest.runtime})`);
  console.log(`Validated theme ${skin.id} (${skin.name}, protocol=${skin.version}, ${themeFiles.length} source files)`);
}

function test() {
  lint();
  const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'tron-old-school-pack-'));
  try {
    const result = build(root, { destinationDir: staging, version });
    const verifier = path.join(root, 'scripts', 'verify_archive.py');
    const verified = spawnSync(PYTHON, [verifier, result.packDestination, result.themeDestination], { encoding: 'utf8' });
    if (verified.stderr.trim()) process.stderr.write(verified.stderr);
    if (verified.status !== 0) throw new Error(`archive verification failed: ${(verified.stderr || verified.stdout || '').trim()}`);
    runThemePack(root, ['validate', result.themeDestination]);
    console.log(verified.stdout.trim());
    console.log(`Test OK: ${result.packName} + ${THEME_ID}.zip`);
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
}

function makeBuild() {
  const result = build(root, { version });
  console.log(`Built output/${result.packName} (${result.packBytes} bytes, ${result.fileCount} files)`);
  console.log(`Built output/${THEME_ID}.zip (${result.themeBytes} bytes)`);
}

try {
  switch (task) {
    case 'help':
      help();
      break;
    case 'doctor':
      doctor();
      break;
    case 'install':
      console.log('Pure declarative theme pack: zero npm dependencies. Requires Node.js >= 22 and Python >= 3.9.');
      break;
    case 'clean':
      clean();
      break;
    case 'format':
      formatCheck();
      break;
    case 'lint':
      lint();
      break;
    case 'test':
      test();
      break;
    case 'build':
    case 'deploy':
      makeBuild();
      break;
    case 'dev':
      lint();
      makeBuild();
      break;
    default:
      throw new Error(`Unknown target: ${task}`);
  }
} catch (error) {
  console.error(error.message);
  process.exit(1);
}