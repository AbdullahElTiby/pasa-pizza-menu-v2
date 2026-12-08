# Properly extract the real menu images from the browser sqldb cache records.
import os, re, sys, io
from PIL import Image

dirs = [
    r'C:\Users\abdul\AppData\Local\Microsoft\Edge\User Data\Default\Cache\Cache_Data',
    r'C:\Users\abdul\AppData\Local\BraveSoftware\Brave-Browser\User Data\Default\Cache\Cache_Data',
    r'C:\Users\abdul\AppData\Local\Google\Chrome\User Data\Default\Cache\Cache_Data',
]
out_dir = r'T:\Code\pizza\real_images'
os.makedirs(out_dir, exist_ok=True)

URL_RE = re.compile(rb'https://adlkrhskhpvbpgptdcmd\.supabase\.co/storage/v1/object/public/[^\s\x00]+')
MAGICS = {
    'png': b'\x89PNG\r\n\x1a\n',
    'jpg': b'\xff\xd8\xff',
    'webp': b'RIFF',
}

saved = {}
issues = []
for d in dirs:
    for f in ['sqldb0', 'sqldb1', 'sqldb2']:
        p = os.path.join(d, f)
        if not os.path.exists(p):
            continue
        data = open(p, 'rb').read()
        for m in URL_RE.finditer(data):
            raw = m.group(0)
            # trim trailing control/format bytes
            clean = b''
            for b in raw:
                if b >= 0x20 and b < 0x7f:
                    clean += bytes([b])
            url = clean.decode('utf-8', 'replace')
            fname = url.rsplit('/', 1)[-1].split('?')[0]
            if not fname:
                continue
            # find HTTP response headers
            h = data.find(b'HTTP/1.1', m.end(), m.end() + 40000)
            if h == -1:
                issues.append((fname, 'no HTTP header'))
                continue
            cl_match = re.search(rb'content-length:\s*(\d+)', data[h:h + 20000], re.I)
            if not cl_match:
                issues.append((fname, 'no content-length'))
                continue
            cl = int(cl_match.group(1))
            # find image magic after the header block
            region_start = h + 20
            best = None
            for ext, magic in MAGICS.items():
                idx = data.find(magic, region_start, m.end() + 400000)
                if idx != -1 and (best is None or idx < best[1]):
                    best = (ext, idx)
            if best is None:
                issues.append((fname, 'no image magic after headers'))
                continue
            ext, start = best
            body = data[start:start + cl]
            if len(body) < cl:
                issues.append((fname, f'truncated body {len(body)}/{cl}'))
                continue
            # validate with PIL
            try:
                im = Image.open(io.BytesIO(body))
                im.load()
                w, h = im.size
            except Exception as e:
                # try to find true end for PNG (IEND)
                issues.append((fname, f'PIL invalid ({e})'))
                continue
            # dedupe: keep first occurrence per filename
            if fname in saved:
                continue
            target = os.path.join(out_dir, fname)
            with open(target, 'wb') as fh:
                fh.write(body)
            saved[fname] = (os.path.basename(d), len(body), w, h, ext)
            print(f'SAVED {fname:44} {len(body):9} bytes {w}x{h} {ext} from {os.path.basename(d)}/{f}')

print(f'\nTotal extracted: {len(saved)}')
for fn in sorted(saved):
    print('  ', fn)
if issues:
    print('\nIssues:', len(issues))
    for i in issues[:20]:
        print('  ', i)
