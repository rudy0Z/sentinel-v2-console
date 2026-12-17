/**
 * tools/phase5-study-scenario.mjs
 * -------------------------------
 * Deterministically derives `data/scenarios/study-90s.json` from the baseline
 * Encinal Canyon terrain/geometry in `data/scenarios/wui-breakout.json` while
 * keeping all 5 baseline scenarios (`standby`, `small-incident`, `contain`,
 * `falsepos`, `wui-breakout`) and their 45 authored options completely untouched.
 *
 * Key Phase 5 Study rules enforced in the fixture:
 * - Zero forced `hold` pauses on continuous study clock.
 * - Zero phantom perimeter polygon drawn from detection point at t = 0..2 min.
 * - FT-01 starts on sweep, retasks under SO-2 at t = 0.05 (status distinct from
 *   on-scene arrival at t = 1.06 min = ~64 s and usable IR heat at t = 1.30 min = 78 s).
 * - FT-02 stays docked at D-2 in the opening study (no automatic t = 4 launch or
 *   later phantom FT-02 observation/handoff/forecast when FT-02 is unavailable).
 * - No legacy @authorize -> local-to-public issuance chain inside the study.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcPath = join(root, 'data', 'scenarios', 'wui-breakout.json');
const outPath = join(root, 'data', 'scenarios', 'study-90s.json');

const wui = JSON.parse(readFileSync(srcPath, 'utf8'));

// Deep clone helper
const clone = (v) => JSON.parse(JSON.stringify(v));

const study = clone(wui);
study.id = 'study-90s';
study.meta.title = 'Encinal Canyon · Trancas Ridge';
study.meta.subtitle = 'Phase 5 Study · Coordination & Attention (Simulated Exercise)';
study.meta.refs = [
  'Study opening: interrupted AU-2214 review (S-04 permit boundary) -> Trancas Ridge 911/S-7 live incident (C-214)',
  'Fictional exercise authority: Autonomous Response Coordinator · Canyon Watch (submission & follow-up only)',
  'Independent later checkpoint: T+89 FT-02 IR revision (2 h 09 min -> 1 h 55 min) under effective plan A / A+pending B / B / None',
];

// Clean study clock (0..130 min relative to detection, starting at -5 standby context)
study.clock = { start: -5, end: 130 };

// Study phases (for Dev/Timeline orientation without any gated infinite phases)
study.phases = [
  { id: 'A', name: 'Watch & AU-2214 Review', t: -5, job: 'Earlier S-04 AU-2214 permit review with Canyon Watch assigned.', camera: clone(wui.phases[0].camera), dock: ['fleet', 'weather', 'events'] },
  { id: 'B', name: '0–90 s Opening Detection', t: 0, job: '911 + S-7 thermal alert, SO-2 FT-01 diversion, coverage & C-214 dispatch check.', camera: clone(wui.phases[1].camera), feed: { drone: 'FT-01', sensor: 'ir' }, dock: ['feed', 'fleet', 'events'] },
  { id: 'C', name: '01:30 Checkpoint', t: 1.5, job: '90-second coordination checkpoint (outstanding requests, receipts, return to AU-2214).', camera: clone(wui.phases[1].camera), dock: ['feed', 'evac', 'events'] },
  { id: 'D', name: 'T+06:30 Collision & P-1', t: 6.5, job: 'Concurrent permit discrepancy (5:30), escalation (8:06) & P-1 draft submission (9:30).', camera: clone(wui.phases[3].camera), dock: ['evac', 'fleet', 'events'] },
  { id: 'E', name: 'T+89 Forecast Revision', t: 89, job: 'FT-02 IR shifts projected cut 2:09 -> 1:55 (-14 min); evaluate active vs pending plan.', camera: clone(wui.phases[6]?.camera ?? wui.phases[3].camera), dock: ['evac', 'weather', 'events'] },
  { id: 'F', name: 'T+115 Elapsed Threshold', t: 115, job: 'Modeled road impact threshold elapsed (ground closure still unconfirmed).', camera: clone(wui.phases[6]?.camera ?? wui.phases[3].camera), dock: ['evac', 'events'] },
];

// Adjust fire/evac layers so t=0..2 never draws an invented perimeter or evacuation order before evidence/command approval
study.layers = study.layers.map((L) => {
  const copy = clone(L);
  if (copy.id === 'fire' || copy.id === 'ignition' || copy.id === 'hotspots' || copy.id === 'head-axis') {
    copy.from = typeof copy.from === 'number' ? Math.max(2.0, copy.from) : 2.0;
  }
  if (copy.id === 'fire-rev' || copy.id === 'spot' || copy.id === 'cut-marker' || copy.id === 'route-a-cut' || copy.id === 'cut-prev') {
    // Only visible when the study forecast checkpoint activates FT-02 spot-fire evidence
    copy.from = '@answer:study_ft02_spot_evidence';
  }
  if (copy.id === 'evac-safe' || copy.id === 'evac-warning' || copy.id === 'evac-order' || copy.id === 'zone-labels' || copy.id === 'route-a' || copy.id === 'route-b' || copy.id === 'route-labels' || copy.id === 'choke-1' || copy.id === 'choke-1-marker') {
    copy.from = 6.0;
    if (copy.patches) {
      copy.patches = copy.patches.filter((p) => p.at !== '@authorize' && p.at !== '@approve');
    }
  }
  if (copy.id === 'dozer-line') {
    copy.from = '@answer:study_dz3_assigned';
  }
  return copy;
});

const origFt02 = wui.units.find((x) => x.spec?.id === 'FT-02');
const origFt02P0 = origFt02?.patches?.[0]?.spec ?? {};
const origFt02P1 = origFt02?.patches?.[1]?.spec ?? {};

// Strip legacy scripted decisions & automatic FT-02 minute-4 phantom launch from units
study.units = study.units.map((u) => {
  const copy = clone(u);
  const id = copy.spec?.id;
  if (id === 'FT-01') {
    copy.patches = [
      { at: 0.05, spec: { status: 'enroute', detail: 'SO-2 retasked · Canyon sweep paused' } },
      { at: 1.06, spec: { status: 'active', detail: 'On scene · awaiting usable image' } },
      { at: 1.30, spec: { status: 'active', detail: 'Heat IR frame captured · extent unknown' } },
      { at: 4.0, spec: { status: 'active', detail: 'Head watch · Trancas ridge' } },
      { at: 74, until: 88, spec: { status: 'alert', detail: 'Battery 14% · coverage review due' } },
    ];
  } else if (id === 'FT-02') {
    // Docked at D-2 unless explicitly airborne via approved second-view task or forecast checkpoint
    copy.spec.altitudeFt = 0;
    copy.spec.status = 'standby';
    copy.spec.detail = 'Docked · D-2 · Standby';
    copy.patches = [
      { at: '@answer:study_ft02_airborne', spec: { ...origFt02P0, status: 'enroute', altitudeFt: 950, detail: 'Airborne · en route to far slope' } },
      { at: '@answer:study_ft02_on_scene', spec: { ...origFt02P1, status: 'active', altitudeFt: 1150, detail: 'Far-slope IR orbit · active' } },
      { at: '@answer:study_ft02_spot_evidence', spec: { ...origFt02P1, status: 'active', altitudeFt: 1200, detail: 'IR perimeter & spot watch (89m)' } },
    ];
  } else if (id === 'FT-03') {
    copy.spec.altitudeFt = 0;
    copy.spec.status = 'standby';
    copy.spec.detail = 'Docked · D-1 · Ready';
    copy.patches = [];
  } else if (id === 'DZ-3') {
    copy.patches = (copy.patches || []).filter((p) => typeof p.at === 'number');
    copy.from = '@answer:study_dz3_assigned';
  } else if (id === 'SH-12') {
    copy.patches = [];
  }
  return copy;
});

// Study uses Phase5Study records + empty automatic script so silence never executes
study.script = [];
study.routes = { defs: wui.routes.defs, primary: 'route-a' };
study.boards = {};

// Minimal clean TALON base script so legacy Talon runtime integrates smoothly without phantom holds or legacy P-1 auto-issuance
study.talon = {
  agents: wui.talon.agents,
  review: {
    detect: 'study-detect',
    confirm: 'study-confirm',
    baseline: { minutes: 38, label: 'Manual baseline', source: 'FlytBase brief, “The Old Way”' },
  },
  items: [
    {
      id: 'study-watch',
      agent: 'spread',
      at: -5,
      level: 'feed',
      kind: 'note',
      milestone: 'Watch ready',
      title: 'Canyon watch · Encinal / Trancas sector active',
      body: 'Prepared plan ENC-3 (pre-computed T-0:42). Standing rules SO-2 (airspace TRANCAS-2) and SO-4 active. Coordinator role: assessment, coverage requests, evidence updates and command submissions.',
      basis: 'Exercise assignment record · ENC-3 / SO-2 v2.1',
    },
    {
      id: 'study-detect',
      agent: 'recon',
      at: 0,
      level: 'interrupt',
      kind: 'note',
      priority: 'life-safety',
      milestone: 'Heat reported',
      title: '911 report + S-7 thermal reading on Trancas ridge',
      body: 'Caller reports ridge smoke; S-7 LWIR mast reads 71% flame signature (uncertainty high · 1,211 m to nearest home). Fire perimeter and extent unknown.',
      evidence: wui.talon.items.find((i) => i.id === 'detect')?.evidence ?? [],
      dock: ['feed'],
      feed: { drone: 'FT-01', sensor: 'ir' },
    },
    {
      id: 'study-so2',
      agent: 'recon',
      at: 0.05,
      level: 'feed',
      kind: 'action',
      authority: 'standing',
      standing: 'SO-2 · pre-cleared TRANCAS-2',
      title: 'MSN-FT01 · FT-01 diverted from canyon sweep Sectors 1–6',
      body: 'Aviation Desk executed SO-2 diversion (observed T+0:03). Sectors 1–6 sweep paused; replacement coverage unknown.',
      busy: 1.0,
    },
    {
      id: 'study-confirm',
      agent: 'recon',
      at: 1.30,
      level: 'feed',
      kind: 'note',
      milestone: 'Corroborating IR',
      title: 'FT-01 IR and S-7 both show heat at Trancas ridge (T+01:18)',
      body: 'Observed heat on two sensors; fire extent, rate of spread, and far-slope view remain unknown.',
      evidence: wui.talon.items.find((i) => i.id === 'triage')?.evidence ?? [],
      dock: ['feed', 'comms'],
    },
  ],
};

writeFileSync(outPath, JSON.stringify(study, null, 2));
console.log(`Generated ${outPath} cleanly (${study.layers.length} layers, ${study.units.length} units, ${study.talon.items.length} base items).`);
