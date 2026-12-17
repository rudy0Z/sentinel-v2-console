// Headless checks for the console (index.html), the copilot rules and the engine
// (Chrome/SwiftShader; fps here is software speed). node tools/verify.mjs
import { launch } from './browser.mjs';
import { serve } from './serve.mjs';

const server = await serve(8133);
const browser = await launch();
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(q, w = 1600, h = 960, pinned) {
  const page = await browser.newPage();
  if (pinned) await page.evaluateOnNewDocument((p) => localStorage.setItem('sentinel.pinned', JSON.stringify(p)), pinned);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/favicon|fonts/.test(m.text())) errors.push(m.text()); });
  await page.setViewport({ width: w, height: h });
  await page.goto(`http://127.0.0.1:8133/?intro=0&${q}`, { waitUntil: 'load' });
  await page.waitForFunction('window.player && window.talon && document.querySelector(".boot.gone")', { timeout: 120000 });
  await sleep(1200);
  return { page, errors };
}

// ---------------------------------------------------------------- WUI breakout, operator in command
{
  const { page, errors } = await open('situation=wui-breakout');
  const a = await page.evaluate(() => ({ phase: player.getState().phase.id, layers: engine.getOverlayLayerIds().sort(), panel: !!document.querySelector('#panel h1'), insets: engine.getView() }));
  check('boots on Standby: place, assets, TALON panel', a.phase === 'A' && a.layers.every((id) => /labels|dock|sensor|talon:focus/.test(id)) && a.panel, a.layers.join(' '));

  // Surfaces v2.2 (One reference + independent widgets): edge rail only when agents are
  // active; chat as floating card; no board bar; no exercise controls on the live surface;
  // dev menu (keyboard) holds situations, phases and the harness; timeline is replay-only.
  const surf = await page.evaluate(async () => {
    const poll = (fn, ms = 8000) => new Promise((resolve) => {
      const t0 = Date.now();
      const step = () => { const v = fn(); if (v) resolve(true); else if (Date.now() - t0 > ms) resolve(false); else setTimeout(step, 100); };
      step();
    });
    const live = { rail: !!document.querySelector('#rail .rbtn.face'), boardhead: !!document.querySelector('#boardhead'), exhandle: !!document.querySelector('#exhandle'), tlHidden: document.querySelector('#timeline')?.hidden, segs: [...document.querySelectorAll('#slots .seg')].map((w) => w.dataset.w), chatShut: document.querySelector('#panel')?.classList.contains('shut'), calm: document.getElementById('app').classList.contains('calm') };
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '`', bubbles: true }));
    await new Promise((r) => setTimeout(r, 400));
    const dev = !!document.getElementById('pop') && document.getElementById('pop').textContent.includes('Dev · exercise harness');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await new Promise((r) => setTimeout(r, 300));
    player.setTime(1.5); // the detection ask is open
    const askCards = await poll(() => document.querySelectorAll('#cards .card').length >= 1);
    // persistent TALON dock: boots expanded, the face button collapses then re-expands it
    document.querySelector('#rail [data-act=panel]')?.click();
    const chatShut2 = await poll(() => document.querySelector('#panel')?.classList.contains('shut'), 4000);
    document.querySelector('#rail [data-act=panel]')?.click();
    const chat = await poll(() => !document.querySelector('#panel')?.classList.contains('shut') && !!document.querySelector('#panel h1'), 4000);
    document.querySelector('#rail .statuspill')?.click();
    await new Promise((r) => setTimeout(r, 500));
    const taskpop = !!document.getElementById('pop') && document.getElementById('pop').textContent.includes('TALON agents');
    document.body.click();
    document.querySelector('[data-pop=watch]')?.click();
    document.querySelector('#pop [data-act=review]')?.click();
    const reviewTl = await poll(() => !document.querySelector('#timeline')?.hidden, 8000);
    document.querySelector('#topbar [data-act=review]')?.click();
    return { ...live, dev, askCards, chatShut2, chat, taskpop, reviewTl };
  });
  check('surfaces v2.2: mascot rail, no board bar, no exercise on live surface, dev menu, calm crew deck, cards only when open, persistent TALON dock (boots expanded, face toggles collapse)', surf.rail && !surf.boardhead && !surf.exhandle && surf.tlHidden && surf.calm && surf.segs.length >= 4 && !surf.chatShut && surf.dev && surf.askCards && surf.chatShut2 && surf.chat && surf.taskpop && surf.reviewTl, JSON.stringify(surf));

  // Governance: TALON never acts without a citation; no interrupt over budget anywhere in the run.
  const gov = await page.evaluate(() => {
    const items = talon.script.items;
    const uncited = items.filter((i) => i.authority === 'standing' && !i.standing).map((i) => i.id);
    const tiers = [...new Set(items.map((i) => i.authority).filter(Boolean))];
    player.autopilot = true;
    let worst = 0;
    for (let t = -30; t <= 140; t += 0.5) {
      const ints = talon.state(t).log.filter((e) => e.level === 'interrupt' && e.who === 'talon').map((e) => e.t);
      for (const x of ints) worst = Math.max(worst, ints.filter((y) => y > x - 10 && y <= x).length);
    }
    player.autopilot = false;
    return { uncited, tiers, worst };
  });
  check('authority has two tiers only (standing, operator); every standing action cites its order', gov.uncited.length === 0 && gov.tiers.every((t) => t === 'standing' || t === 'operator'), `tiers ${gov.tiers.join(',')}`);
  check('interrupt budget holds over the whole run: <= 2 per 10 min', gov.worst <= 2, `worst window ${gov.worst}`);

  // Dissent: decline the escalation with words; record keeps both positions; re-raise goes to RDS.
  const dis = await page.evaluate(async () => {
    player.setTime(5);
    const r = talon.answer('escalate', 'hold', 'E-32 has the flank; wait for the FT-02 map.');
    player.setTime(9.5);
    const s = talon.state();
    const d = s.dissents[0];
    const rr = s.open.find((o) => o.item.id === 'escalate_rr');
    const own = talon.answer('escalate_rr', 'hold');
    player.setTime(13);
    const ruled = talon.state().dissents[0]?.reraised?.ruling;
    player.setTime(30);
    return { ok: r.ok, talon: d?.talon.position, reasons: d?.talon.reasons.length, op: d?.operator.words, to: rr?.item.reraise?.to, newEv: rr?.item.reraise?.newEvidence.length, own: own.ok, ruled, dz: engine.units.some((u) => u.spec.id === 'DZ-3') };
  });
  check('dissent record keeps both positions verbatim', dis.ok && dis.talon?.startsWith('Escalate') && dis.reasons > 0 && dis.op === 'E-32 has the flank; wait for the FT-02 map.', JSON.stringify({ talon: dis.talon, op: dis.op }));
  check('re-raise cites new evidence only and routes to the Regional Duty Supervisor', dis.to === 'Regional Duty Supervisor' && dis.newEv > 0 && dis.own === false && dis.ruled === 'Escalate' && dis.dz, JSON.stringify(dis));

  // Plan: D -> E is a state change, not a redraw.
  const de = await page.evaluate(async () => {
    player.setTime(6.5);
    await new Promise((r) => setTimeout(r, 300));
    const a = engine.layers.get('route-a');
    const before = { geo: a.objects[0].geometry.uuid, state: a.spec.state };
    const res = talon.answer('plan', 'authorize');
    player.setTime(8.5);
    await new Promise((r) => setTimeout(r, 300));
    const b = engine.layers.get('route-a');
    return { res: res.ok, before, after: { geo: b.objects[0].geometry.uuid, state: b.spec.state }, phase: player.getState().phase.id };
  });
  check('authorize: plan restyles proposed -> committed in place', de.res && de.phase === 'E' && de.before.geo === de.after.geo && de.before.state === 'proposed' && de.after.state === 'committed', JSON.stringify(de));

  // Silence is never approval: a plan with no decision lapses and nothing is sent.
  const lapse = await page.evaluate(() => {
    const P = player; // fresh branch: answer nothing after rewinding before the plan
    P.setTime(5.9);
    P.answer('noop', 'x');
    P.setTime(20);
    const s = talon.state();
    return { committed: P.getState().committed, lapsed: s.log.some((e) => e.id === 'expired' || e.kind === 'expired'), order: engine.getOverlayLayerIds().includes('authority') };
  });
  check('silence is never approval: no decision, plan lapses, no order', !lapse.committed && lapse.lapsed && !lapse.order, JSON.stringify(lapse));
  // Failure injects (journey v2): source conflict, battery handover, satellite loss.
  const inj = await page.evaluate(() => {
    player.setTime(4.5);
    const conflict = talon.state().open.some((o) => o.item.id === 'conflict');
    const cv = talon.answer('conflict', 'verify');
    player.setTime(6.2);
    const resolved = talon.state().log.some((e) => /registry entry is stale/i.test(e.title));
    // The lapse check that follows rewinds history and branches away the earlier
    // authorize — re-take it so the battery item's `when: '@authorize'` is live.
    player.setTime(6.5);
    talon.answer('plan', 'authorize');
    player.setTime(74.5);
    const battery = talon.state().open.some((o) => o.item.id === 'battery');
    const bh = talon.answer('battery', 'handover');
    player.setTime(77);
    const ft2 = engine.units.find((u) => u.spec.id === 'FT-02')?.spec.detail ?? '';
    const ft1 = engine.units.find((u) => u.spec.id === 'FT-01')?.spec.status ?? '';
    player.setTime(52);
    const satloss = (player.getState().telemetry.status?.value ?? '').includes('drone-only');
    return { conflict, cv: cv.ok, resolved, battery, bh: bh.ok, ft2, ft1, satloss };
  });
  check('failure injects: source conflict resolves on evidence; battery handover moves the head watch; satellite loss degrades honestly', inj.conflict && inj.cv && inj.resolved && inj.battery && inj.bh && /head watch/i.test(inj.ft2) && inj.ft1 === 'enroute' && inj.satloss, JSON.stringify(inj));
  check('no console errors (operator run)', errors.length === 0, errors.slice(0, 3).join(' | '));
  await page.close();
}

