import { launch } from './browser.mjs';
import { serve } from './serve.mjs';
import { mkdirSync } from 'node:fs';

const server = await serve(8138);
const browser = await launch();
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });

mkdirSync('qa/audit_compare', { recursive: true });

async function take(name, q, code, wait = 2500) {
  console.log(`Taking ${name}...`);
  await page.goto(`http://127.0.0.1:8138/?intro=0&${q}`, { waitUntil: 'load' });
  await page.waitForFunction('window.player && window.talon && document.querySelector(".boot.gone")', { timeout: 60000 });
  await new Promise(r => setTimeout(r, 1200));
  if (code) await page.evaluate(code);
  await new Promise(r => setTimeout(r, wait));
  await page.screenshot({ path: `qa/audit_compare/${name}.png` });
  console.log(`Saved qa/audit_compare/${name}.png`);
}

// 1. Cold start / Standby (shot-01 comparison)
await take('curr-01-standby', '', `
  document.querySelector('.chat')?.classList.add('shut');
  player.setTime(-30);
`);

// 2. 90s sprint at T+0:00 (shot-02 comparison)
await take('curr-02-sprint', '', `
  player.setTime(1.5);
`);

// 3. Plan Gate night at T+0:06 (shot-03 comparison)
await take('curr-03-gate-night', '', `
  player.setTime(6.5);
`);

// 4. Plan Gate daylight at T+0:06 (shot-04 comparison)
await take('curr-04-gate-daylight', 'skin=daylight', `
  player.setTime(6.5);
`);

// 5. Bento stage open on 02 Fire/Wx (shot-05 comparison)
await take('curr-05-bento', 'skin=daylight', `
  player.setTime(18);
  const btn = document.querySelector('[data-cat="fire"]');
  if (btn) btn.click();
`);

// 6. Bento stage on 01 Recon or Voice
await take('curr-06-recon-bento', '', `
  player.setTime(10);
  const btn = document.querySelector('[data-cat="recon"]');
  if (btn) btn.click();
`);

await browser.close();
server.close();
console.log('ALL DONE');
