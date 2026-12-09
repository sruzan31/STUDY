const queries = [
  'Falguni Nayar',
  'Girish Mathrubootham',
  'Kunal Shah',
  'Sridhar Vembu',
  'Kiran Mazumdar-Shaw',
  'Nandan Nilekani',
  'Rajan Anandan',
  'Sanjeev Bikhchandani',
  'Mohandas Pai',
  'Ratan Tata',
  'Bengaluru skyline',
  'Hyderabad HITEC City',
  'Mumbai skyline',
  'New Delhi Connaught Place',
  'Chennai IT corridor',
  'Pune skyline',
  'Ather 450X',
  'Zomato delivery',
  'Swiggy delivery',
  'Zoho office',
  'Startup India event',
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function searchCommons(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=3&prop=imageinfo&iiprop=url|size|mime|extmetadata&format=json`;
  const res = await fetch(url, { headers: { 'User-Agent': 'STUDLYF-Research/1.0 (https://studlyf.in)' } });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { throw new Error(text.slice(0, 80)); }
  const pages = Object.values(data?.query?.pages || {});
  return pages.map((p) => {
    const info = p.imageinfo?.[0] || {};
    const meta = info.extmetadata || {};
    return {
      title: p.title,
      url: info.url,
      descriptionurl: info.descriptionurl,
      width: info.width,
      height: info.height,
      mime: info.mime,
      license: meta.LicenseShortName?.value || 'Unknown',
      artist: (meta.Artist?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 80),
    };
  });
}

for (const q of queries) {
  await sleep(650);
  try {
    const results = await searchCommons(q);
    console.log(`\n=== ${q} ===`);
    for (const r of results) {
      if (r.mime && r.mime.startsWith('image/') && !r.mime.includes('svg')) {
        console.log(`  [${r.width}x${r.height}] (${r.license}) ${r.title}`);
        console.log(`    URL: ${r.url}`);
        console.log(`    SRC: ${r.descriptionurl}`);
        console.log(`    ART: ${r.artist}`);
      }
    }
  } catch (e) {
    console.log(`ERROR ${q}: ${e.message}`);
  }
}