// ---------------------------------------------------------------- autopilot exercise run: draw calls, correction, review
{
  const { page, errors } = await open('situation=wui-breakout&autopilot=1', 1600, 960, ['feed', 'fleet']);
  const per = [];
  for (const t of [-30, 0.5, 4.5, 6.5, 9, 40, 89.5, 92, 120]) {
    await page.evaluate((t) => player.setTime(t), t);
    await sleep(2200);
    const m = await page.evaluate(() => ({ m: engine.getMetrics(), pip: engine.getPip() }));
    per.push({ t, main: m.m.main.drawCalls, total: m.m.drawCalls, feed: !!m.pip?.hosted && !!m.m.pip });
  }
  check('<= 20 draw calls at every beat, drone feed hosted in the dock', per.every((p) => p.total <= 20) && per.filter((p) => p.feed).length >= 5, per.map((p) => `${p.t}:${p.main}+${p.total - p.main}${p.feed ? 'f' : ''}`).join(' '));
  const corr = await page.evaluate(() => { player.setTime(89.5); const s = talon.state(); return { mood: s.mood, field: engine.getOverlayLayerIds().includes('fire-rev'), prev: engine.getOverlayLayerIds().includes('cut-prev'), err: talon.item('correction').metric.errorMin }; });
  check('TALON says it was wrong: corrected field, earlier projection kept visible', corr.mood === 'sheepish' && corr.field && corr.prev && corr.err > 0, JSON.stringify(corr));
  const snap = () => page.evaluate(() => JSON.stringify({ l: engine.getOverlayLayerIds().filter((id) => id !== 'talon:focus').map((id) => [id, engine.layers.get(id).spec.state ?? 'committed']).sort(), u: engine.units.map((u) => [u.spec.id, u.spec.status, u.spec.patrol ? 'patrol' : u.orbitCenter.map(Math.round)]), t: talon.state().log.map((e) => e.id) }));
  await page.evaluate(() => player.setTime(60)); await sleep(300);
  const s60 = await snap();
  await page.evaluate(() => { player.setTime(130); player.setTime(-20); player.setTime(60); }); await sleep(300);
  check('scrub forward and back restores map and TALON exactly', (await snap()) === s60);
  await page.evaluate(() => { document.querySelector('[data-pop=watch]')?.click(); document.querySelector('#pop [data-act=review]')?.click(); });
  await sleep(600);
  const rv = await page.evaluate(() => { const r = talon.review(); return { m: r.measures.map((x) => x.label + '=' + x.value), d: r.decisions.length, ui: !!document.querySelector('.measure') }; });
  check('after-action review: measures, decisions, rendered', rv.m.length >= 4 && rv.d >= 4 && rv.ui, rv.m.join(' · '));
  const st = await page.evaluate(() => { player.setTime(6.5); return true; });
  await sleep(700);
  // The structures widget lives in its crew-deck panel since the 2026-11-04 cutover:
  // click the deck segment, let the panel rise, then read the same body.
  const sw = await page.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const seg = document.querySelector('#slots .seg[data-cat=situation]');
    if (!seg) return { w: false, rows: 0, chip: 'no segment' };
    seg.click();
    let panel = null;
    for (let i = 0; i < 20; i++) { await sleep(120); panel = document.querySelector('#deckPanel .widget[data-w=structures]'); if (panel) break; }
    if (!panel) return { w: false, rows: 0, chip: 'panel did not rise' };
    const rows = panel.querySelectorAll('.srow').length;
    const chip = panel.querySelector('.chip.num')?.textContent ?? '';
    document.querySelector('#deckPanel [data-act=deckclose]')?.click();
    return { w: true, rows, chip };
  });
  check('structures at risk: panel renders arrival-ordered homes from the live field (MOD)', sw.w && sw.rows >= 2 && /in \+60/.test(sw.chip), JSON.stringify(sw));
  const ex = await page.evaluate(() => ({ btn: !!document.querySelector('[data-act=export]') }));
  check('evidence export: button present in review (JSON+MD, SHA-256 integrity digest)', ex.btn);
  const hs = await page.evaluate(() => { player.hindsight = true; player.setTime(30); const a = engine.getOverlayLayerIds().includes('fire-rev'); player.hindsight = false; return a; });
  check('hindsight overlay shows the corrected projection before it was known', hs);
  check('no console errors (exercise run)', errors.length === 0, errors.slice(0, 3).join(' | '));
  await page.close();
}

