import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_LIVELY = process.env.LIVELY_OUT_DIR
  ? path.resolve(ROOT_DIR, process.env.LIVELY_OUT_DIR)
  : path.join(ROOT_DIR, 'dist-lively');
const CATALOG_PATH = path.join(ROOT_DIR, 'src', 'designs', 'catalog.json');

const errors = [];
const warnings = [];

function assert(condition, message) {
  if (!condition) {
    errors.push(message);
  }
}

assert(fs.existsSync(DIST_LIVELY), 'Folder dist-lively/ tidak ditemukan. Jalankan npm run build:lively terlebih dahulu.');

const indexPath = path.join(DIST_LIVELY, 'index.html');
const infoPath = path.join(DIST_LIVELY, 'LivelyInfo.json');
const propsPath = path.join(DIST_LIVELY, 'LivelyProperties.json');

assert(fs.existsSync(indexPath), 'File wajib dist-lively/index.html tidak ditemukan.');
assert(fs.existsSync(infoPath), 'File wajib dist-lively/LivelyInfo.json tidak ditemukan.');
assert(fs.existsSync(propsPath), 'File wajib dist-lively/LivelyProperties.json tidak ditemukan.');

if (fs.existsSync(infoPath)) {
  const info = JSON.parse(fs.readFileSync(infoPath, 'utf8'));
  assert(info.Type === 1, `LivelyInfo.json Type harus 1 (ditemukan: ${info.Type}).`);
  assert(info.FileName === 'index.html', `LivelyInfo.json FileName harus "index.html" (ditemukan: ${info.FileName}).`);
  assert(info.IsAbsolutePath === false, `LivelyInfo.json IsAbsolutePath harus false.`);
  assert(info.Author === 'Abid Zhorif', `LivelyInfo.json Author harus "Abid Zhorif" (ditemukan: ${info.Author}).`);
}

if (!fs.existsSync(path.join(DIST_LIVELY, 'thumbnail.jpg'))) {
  warnings.push('thumbnail.jpg belum tersedia di dist-lively/ (opsional, letakkan di public/lively/thumbnail.jpg sebelum build).');
}
if (!fs.existsSync(path.join(DIST_LIVELY, 'preview.gif'))) {
  warnings.push('preview.gif belum tersedia di dist-lively/ (opsional).');
}

if (fs.existsSync(propsPath)) {
  const props = JSON.parse(fs.readFileSync(propsPath, 'utf8'));
  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  const expectedKeys = [
    'designIndex',
    'clockScale',
    'offsetX',
    'offsetY',
    'motionMode',
    'showSecondHand',
    'showDate',
    'accentColor',
    'bgDim',
    'galleryEnabled',
    'galleryOpacity',
    'galleryPhoto1',
    'galleryPhoto2',
    'galleryPhoto3',
    'galleryPhoto4',
    'galleryPhoto5',
    'sponsorLogo',
  ];
  const validLivelyTypes = new Set([
    'slider',
    'textbox',
    'checkbox',
    'color',
    'button',
    'dropdown',
    'folderDropdown',
  ]);
  for (const [key, def] of Object.entries(props)) {
    assert(
      validLivelyTypes.has(def?.type),
      `Tipe kontrol Lively "${def?.type}" pada "${key}" tidak didukung oleh Lively Wallpaper.`,
    );
  }
  assert(
    JSON.stringify(Object.keys(props)) === JSON.stringify(expectedKeys),
    `LivelyProperties.json harus memuat properti: ${expectedKeys.join(', ')}.`,
  );
  assert(props.clockScale?.min === 30 && props.clockScale?.max === 95, 'clockScale min/max harus 30–95.');
  assert(props.offsetX?.min === -35 && props.offsetX?.max === 35, 'offsetX min/max harus -35–35.');
  assert(props.offsetY?.min === -35 && props.offsetY?.max === 35, 'offsetY min/max harus -35–35.');
  assert(props.bgDim?.min === 0 && props.bgDim?.max === 70, 'bgDim min/max harus 0–70.');
  assert(
    props.galleryOpacity?.min === 0 && props.galleryOpacity?.max === 100,
    'galleryOpacity min/max harus 0–100.',
  );
  assert(
    JSON.stringify(props.designIndex?.items) === JSON.stringify(catalog.map((d) => d.name)),
    'designIndex.items di LivelyProperties.json harus cocok 1:1 dengan src/designs/catalog.json.',
  );
}

// Audit offline assets, relative paths, and local fonts
const forbiddenPatterns = [
  { label: 'path absolut /assets/', regex: /["'(]\/assets\// },
  { label: 'CDN eksternal (fonts.googleapis / gstatic / unpkg / jsdelivr / cdnjs)', regex: /(fonts\.googleapis\.com|fonts\.gstatic\.com|unpkg\.com|jsdelivr\.net|cdnjs\.cloudflare\.com)/i },
];

let totalBytes = 0;
let fontCount = 0;
const assetSummary = [];

function walkDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDir(fullPath);
    } else {
      const size = fs.statSync(fullPath).size;
      totalBytes += size;
      const rel = path.relative(DIST_LIVELY, fullPath).replace(/\\/g, '/');
      assetSummary.push({ rel, size });
      if (/\.(woff2?|ttf)$/i.test(entry.name)) {
        fontCount += 1;
      }
      if (/\.(html|js|css)$/i.test(entry.name)) {
        const content = fs.readFileSync(fullPath, 'utf8');
        for (const check of forbiddenPatterns) {
          if (check.regex.test(content)) {
            errors.push(`Ditemukan ${check.label} di ${rel}`);
          }
        }
      }
    }
  }
}

if (fs.existsSync(DIST_LIVELY)) {
  walkDir(DIST_LIVELY);
}

assert(fontCount > 0, 'Tidak ada file font lokal (.woff2/.woff) di dist-lively/.');

console.log('=== Audit Paket Lively Wallpaper (dist-lively/) ===');
console.log(`Total file: ${assetSummary.length} | Font lokal: ${fontCount} | Ukuran total: ${(totalBytes / 1024).toFixed(1)} KB`);
for (const item of assetSummary) {
  if (/\.(html|json|js|css)$/i.test(item.rel)) {
    console.log(`  - ${item.rel}: ${(item.size / 1024).toFixed(2)} KB`);
  }
}

if (warnings.length > 0) {
  console.log('\nPeringatan (non-fatal):');
  for (const w of warnings) {
    console.warn(`  [WARN] ${w}`);
  }
}

if (errors.length > 0) {
  console.error('\nAudit GAGAL:');
  for (const err of errors) {
    console.error(`  [ERROR] ${err}`);
  }
  process.exit(1);
}

console.log('\nAudit dist-lively/ LULUS.');
