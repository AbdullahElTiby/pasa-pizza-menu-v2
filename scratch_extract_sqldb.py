# Extract real menu images from Chromium CacheStorage sqldb (resources + blobs).
import os, sqlite3, io
from PIL import Image

dirs = [
    r'C:\Users\abdul\AppData\Local\Microsoft\Edge\User Data\Default\Cache\Cache_Data',
    r'C:\Users\abdul\AppData\Local\BraveSoftware\Brave-Browser\User Data\Default\Cache\Cache_Data',
    r'C:\Users\abdul\AppData\Local\Google\Chrome\User Data\Default\Cache\Cache_Data',
]
out_dir = r'T:\Code\pizza\real_images'
os.makedirs(out_dir, exist_ok=True)

def clean_fname(url):
    fname = url.rsplit('/', 1)[-1]
    return ''.join(ch for ch in fname if ch.isalnum() or ch in '._-')

saved = {}
for d in dirs:
    if not os.path.isdir(d):
        continue
    for f in sorted(os.listdir(d)):
        if not f.startswith('sqldb'):
            continue
        p = os.path.join(d, f)
        try:
            con = sqlite3.connect(f'file:{p}?mode=ro', uri=True)
        except Exception:
            continue
        cur = con.cursor()
        try:
            tables = {r[0] for r in cur.execute("SELECT name FROM sqlite_master WHERE type='table'")}
            if 'resources' not in tables or 'blobs' not in tables:
                con.close()
                continue
            rows = cur.execute(
                "SELECT res_id, cache_key, body_end FROM resources WHERE cache_key LIKE '%adlkrhskhpvbpgptdcmd%'"
            ).fetchall()
        except Exception as e:
            con.close()
            continue
        for res_id, cache_key, body_end in rows:
            url = cache_key.split(' ', 2)[-1]
            fname = clean_fname(url)
            if not fname:
                continue
            chunks = cur.execute(
                'SELECT blob FROM blobs WHERE res_id=? ORDER BY start', (res_id,)
            ).fetchall()
            body = b''.join(c[0] for c in chunks)
            if body_end and body_end <= len(body):
                body = body[:body_end]
            if len(body) < 2000:
                continue
            try:
                im = Image.open(io.BytesIO(body))
                im.load()
                w, h = im.size
            except Exception:
                continue
            if fname in saved:
                continue
            target = os.path.join(out_dir, fname)
            with open(target, 'wb') as fh:
                fh.write(body)
            saved[fname] = (len(body), w, h, os.path.basename(d))
            print('SAVED', fname, len(body), 'bytes', w, 'x', h, 'from', os.path.basename(d), '/', f)
        con.close()

print()
print('=== TOTAL REAL IMAGES EXTRACTED:', len(saved), '===')
for fn in sorted(saved):
    print('  ', fn, saved[fn][:3])