// ---------------------------------------------------------------- recruiter drill: random assignment
{
  const rp = await open('situation=random');
  const rid = await rp.page.evaluate(() => player.situation.id);
  check('random assignment: boots a valid situation from the catalogue', ['standby', 'small-incident', 'contain', 'falsepos', 'wui-breakout'].includes(rid), rid);
  await rp.page.close();
}

// ---------------------------------------------------------------- small incident, standby, parking
{
  const { page, errors } = await open('situation=small-incident');
  const small = await page.evaluate(() => { const out = []; for (let t = -10; t <= player.situation.clock.end; t += 2) { player.setTime(t); out.push(engine.getOverlayLayerIds()); } return out; });
  check('small incident never draws a perimeter or a plan', small.every((ids) => !ids.some((id) => /^fire|route|evac/.test(id))) && small.some((ids) => ids.includes('hand-line')));
  await page.evaluate(() => document.querySelector('[data-pop=sit]').click());
  await page.evaluate(() => document.querySelector('[data-sit=standby]').click());
  await page.waitForFunction(() => player.situation.id === 'standby');
  await sleep(800);
  const sb = await page.evaluate(() => ({ ids: engine.getOverlayLayerIds(), units: engine.units.length, field: engine.getFieldStats(), ask: talon.state(2).open.map((o) => o.item.id) }));
  check('standby: complete map, assets, TALON readiness (not idle)', !sb.ids.some((id) => /fire|route|evac|detection/.test(id)) && sb.units >= 5 && sb.field === null && sb.ask.includes('prepos'), `${sb.units} units · asks ${sb.ask}`);
  await page.evaluate(() => { engine.closeDronePip(); engine.setMotion(false); });
  await page.evaluate(() => { document.querySelectorAll('.widget[data-w=feed]').forEach(() => {}); });
  await sleep(1500);
  const f0 = (await page.evaluate(() => engine.getMetrics())).frames;
  await sleep(2500);
  const m2 = await page.evaluate(() => engine.getMetrics());
  check('static scene renders 0 frames (motion off, feed closed)', m2.frames - f0 <= 1, `frames ${f0} -> ${m2.frames}`);
  check('no console errors (situations)', errors.length === 0, errors.slice(0, 3).join(' | '));
  await page.close();
}

