import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { founders } from '../src/data/founders.js';
import { startups } from '../src/data/startups.js';
import { investors } from '../src/data/investors.js';
import { opportunities } from '../src/data/opportunities.js';
import { experts } from '../src/data/experts.js';
import { insights } from '../src/data/insights.js';
import { ecosystemHubs } from '../src/data/categories.js';
import { globalCompanies13 } from '../src/data/globalCompanies13.js';

function isValidImageBuffer(buf) {
  if (!buf || buf.length < 16) return false;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpeg';
  // PNG: 89 50 4E 47
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  // WebP: RIFF....WEBP
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'webp';
  // GIF: GIF87a / GIF89a
  if (buf.subarray(0, 3).toString('ascii') === 'GIF') return 'gif';
  return false;
}

const refs = [];
const addRef = (group, label, img) => {
  if (img) refs.push({ group, label, img });
};

founders.forEach((f) => {
  addRef('founder', f.name, f.image);
  addRef('founder-fallback', f.name, f.fallbackCompanyImage);
});
startups.forEach((s) => addRef('startup', s.name, s.image));
investors.forEach((i) => addRef('investor', i.name, i.image));
opportunities.forEach((o) => addRef('opportunity', o.title, o.image));
experts.forEach((e) => addRef('expert', e.name, e.image));
insights.forEach((i) => {
  addRef('insight', i.title, i.image);
  addRef('insight-author', i.author, i.authorImage);
});
ecosystemHubs.forEach((h) => addRef('hub', h.city, h.image));
globalCompanies13.forEach((g) => {
  addRef('global-company', g.name, g.image);
  addRef('global-founder', g.name, g.founderImage);
});

let failures = 0;
const checkedFiles = new Map();

for (const ref of refs) {
  if (!ref.img.startsWith('/images/')) {
    console.error(`NON-LOCAL [${ref.group}] ${ref.label}: ${ref.img}`);
    failures++;
    continue;
  }
  const diskPath = path.join(process.cwd(), 'public', ref.img);
  try {
    const buf = await fs.readFile(diskPath);
    const fmt = isValidImageBuffer(buf);
    if (!fmt) {
      console.error(`INVALID FORMAT [${ref.group}] ${ref.label}: ${ref.img}`);
      failures++;
      continue;
    }
    const hash = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
    checkedFiles.set(ref.img, { fmt, kb: (buf.length / 1024).toFixed(1), hash });
  } catch (err) {
    console.error(`MISSING FILE [${ref.group}] ${ref.label}: ${ref.img} (${err.message})`);
    failures++;
  }
}

console.log(`Checked ${refs.length} image references across ${checkedFiles.size} unique local files.`);
if (failures > 0) {
  console.error(`FAILED with ${failures} image error(s).`);
  process.exit(1);
}
console.log('ALL LOCAL IMAGES VERIFIED SUCCESSFULLY.');
