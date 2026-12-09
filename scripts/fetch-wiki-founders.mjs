const titles = [
  'Nithin Kamath',
  'Nikhil Kamath',
  'Harshil Mathur',
  'Deepinder Goyal',
  'Sriharsha Majety',
  'Sachin Bansal',
  'Binny Bansal',
  'Vidit Aatrey',
  'Aadit Palicha',
  'Sameer Nigam',
  'Vijay Shekhar Sharma',
  'Falguni Nayar',
  'Peyush Bansal',
  'Aman Gupta',
  'Tarun Mehta',
  'Alakh Pandey',
  'Girish Mathrubootham',
  'Kunal Shah',
  'Sridhar Vembu',
  'Ritesh Agarwal',
  'Kiran Mazumdar-Shaw',
  'Nandan Nilekani',
  'Ratan Tata',
  'T. V. Mohandas Pai',
  'Sanjeev Bikhchandani',
  'Rajan Anandan',
  'Flipkart',
  'Ather Energy',
  'Freshworks',
  'Nykaa',
  'Zoho Corporation',
  'Agnikul Cosmos',
  'Chennai',
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

for (const title of titles) {
  await sleep(300);
  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
    const res = await fetch(url, { headers: { 'User-Agent': 'STUDLYF-Research/1.0' } });
    if (!res.ok) {
      console.log(`MISS ${title}: HTTP ${res.status}`);
      continue;
    }
    const data = await res.json();
    const img = data.originalimage?.source || data.thumbnail?.source;
    if (img) {
      console.log(`OK ${title}: ${img} (${data.originalimage?.width}x${data.originalimage?.height})`);
    } else {
      console.log(`NOIMG ${title}`);
    }
  } catch (e) {
    console.log(`ERR ${title}: ${e.message}`);
  }
}
