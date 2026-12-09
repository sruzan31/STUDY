import fs from 'node:fs/promises';
import path from 'node:path';

const downloads = [
  { dest: 'public/images/founders/nithin-kamath.jpg', url: 'https://upload.wikimedia.org/wikipedia/commons/b/b9/Nithin_Kamath_%28Zerodha_Broking_Limited%29.jpg' },
  { dest: 'public/images/founders/kunal-shah.jpg', url: 'https://upload.wikimedia.org/wikipedia/commons/e/e2/Kunal_Shah_%28Shakthi%29.jpg' },
  { dest: 'public/images/experts/kiran-mazumdar-shaw.jpg', url: 'https://upload.wikimedia.org/wikipedia/commons/4/4a/Kiran_Mazumdar-Shaw_HD2014_crop.jpg' },
  { dest: 'public/images/experts/ratan-tata.jpg', url: 'https://upload.wikimedia.org/wikipedia/commons/1/18/Shri_Ratan_Naval_Tata.jpg' },
  { dest: 'public/images/ecosystem/delhi-ncr.jpg', url: 'https://upload.wikimedia.org/wikipedia/commons/5/55/Delhi_Connaught_Place.jpg' },
  { dest: 'public/images/ecosystem/chennai.jpg', url: 'https://upload.wikimedia.org/wikipedia/commons/1/1d/Pillared-Corridor-Valluvar-Kottam-Chennai-India.jpg' },
  { dest: 'public/images/ecosystem/pune.jpg', url: 'https://upload.wikimedia.org/wikipedia/commons/c/c6/Skyline_of_Pune_Camp_Area.jpg' },
  { dest: 'public/images/startup-products/zomato-delivery.jpg', url: 'https://upload.wikimedia.org/wikipedia/commons/d/d4/Zomato_delivery_partner_on_a_Yulu_bike.jpg' },
  { dest: 'public/images/startup-products/swiggy-delivery.jpg', url: 'https://upload.wikimedia.org/wikipedia/commons/1/18/Swiggy_delivery_partner.jpg' },
  { dest: 'public/images/offices/zoho-chennai-hq.jpg', url: 'https://upload.wikimedia.org/wikipedia/commons/c/c9/Zoho_headquarters_in_chennai.jpg' },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

for (const item of downloads) {
  await sleep(1600);
  try {
    const res = await fetch(item.url, {
      headers: {
        'User-Agent': 'STUDLYF-Asset-Downloader/1.0 (https://studlyf.in; contact@studlyf.in)',
        Accept: 'image/*,*/*',
      },
    });
    if (!res.ok) {
      console.log(`FAIL ${item.dest}: HTTP ${res.status}`);
      continue;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 2000) {
      console.log(`FAIL ${item.dest}: too small (${buf.length} bytes)`);
      continue;
    }
    await fs.mkdir(path.dirname(item.dest), { recursive: true });
    await fs.writeFile(item.dest, buf);
    console.log(`OK   ${item.dest} (${(buf.length / 1024).toFixed(1)} KB)`);
  } catch (e) {
    console.log(`ERR  ${item.dest}: ${e.message}`);
  }
}