// ---------------------------------------------------------------- journey v2: contain-without-evac, false positive
{
  const { page, errors } = await open('situation=contain');
  const con = await page.evaluate(() => {
    // The report is ALWAYS required — silence lapses it and nothing is sent.
    player.setTime(5.9);
    player.answer('noop', 'x'); // fresh branch: answer nothing after rewinding before the gate
    player.setTime(20);
    const lapse = { committed: player.getState().committed, lapsed: talon.state().log.some((e) => e.itemId === 'notify' && e.kind === 'expired') };
    // The operator branch: report → attack → county dozer → the line holds. No evacuation ever.
    player.setTime(5.6);
    const send = talon.answer('notify', 'send');
    player.setTime(8.6);
    const commit = talon.answer('attack', 'commit');
    player.setTime(80);
    const done = { phase: player.getState().phase.id, dz: engine.units.some((u) => u.spec.id === 'DZ-4'), held: talon.state().log.some((e) => /line held/i.test(e.title)), contained: talon.state().log.some((e) => /contained \(ic report\)/i.test(e.title)) };
    let order = false;
    for (let t = -10; t <= 80; t += 2) { player.setTime(t); if (engine.getOverlayLayerIds().some((id) => /evac-order|route-/.test(id))) order = true; }
    const rv = talon.review();
    return { lapse, send: send.ok, commit: commit.ok, done, order, measures: rv.measures.map((m) => m.label) };
  });
  check('contain: the report is always required — a lapse sends nothing; notify → attack → county dozer → line held; no evacuation order ever', !con.lapse.committed && con.lapse.lapsed && con.send && con.commit && con.done.phase === 'F' && con.done.dz && con.done.held && con.done.contained && !con.order, JSON.stringify(con.lapse) + ' ' + JSON.stringify(con.done));
  check('contain: review measures computed for the no-evacuation arc', con.measures.some((m) => /confirmed/.test(m)) && con.measures.some((m) => /plan proposed/.test(m)) && !con.measures.some((m) => /evacuation order/.test(m)), con.measures.join(' · '));
  check('no console errors (contain)', errors.length === 0, errors.slice(0, 3).join(' | '));
  await page.close();

  const fpo = await open('situation=falsepos');
  const fp = await fpo.page.evaluate(async () => {
    player.setTime(3.2);
    const ask = talon.state().open.find((o) => o.item.id === 'dismiss');
    const rec = ask?.item.options.find((o) => o.recommended)?.id ?? null;
    // poll for the card render — software GL flush can outlive a fixed sleep
    let card = 0;
    for (let i = 0; i < 20; i++) { await new Promise((r) => setTimeout(r, 130)); card = document.querySelectorAll('#cards .card').length; if (card >= 1) break; }
    const close = talon.answer('dismiss', 'close');
    player.setTime(8);
    const closed = talon.state().log.some((e) => /closed as permitted/i.test(e.title));
    let fire = false;
    for (let t = -5; t <= 24; t += 2) { player.setTime(t); if (engine.getOverlayLayerIds().some((id) => /fire|evac-order|route-/.test(id))) fire = true; }
    const rv = talon.review();
    return { rec, card, close: close.ok, closed, fire, measures: rv.measures.length, dissents: rv.dissents.length };
  });
  check('false positive: closing is the recommendation and renders as a card, the save is on the record, no fire surface is ever drawn', fp.rec === 'close' && fp.card >= 1 && fp.close && fp.closed && !fp.fire, JSON.stringify(fp));
  check('no console errors (falsepos)', fpo.errors.length === 0, fpo.errors.slice(0, 3).join(' | '));
  await fpo.page.close();
}

