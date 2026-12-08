import fs from 'fs';
import https from 'https';

const itemsToDownload = {
  'dish_beef_shawarma.jpg': 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=600&q=80',
  'dish_french_fries.jpg': 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80',
};

function download(url, dest) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return download(res.headers.location, dest).then(resolve).catch(reject);
      }
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
    }).on('error', reject);
  });
}

async function fix() {
  for (const [name, url] of Object.entries(itemsToDownload)) {
    const dest = `t:\\Code\\pizza\\public\\${name}`;
    console.log(`Downloading ${name}...`);
    await download(url, dest);
    console.log(`Saved ${name}!`);
  }
}

fix().catch(console.error);
