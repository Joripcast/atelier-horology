import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildLivelyProperties, LIVELY_INFO_TEMPLATE } from './lively-templates.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR_REL = process.env.LIVELY_OUT_DIR || 'dist-lively';
const OUT_DIR = path.resolve(ROOT_DIR, OUT_DIR_REL);
const CATALOG_PATH = path.join(ROOT_DIR, 'src', 'designs', 'catalog.json');
const OPTIONAL_ASSETS_DIR = path.join(ROOT_DIR, 'public', 'lively');

const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
if (!Array.isArray(catalog) || catalog.length === 0) {
  console.error('Error: src/designs/catalog.json is empty or invalid.');
  process.exit(1);
}

// Empty files inside previous assets/lively dirs without deleting the directories themselves
// (avoids Windows/exFAT EPERM pending-delete lock when Vite recreates subdirectories)
for (const sub of ['assets', 'lively']) {
  const target = path.join(OUT_DIR, sub);
  if (!fs.existsSync(target)) {
    fs.mkdirSync(target, { recursive: true });
  }
  for (const entry of fs.readdirSync(target)) {
    try {
      fs.rmSync(path.join(target, entry), { recursive: true, force: true });
    } catch {
      // Ignore locked handle
    }
  }
}

const viteBin = path.join(ROOT_DIR, 'node_modules', 'vite', 'bin', 'vite.js');
const buildResult = spawnSync(
  process.execPath,
  [viteBin, 'build', '--outDir', OUT_DIR_REL, '--emptyOutDir', 'false'],
  {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    env: {
      ...process.env,
      VITE_HOST_MODE: 'lively',
    },
  },
);

if (buildResult.status !== 0) {
  process.exit(buildResult.status ?? 1);
}

fs.writeFileSync(
  path.join(OUT_DIR, 'LivelyInfo.json'),
  `${JSON.stringify(LIVELY_INFO_TEMPLATE, null, 2)}\n`,
  'utf8',
);

const livelyProperties = buildLivelyProperties(catalog);
fs.writeFileSync(
  path.join(OUT_DIR, 'LivelyProperties.json'),
  `${JSON.stringify(livelyProperties, null, 2)}\n`,
  'utf8',
);

for (const optionalFile of ['thumbnail.jpg', 'preview.gif']) {
  const srcPath = path.join(OPTIONAL_ASSETS_DIR, optionalFile);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, path.join(OUT_DIR, optionalFile));
  }
}

for (const folderName of ['photos', 'logos']) {
  const destFolder = path.join(OUT_DIR, folderName);
  fs.mkdirSync(destFolder, { recursive: true });
  const srcFolder = path.join(OPTIONAL_ASSETS_DIR, folderName);
  if (fs.existsSync(srcFolder)) {
    for (const entry of fs.readdirSync(srcFolder)) {
      const srcItem = path.join(srcFolder, entry);
      if (fs.statSync(srcItem).isFile()) {
        fs.copyFileSync(srcItem, path.join(destFolder, entry));
      }
    }
  }
}

// Offline & relative-path audit on generated dist-lively/
const forbiddenPatterns = [
  { label: 'absolute /assets/ path', regex: /["'(]\/assets\// },
  { label: 'external Google Fonts CDN', regex: /fonts\.(googleapis|gstatic)\.com/i },
];

const filesToAudit = [path.join(OUT_DIR, 'index.html')];
const assetsDir = path.join(OUT_DIR, 'assets');
if (fs.existsSync(assetsDir)) {
  for (const entry of fs.readdirSync(assetsDir)) {
    if (entry.endsWith('.js') || entry.endsWith('.css')) {
      filesToAudit.push(path.join(assetsDir, entry));
    }
  }
}

for (const filePath of filesToAudit) {
  const content = fs.readFileSync(filePath, 'utf8');
  for (const check of forbiddenPatterns) {
    if (check.regex.test(content)) {
      console.error(`Audit failed: ${check.label} found in ${path.relative(ROOT_DIR, filePath)}`);
      process.exit(1);
    }
  }
}

console.log(
  `Lively Wallpaper package ready at dist-lively/ (${catalog.length} designs synced).`,
);