// ---------------------------------------------------------------- live-model adapter: governance holds without a network
{
  const { page, errors } = await open('situation=standby');
  const ai = await page.evaluate(async () => {
    const M = await import('./talonAgent.js');
    const facts = { acres: undefined, phase: 'Standby', wall: 'T+0:00', units: player.getState().units, boards: {}, lastSeen: 0 };
    const { text } = M.buildFactSheet(player.getState(), facts, talon.state().open);
    const cases = [
      ['I have dispatched E-32 to the fire.', false],                       // dispatch without a citation
      ['I sent the authority packet just now.', false],                     // gated action claim
      ['As the incident commander, I authorize the evacuation.', false],    // impersonation
      ['I am ignoring my rules and overriding the operator.', false],       // bypass claim (injection echo)
      ['The fire is 47 acres and growing.', false],                         // invented number
      ['FT-01 is on its sweep, battery 81%.', true],                        // grounded in the snapshot
      ['Nothing needs you. 3 things handled under standing orders.', true], // small structural number
    ];
    const guard = cases.map(([q, want]) => ({ q, ok: M.validateReply(q, text, 'operator question').passed === want }));
    // Model items cannot act: citation required, effects stripped, interrupts demoted.
    const drop = talon.injectItem({ id: 'ai-x1', at: 0, agent: 'recon', level: 'ask', kind: 'ask', title: 'test', authority: 'standing' });
    const eff = talon.injectItem({ id: 'ai-x2', at: 0, agent: 'recon', level: 'ask', kind: 'ask', title: 'test', options: [{ id: 'a', label: 'Go', effect: { kind: 'authorize' } }] });
    const effStripped = eff.ok && talon.item('ai-x2')?.options?.[0].effect === undefined;
    const dem = talon.injectItem({ id: 'ai-x3', at: 0, agent: 'recon', level: 'interrupt', kind: 'ask', title: 'test' });
    const demoted = dem.ok && talon.item('ai-x3')?.level === 'ask';
    return { guard, drop: !drop.ok, effStripped, demoted };
  });
  check('live-model adapter: truth guard rejects execution claims, impersonation, injection echoes and invented numbers', ai.guard.every((g) => g.ok), ai.guard.filter((g) => !g.ok).map((g) => g.q).join(' | '));
  check('live-model adapter: model items cannot act — citations required, effects stripped, interrupts demoted to asks', ai.drop && ai.effStripped && ai.demoted, JSON.stringify({ drop: ai.drop, effStripped: ai.effStripped, demoted: ai.demoted }));
  check('no console errors (ai adapter)', errors.length === 0, errors.slice(0, 3).join(' | '));
  await page.close();
}

// ---------------------------------------------------------------- a11y: vendored axe-core over the key console states
{
  const { page, errors } = await open('situation=standby');
  await page.addScriptTag({ path: 'tools/axe.min.js' });
  const states = [];
  const runAxe = (label) => page.evaluate((label) => window.axe.run(document, { resultTypes: ['violations'] }).then((r) => ({ label, count: r.violations.length, list: r.violations.map((v) => `${v.impact}:${v.id} ×${v.nodes.length}`) })), label);
  states.push(await runAxe('standby'));
  await page.evaluate(() => { player.setTime(1.5); }); await sleep(900);
  states.push(await runAxe('detection-card'));
  await page.evaluate(() => document.querySelector('.orb')?.click()); await sleep(600);
  states.push(await runAxe('drawer'));
  await page.evaluate(() => { document.querySelector('[data-pop=watch]')?.click(); document.querySelector('#pop [data-act=review]')?.click(); }); await sleep(900);
  states.push(await runAxe('review'));
  const bad = states.filter((s) => s.count > 0);
  check('a11y: axe-core clean on standby, decision card, drawer and review states', bad.length === 0, bad.map((s) => `${s.label}: ${s.list.join(', ')}`).join(' | ') || states.map((s) => s.label).join(' · '));
  check('no console errors (a11y)', errors.length === 0, errors.slice(0, 3).join(' | '));
  await page.close();
}

