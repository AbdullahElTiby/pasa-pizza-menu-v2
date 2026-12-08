// Headless Chrome render check: load pasapizzeria.com and report image loading state.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9333;
const userDir = mkdtempSync(path.join(tmpdir(), 'pizza-render-'));

const chrome = spawn(CHROME, [
  '--headless=new',
  '--disable-gpu',
  '--no-first-run',
  '--no-default-browser-check',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${userDir}`,
  'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const wsSend = (ws, msg) => ws.send(JSON.stringify(msg));

async function waitForTarget() {
  for (let i = 0; i < 50; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (res.ok) return;
    } catch {}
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

async function capture(ws, path) {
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
  const { writeFileSync } = await import('node:fs');
  writeFileSync(path, Buffer.from(shot, 'base64'));
}

async function render(url, waitMs) {
  const tab = await newTab('about:blank');
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  wsSend(ws, { id: 1, method: 'Page.enable' });
  wsSend(ws, { id: 2, method: 'Runtime.enable' });
  wsSend(ws, { id: 3, method: 'Page.navigate', params: { url } });
  await sleep(waitMs);
  const report = await evaluate(ws, `(() => {
    const imgs = [...document.querySelectorAll('img')];
    return {
      url: location.href,
      title: document.title,
      branchSelectorVisible: !!document.querySelector('[class*="branch"]'),
      bodyText: (document.body.innerText || '').slice(0, 200),
      imgs: imgs.map(i => ({
        src: i.src,
        complete: i.complete,
        w: i.naturalWidth,
        h: i.naturalHeight,
      })),
    };
  })()`);
  ws.close();
  return report;
}

async function screenshot(url, waitMs, path) {
  const tab = await newTab('about:blank');
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  wsSend(ws, { id: 1, method: 'Page.enable' });
  wsSend(ws, { id: 2, method: 'Emulation.setDeviceMetricsOverride', params: { width: 1280, height: 2400, deviceScaleFactor: 1, mobile: false } });
  wsSend(ws, { id: 3, method: 'Page.navigate', params: { url } });
  await sleep(waitMs);
  await evaluate(ws, `window.scrollTo(0, 0)`);
  await sleep(800);
  await capture(ws, path);
  ws.close();
}

try {
  await waitForTarget();
  const r1 = await render('https://pasapizzeria.com/', 14000);
  console.log('=== MAIN PAGE ===');
  console.log(JSON.stringify(r1, null, 1));
  await screenshot('https://pasapizzeria.com/#/turkey', 16000, 'T:\\Code\\pizza\\_verify\\live_turkey_now.png');
  console.log('screenshot saved');
  const r2 = await render('https://pasapizzeria.com/#/turkey', 16000);
  console.log('=== TURKEY PAGE ===');
  console.log(JSON.stringify(r2, null, 1));
} catch (e) {
  console.error('RENDER FAILED:', e.message);
} finally {
  chrome.kill();
  rmSync(userDir, { recursive: true, force: true });
}
