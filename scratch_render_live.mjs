// Headless Chrome render of the LIVE site: report every <img> load state + screenshot.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9333;
const userDir = mkdtempSync(path.join(tmpdir(), 'pizza-render-'));

const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--ignore-certificate-errors', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${userDir}`, 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const wsSend = (ws, msg) => ws.send(JSON.stringify(msg));

async function waitForTarget() {
  for (let i = 0; i < 60; i++) {
    try { const res = await fetch(`http://127.0.0.1:${PORT}/json/version`); if (res.ok) return; } catch {}
    await sleep(200);
  }
  throw new Error('Chrome debug port not ready');
}

async function newTab(url) {
  const res = await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' });
  return res.json();
}

async function evaluate(ws, expr) {
  const id = Math.floor(Math.random() * 1e9);
  return new Promise((resolve, reject) => {
    const onMsg = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id === id) {
        ws.removeEventListener('message', onMsg);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result?.result?.value);
      }
    };
    ws.addEventListener('message', onMsg);
    wsSend(ws, { id, method: 'Runtime.evaluate', params: { expression: expr, returnByValue: true, awaitPromise: true } });
  });
}

async function capture(ws, filePath) {
  const id = Math.floor(Math.random() * 1e9);
  const shot = await new Promise((resolve, reject) => {
    const onMsg = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id === id) {
        ws.removeEventListener('message', onMsg);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result?.data);
      }
    };
    ws.addEventListener('message', onMsg);
    wsSend(ws, { id, method: 'Page.captureScreenshot', params: { format: 'png' } });
  });
  writeFileSync(filePath, Buffer.from(shot, 'base64'));
}

async function renderAndReport(url, waitMs) {
  const tab = await newTab('about:blank');
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  wsSend(ws, { id: 1, method: 'Page.enable' });
  wsSend(ws, { id: 2, method: 'Runtime.enable' });
  wsSend(ws, { id: 3, method: 'Page.navigate', params: { url } });
  await sleep(waitMs);
  // Also wait for network idle-ish: poll until images settle
  for (let i = 0; i < 20; i++) {
    const done = await evaluate(ws, `(() => {
      const imgs = [...document.querySelectorAll('img')];
      return imgs.length > 0 && imgs.every(i => i.complete);
    })()`);
    if (done) break;
    await sleep(1000);
  }
  const report = await evaluate(ws, `(() => {
    const imgs = [...document.querySelectorAll('img')];
    return {
      url: location.href,
      title: document.title,
      bodyText: (document.body.innerText || '').slice(0, 150),
      imgCount: imgs.length,
      imgs: imgs.map(i => ({
        src: (i.currentSrc || i.src || '').slice(0, 120),
        complete: i.complete,
        w: i.naturalWidth,
        h: i.naturalHeight,
        broken: i.complete && i.naturalWidth === 0,
      })),
    };
  })()`);
  ws.close();
  return report;
}

try {
  await waitForTarget();
  const r = await renderAndReport('https://pasapizzeria.com/#/turkey', 16000);
  console.log(JSON.stringify(r, null, 1));
  const broken = (r.imgs || []).filter(i => i.broken);
  console.log('\nBROKEN IMAGES:', broken.length);
  for (const b of broken) console.log('  -', b.src);
  // screenshot
  const tab = await newTab('about:blank');
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  wsSend(ws, { id: 1, method: 'Page.enable' });
  wsSend(ws, { id: 2, method: 'Emulation.setDeviceMetricsOverride', params: { width: 1280, height: 2400, deviceScaleFactor: 1, mobile: false } });
  wsSend(ws, { id: 3, method: 'Page.navigate', params: { url: 'https://pasapizzeria.com/#/turkey' } });
  await sleep(18000);
  await evaluate(ws, 'window.scrollTo(0,0)');
  await sleep(800);
  await capture(ws, 'T:\\Code\\pizza\\_verify\\live_turkey_now2.png');
  ws.close();
  console.log('\nscreenshot saved: _verify/live_turkey_now2.png');
} catch (e) {
  console.error('RENDER FAILED:', e.message);
} finally {
  chrome.kill();
  rmSync(userDir, { recursive: true, force: true });
}