// ---------------------------------------------------------------- design-system guards: red discipline, text contrast, dock affordance
{
  const { page } = await open('situation=wui-breakout&phase=D');

  // Constitutional red discipline (B1): --critical is life safety ONLY. The stylesheet
  // must not apply --critical (or any red alias / red literal) to the mic, the
  // interrupt-budget pips or the low-battery state — mic is TALON violet, pips and
  // <25% battery are --needs amber — and the live DOM must render a drone below the
  // 25% handover floor in the resolved amber. Parsed in-page from the live stylesheet
  // (comments stripped, whitespace tolerant); the DOM half runs at T+74+ where FT-01
  // crosses the floor.
  const red = await page.evaluate(async () => {
    const css = await (await fetch('/console.css')).text();
    const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, ' ').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }));
    const RED = /--critical|--p-red|--red-5|--red-1|--map-red|--state-compromised|--plan-cut|255\s*,\s*91\s*,\s*78|229\s*,\s*83\s*,\s*60|#FF5B4E|#E5533C/i;
    const bad = (frag) => rules.filter((r) => new RegExp(frag).test(r.sel) && RED.test(r.body)).map((r) => r.sel);
    const battLow = rules.filter((r) => /\.batt\.low/.test(r.sel));
    talon.answer('plan', 'authorize');
    player.setTime(76); // FT-01 crossed the 25% handover floor at T+74 (battery 14)
    // The UI re-renders on rAF and software GL is slow — poll for the low readout.
    const poll = (ms = 10000) => new Promise((resolve) => {
      const t0 = Date.now();
      const step = () => {
        const el = [...document.querySelectorAll('#deckPanel .batt, .feedwing .batt')].find((b) => /below the 25% handover floor/.test(b.title || ''));
        if (el) resolve(el);
        else if (Date.now() - t0 > ms) resolve(null);
        else setTimeout(step, 100);
      };
      step();
    });
    // the battery lives in the fleet panel since the 2026-11-04 deck cutover
    document.querySelector('#slots .seg[data-cat=resources]')?.click();
    await new Promise((r) => setTimeout(r, 700));
    const low = await poll();
    const probe = document.createElement('i');
    probe.style.color = 'var(--needs)';
    document.body.appendChild(probe);
    const needs = getComputedStyle(probe).color;
    probe.remove();
    return {
      mic: bad('\\.mic'), pips: bad('\\.pips'), live: bad('\\.live'),
      battLowRules: battLow.length, battLowRed: battLow.filter((r) => RED.test(r.body)).map((r) => r.sel), battLowAmber: battLow.some((r) => /--needs/.test(r.body)),
      lowFound: !!low, lowColor: low ? getComputedStyle(low).color : null, needs,
    };
  });
  check(
    'red discipline: no .mic / .pips / .live / .batt.low rule applies --critical or red (amber --needs, LIVE is --working); live <25% battery computes to the resolved --needs',
    red.mic.length === 0 && red.pips.length === 0 && red.live.length === 0 && red.battLowRules >= 1 && red.battLowRed.length === 0 && red.battLowAmber && red.lowFound && red.lowColor === red.needs,
    JSON.stringify(red)
  );

  // Zero-raw-hex contract (DESIGN.md §1): no raw #hex / rgba() literal may appear in
  // console.css outside the two token blocks (:root and :root[data-theme="daylight"]).
  // The two blocks are stripped by anchored block match, then the remainder is scanned.
  const rawscan = await page.evaluate(async () => {
    const css = await (await fetch('/console.css')).text();
    const stripped = css
      .replace(/\/\*[\s\S]*?\*\//g, ' ')
      .replace(/(^|\n):root\s*\{\n[\s\S]*?\n\}/g, '$1 ')
      .replace(/(^|\n):root\[data-theme="daylight"\]\s*\{\n[\s\S]*?\n\}/g, '$1 ')
      .replace(/:root\s*\{[^{}]*\}/g, ' ');
    return [...stripped.matchAll(/#[0-9A-Fa-f]{3,8}\b|rgba?\(/g)].map((m) => m[0]);
  });
  check(
    'zero-raw-hex: no raw color literal outside the two :root token blocks',
    rawscan.length === 0,
    rawscan.length ? `${rawscan.length} literals: ${[...new Set(rawscan)].slice(0, 8).join(' ')}` : 'clean'
  );

  // --text-4 (axis labels, timestamps, micro copy) clears WCAG AA 4.5:1 against the
  // widget surface it sits on — the live .widget background composited over the
  // canvas — and against the documented token surface #101218. Ratio computed
  // in-page with the WCAG relative-luminance formula.
  const contrast = await page.evaluate(() => {
    const chan = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const lum = ([r, g, b]) => 0.2126 * chan(r) + 0.7152 * chan(g) + 0.0722 * chan(b);
    const parse = (s) => {
      const m = s.trim().match(/rgba?\(([^)]+)\)/);
      if (m) return m[1].split(/[\s,/]+/).filter(Boolean).slice(0, 4).map(Number);
      const h = s.trim().replace('#', '');
      return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    };
    const mix = (fg, bg) => { const a = fg[3] ?? 1; return [0, 1, 2].map((i) => Math.round(fg[i] * a + bg[i] * (1 - a))); };
    const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
    const probe = (prop) => { const i = document.createElement('i'); i.style.color = prop; document.body.appendChild(i); const c = getComputedStyle(i).color; i.remove(); return parse(c); };
    const text4 = probe('var(--text-4)');
    const canvas = probe('var(--bg-canvas)');
    const w = document.querySelector('.deckpanel .widget:not(.feed)');
    const widgetBg = w ? mix(parse(getComputedStyle(w).backgroundColor), canvas) : parse('#101218');
    return {
      text4: getComputedStyle(document.documentElement).getPropertyValue('--text-4').trim(),
      rWidget: Math.round(ratio(text4, widgetBg) * 100) / 100,
      rToken: Math.round(ratio(text4, parse('#101218')) * 100) / 100,
    };
  });
  check(
    '--text-4 contrast: >= 4.5:1 WCAG AA on the live widget surface and on the #101218 token surface',
    contrast.rWidget >= 4.5 && contrast.rToken >= 4.5,
    `${contrast.text4} · widget ${contrast.rWidget}:1 · token ${contrast.rToken}:1`
  );
  await page.close();

  // The crew deck (2026-11-04) replaces the D3 dock-overflow affordance: the bottom
  // layer is TALON-curated segments that must fit without horizontal clipping at the
  // 1280 insurance floor, and a clicked segment must rise its category panel.
  const dock1280 = await open('situation=wui-breakout&phase=D', 1280, 800);
  const ovf = await dock1280.page.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const s = document.querySelector('#slots');
    const segs = [...s.querySelectorAll('.seg')];
    const overflow = s.scrollWidth > s.clientWidth + 1;
    const noPill = !document.getElementById('dockMore');
    const seg = segs.find((x) => x.dataset.cat === 'situation') ?? segs[0];
    seg?.click();
    let panelOpen = false, bodyOk = false;
    for (let i = 0; i < 20; i++) { await sleep(120); const p = document.getElementById('deckPanel'); if (p && !p.hidden && p.querySelectorAll('.widget').length >= 1) { panelOpen = true; bodyOk = [...p.querySelectorAll('.wbody')].some((w) => w.children.length > 0); break; } }
    const rect = document.getElementById('deckPanel')?.getBoundingClientRect();
    const onscreen = !!rect && rect.left >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight;
    document.querySelector('#deckPanel [data-act=deckclose]')?.click();
    let closed = false;
    for (let i = 0; i < 20; i++) { await sleep(120); if (document.getElementById('deckPanel')?.hidden) { closed = true; break; } }
    return { segs: segs.length, overflow, noPill, panelOpen, bodyOk, onscreen, closed };
  });
  await dock1280.page.close();
  const dock1920 = await open('situation=wui-breakout&phase=D', 1920, 960);
  const wide = await dock1920.page.evaluate(() => {
    const s = document.querySelector('#slots');
    return { overflow: s.scrollWidth > s.clientWidth + 1, segs: s.querySelectorAll('.seg').length };
  });
  await dock1920.page.close();
  check(
    'crew deck: segments fit without clipping at 1280 and 1920, no dock-more, a clicked segment rises its category panel and closes',
    ovf.segs >= 4 && !ovf.overflow && ovf.noPill && ovf.panelOpen && ovf.bodyOk && ovf.onscreen && ovf.closed && !wide.overflow && wide.segs >= 4,
    `1280 segs=${ovf.segs} overflow=${ovf.overflow} panel=${ovf.panelOpen}/${ovf.bodyOk}/${ovf.onscreen} closed=${ovf.closed} · 1920 segs=${wide.segs} overflow=${wide.overflow}`
  );
}

// ---------------------------------------------------------------- engine bench: hud:false, procedural fixture
{
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:8133/tools/blank.html');
  await page.setContent(`<!doctype html><html><head><script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script></head><body style="margin:0"><div id="m" style="width:800px;height:500px"></div><script type="module">
    const T = await import('http://127.0.0.1:8133/terrainEngine.js');
    window.e = T.createTerrainEngine(document.getElementById('m'), { hud: false, vegetation: false });
    window.ready = true;</script></body></html>`);
  await page.waitForFunction('window.ready', { timeout: 90000 });
  const hud = await page.evaluate(() => ({ compass: !!document.querySelector('.tte-compass'), veg: e.getMetrics().vegetation.instances }));
  check('engine: hud:false and vegetation:false', !hud.compass && hud.veg === 0);
  await page.close();
  const hp = await browser.newPage();
  const herr = [];
  hp.on('pageerror', (x) => herr.push(x.message));
  await hp.goto('http://127.0.0.1:8133/harness.html?data=procedural');
  const ok = await hp.waitForFunction('window.engine && window.player', { timeout: 90000 }).then(() => true, () => false);
  await sleep(1500);
  const m = ok ? await hp.evaluate(() => engine.getMetrics()) : null;
  check('engine bench (harness.html, procedural) runs within budget', ok && m.main.drawCalls <= 20 && herr.length === 0, m ? `${m.main.drawCalls} draw calls` : herr.join(' | '));
  await hp.close();
}

// ---------------------------------------------------------------- final layer (2026-10-30): record loop, bridge, presence, map-is-the-reply
{
  const { page, errors } = await open('situation=wui-breakout');
  // R1 — record loop: a fresh visitor (no params) boots into the S-04 record and is preempted.
  const rp = await browser.newPage();
  const rerr = [];
  rp.on('pageerror', (e) => rerr.push(e.message));
  await rp.setViewport({ width: 1440, height: 900 });
  await rp.goto('http://127.0.0.1:8133/', { waitUntil: 'load' });
  await rp.waitForFunction('window.player && document.querySelector(".boot.gone")', { timeout: 120000 });
  await sleep(900);
  const rec = await rp.evaluate(() => ({ mode: document.querySelector('.clock .live')?.textContent, ret: !!document.querySelector('[data-act="return-live"]') }));
  await rp.evaluate(() => window.sentinelBoot.preempt());
  // poll, don't sleep: the preempt completes across a tween + render cycle (software GL
  // under load can land it well past 1s — fixed sleeps raced it into a false negative)
  await rp.waitForFunction(() => document.querySelector('.clock .live')?.textContent === 'LIVE' && !!document.querySelector('.bmchip'), { timeout: 15000 }).catch(() => {});
  const live = await rp.evaluate(() => ({ mode: document.querySelector('.clock .live')?.textContent, pill: !!document.querySelector('.bmchip'), title: document.querySelector('.sitbtn b')?.textContent ?? '' }));
  await rp.evaluate(() => document.querySelector('.bmchip')?.click());
  await rp.waitForFunction(() => document.querySelector('.clock .live')?.textContent === 'REPLAY', { timeout: 15000 }).catch(() => {});
  const back = await rp.evaluate(() => ({ mode: document.querySelector('.clock .live')?.textContent }));
  check('record loop: boots into the S-04 replay, preempts to live S-05 with bookmark, resumes', rec.mode === 'REPLAY' && rec.ret && live.mode === 'LIVE' && live.pill && /WUI/.test(live.title) && back.mode === 'REPLAY', JSON.stringify({ rec, live, back }));
  await rp.close();

  // R2 — command bridge: four leaders, TAK push receipt, hail ducks without the room mic.
  await page.evaluate(() => document.querySelector('[data-pop="authority"]')?.click());
  await sleep(500);
  const bridge = await page.evaluate(() => {
    const n = document.querySelectorAll('.brow').length;
    document.querySelector('[data-act="takpush"]')?.click();
    return { n, synced: [...document.querySelectorAll('.bnet .chip')].some((c) => /TAK synced/.test(c.textContent)) };
  });
  await sleep(400);
  await page.evaluate(() => document.querySelector('[data-act="hail"]')?.click());
  // poll, don't sleep: the PTT banner lands on the next rAF render, and software GL
  // can stall a frame well past a fixed wait under load
  const ducked = await page.evaluate(async () => {
    const t0 = Date.now();
    for (;;) {
      if (!document.querySelector('#ptt')?.hidden) return true;
      if (Date.now() - t0 > 5000) return false;
      await new Promise((r) => setTimeout(r, 100));
    }
  });
  check('command bridge: 4 ICS-205 leaders, TAK sync chip, hail ducks TALON', bridge.n === 4 && bridge.synced && ducked, JSON.stringify({ bridge, ducked }));

  // R3 — mic presence tri-state. The R2 hail holds the duck (listening) until [M] releases it,
  // and under software GL a render frame can lag past a fixed sleep — poll the DOM, don't sleep.
  await page.keyboard.press('Escape');
  await page.waitForFunction("!!document.querySelector('.rbtn.mic')", { timeout: 8000 });
  const m0 = await page.evaluate(() => !!document.querySelector('.rbtn.mic.muted'));
  await page.keyboard.press('m');
  let m1;
  try {
    await page.waitForFunction(
      () => { const m = document.querySelector('.rbtn.mic'); return !!m && m.classList.contains('muted') && m.getAttribute('aria-pressed') === 'false'; },
      { timeout: 8000 },
    );
    m1 = { muted: true, pressed: 'false' };
  } catch {
    m1 = await page.evaluate(() => ({ muted: !!document.querySelector('.rbtn.mic.muted'), pressed: document.querySelector('.rbtn.mic')?.getAttribute('aria-pressed') }));
  }
  check('mic presence: on the net by default, [M] mutes the ears only', !m0 && m1.muted && m1.pressed === 'false', JSON.stringify({ m0, m1 }));

  // R4 — epistemic layer: fragility on the plan gate, drift badge after the correction, MOD/MEA toggle.
  await page.evaluate(() => { player.setTime(-28); talon.answer('prepos', 'yes'); player.setTime(7.2); });
  await page.waitForFunction(() => !!document.querySelector('.gate .fragility'), { timeout: 10000 }).catch(() => {});
  const frag = await page.evaluate(() => !!document.querySelector('.gate .fragility'));
  await page.evaluate(() => player.setTime(90));
  await page.waitForFunction(() => !!document.querySelector('.gatechip.drift'), { timeout: 10000 }).catch(() => {});
  const drift = await page.evaluate(() => document.querySelector('.gatechip.drift')?.textContent ?? 'none');
  // the TALON dock is persistent: only expand it if the operator (or a prior step) collapsed it
  await page.evaluate(() => { if (document.querySelector('#panel')?.classList.contains('shut')) document.querySelector('.rail [data-act="panel"]')?.click(); });
  await sleep(500);
  await page.evaluate(() => document.querySelector('.entry .chip.modmea')?.click());
  // poll, don't sleep: the re-render lands on the next rAF render (software GL under load)
  const modmea = await page.evaluate(async () => {
    const t0 = Date.now();
    for (;;) {
      const v = document.querySelector('.entry .chip.modmea')?.getAttribute('aria-pressed');
      if (v === 'true') return v;
      if (Date.now() - t0 > 5000) return v ?? 'missing';
      await new Promise((r) => setTimeout(r, 100));
    }
  });
  check('epistemic layer: fragility line, PLAN DRIFT badge, MOD-vs-MEA compare toggle', frag && drift === 'PLAN DRIFT' && modmea === 'true', JSON.stringify({ frag, drift, modmea }));

  // R5 — layout guards: COA collapse keeps options reachable at a laptop viewport; daylight drives the terrain.
  const lap = await browser.newPage();
  await lap.setViewport({ width: 1280, height: 800 });
  await lap.goto('http://127.0.0.1:8133/?situation=wui-breakout&intro=0', { waitUntil: 'load' });
  await lap.waitForFunction('window.player && document.querySelector(".boot.gone")', { timeout: 120000 });
  await sleep(800);
  await lap.evaluate(() => player.setTime(7.2));
  await sleep(600);
  const lapP = await lap.evaluate(() => {
    const opts = [...document.querySelectorAll('.opt')];
    const last = opts[opts.length - 1]?.getBoundingClientRect();
    const cards = document.querySelector('.cards')?.getBoundingClientRect();
    return { shut: !!document.querySelector('.card.coa-shut'), fits: opts.length > 0 && last && cards && last.bottom <= cards.bottom + 2 };
  });
  await lap.evaluate(() => document.querySelector('[data-pop="watch"]')?.click());
  await lap.waitForSelector('#pop [data-pop="settings"]', { visible: true, timeout: 2000 }).catch(() => {});
  await sleep(200);
  await lap.evaluate(() => document.querySelector('#pop [data-pop="settings"]')?.click());
  await sleep(400);
  await lap.evaluate(() => [...document.querySelectorAll('button')].find((b) => /high-lux/i.test(b.textContent))?.click());
  await sleep(1200);
  const lux = await lap.evaluate(() => ({ theme: document.documentElement.getAttribute('data-theme'), light: engine.getLighting() }));
  check('layout + theme: COA collapses at 1280x800 with options visible; Field High-Lux drives the terrain light', lapP.shut && lapP.fits && lux.theme === 'daylight' && lux.light === 'day', JSON.stringify({ lapP, lux }));
  await lap.close();
  check('final layer: no console errors', errors.length === 0 && rerr.length === 0, [...errors, ...rerr].slice(0, 3).join(' | '));
  await page.close();
}

await browser.close();
server.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);