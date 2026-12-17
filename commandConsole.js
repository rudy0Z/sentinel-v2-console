/**
 * commandConsole.ts: Sentinel command console (tier 3 shell)
 * ----------------------------------------------------------
 * The operator's surface. It renders three runtimes and owns none of their rules:
 *   terrainEngine   the map (incident-agnostic)
 *   scenarioPlayer  the situation as a function of (time, decisions)
 *   talon           the copilot as a function of (time, decisions)
 *
 * Layout is a fixed constitution so the operator's spatial memory holds under stress:
 * global status on top, the map in the middle, TALON on the right (its side), the dock
 * at the bottom (the operator's side: pinned widgets left, one or two TALON-suggested
 * slots right, labelled as such). TALON never moves the operator's furniture.
 *
 * Exercise controls (clock, autopilot, holds) are harness, drawn in a dashed "EXERCISE"
 * group and kept out of the product surfaces. The incident flow is never shown as steps.
 */
import { createTerrainEngine, loadWorldData, GeoProjection } from './terrainEngine.js';
import { createScenarioPlayer } from './scenarioPlayer.js';
import { createTalon, fmtDur, fmtT, layerPoint } from './talon.js';
import { createTalonAgent } from './talonAgent.js';
import { StudySession, fmtStudyMinSec } from './phase5Study.js';
import { STUDY_CATALOG, renderStudyActivityHtml, renderStudyCardsHtml, renderStudyRolePopHtml, renderStudyUrgentStripHtml, studyMilestoneKey } from './phase5StudyViews.js';
// ============================================================================
// Small DOM helpers
// ============================================================================
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmtN = (n) => Math.round(n).toLocaleString('en-US');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const store = {
    get(k, d) {
        try {
            const v = localStorage.getItem(`sentinel.${k}`);
            return v === null ? d : JSON.parse(v);
        }
        catch {
            return d;
        }
    },
    set(k, v) {
        try {
            localStorage.setItem(`sentinel.${k}`, JSON.stringify(v));
        }
        catch {
            /* private mode */
        }
    },
};
/** 16px stroke icons (one visual language: 1.6 stroke, round caps). */
const IC = {
    play: '<path d="M5 3.5v9l7-4.5z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M5 3.5v9M11 3.5v9" stroke-width="2.2"/>',
    next: '<path d="M4 3.5v9l6-4.5zM12 3.5v9" />',
    prev: '<path d="M12 3.5v9l-6-4.5zM4 3.5v9" />',
    inbox: '<path d="M2.5 9.5 4 3.5h8l1.5 6v3h-11zM2.5 9.5h3l1 1.5h3l1-1.5h3"/>',
    chat: '<path d="M2.5 4.5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7l-3 2.5v-2.5h0a1.5 1.5 0 0 1-1.5-1.5z"/>',
    mic: '<rect x="6" y="2" width="4" height="7.5" rx="2"/><path d="M3.5 8a4.5 4.5 0 0 0 9 0M8 12.5v1.5"/>',
    shield: '<path d="M8 1.8 13 3.6v4.1c0 3-2.1 5.1-5 6.5-2.9-1.4-5-3.5-5-6.5V3.6z"/><path d="m5.8 8 1.6 1.6L10.4 6.6"/>',
    gear: '<circle cx="8" cy="8" r="2.2"/><path d="M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M3.6 12.4l1.1-1.1M11.3 4.7l1.1-1.1"/>',
    layers: '<path d="m8 2 6 3.2-6 3.2-6-3.2zM2 8.2l6 3.2 6-3.2M2 11l6 3.2L14 11"/>',
    sun: '<circle cx="8" cy="8" r="2.8"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/>',
    moon: '<path d="M13 9.6A5.5 5.5 0 0 1 6.4 3a5.5 5.5 0 1 0 6.6 6.6z"/>',
    ir: '<path d="M8 1.8c2.5 2.2 4 4.4 4 6.7a4 4 0 0 1-8 0c0-1.3.6-2.5 1.6-3.6.2 1.2.9 2 1.8 2.4C7.2 5.4 7.3 3.7 8 1.8z"/>',
    plus: '<path d="M8 3v10M3 8h10"/>',
    minus: '<path d="M3 8h10"/>',
    fit: '<path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10"/><circle cx="8" cy="8" r="1.6"/>',
    close: '<path d="m4 4 8 8M12 4l-8 8"/>',
    down: '<path d="m4 6 4 4 4-4"/>',
    up: '<path d="m4 10 4-4 4 4"/>',
    pin: '<path d="M9.5 2.5 13.5 6.5 11 7.5 8.5 10l.5 3-6-6 3 .5L8.5 5z"/>',
    send: '<path d="M2.5 8 13.5 2.5 10 13.5 7.5 8.5z"/>',
    review: '<path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9M2.5 2.8v2.6h2.6M8 5v3.2l2.2 1.4"/>',
    help: '<circle cx="8" cy="8" r="6"/><path d="M6.3 6.2a1.8 1.8 0 0 1 3.4.8c0 1.2-1.7 1.4-1.7 2.6M8 11.5v.2"/>',
    check: '<path d="m3.5 8.5 3 3 6-6.5"/>',
    arrow: '<path d="M3 8h10M9 4l4 4-4 4"/>',
    live: '<path d="M8 13.5V4M4 8l4-4 4 4"/>',
    drone: '<circle cx="4" cy="4" r="1.8"/><circle cx="12" cy="4" r="1.8"/><circle cx="4" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><path d="M5.3 5.3 10.7 10.7M10.7 5.3 5.3 10.7"/>',
    engine: '<path d="M8 2.5 14 13H2z"/>',
    crew: '<rect x="3" y="3" width="10" height="10" rx="1"/>',
    dozer: '<path d="M8 2 13.2 5v6L8 14l-5.2-3V5z"/>',
    law: '<path d="M8 1.8 13 3.6v4.1c0 3-2.1 5.1-5 6.5-2.9-1.4-5-3.5-5-6.5V3.6z"/>',
    view3d: '<path d="m8 2 5.5 3v6L8 14l-5.5-3V5zM8 8v6M2.5 5 8 8l5.5-3"/>',
    view2d: '<rect x="2.5" y="2.5" width="11" height="11" rx="1.5"/><path d="M2.5 8h11M8 2.5v11"/>',
    timeline: '<circle cx="8" cy="8" r="5.5"/><path d="M8 4.8V8l2.2 1.4"/>',
};
const ic = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 16 16" aria-hidden="true">${IC[name] ?? ''}</svg>`;
/**
 * TALON Point-Cloud Telemetry Core: 36 deterministic nodes that morph between
 *   calm (idle)           — wave-modulated stippled ring
 *   working (tool-call)   — 3D orthographic latitude/longitude point sphere
 *   listening (streaming) — phase-shifted wave sphere
 *   focused (needs you)   — 36-dot equilateral warning triangle
 *   sheepish (revision)   — constellation node graph with vector edges
 *   alert (critical gate) — serrated ring + inner triangle
 * Geometry carries the meaning; colour (CSS .mascot) carries the state.
 */
const ORB_NODES = Array.from({ length: 36 }, (_, i) => {
    const t = i / 36;
    const a = t * Math.PI * 2 - Math.PI / 2;
    // idle: stippled wave-modulated ring (36 radial ticks)
    const rRing = 20.5 + 1.6 * Math.sin(a * 3 + 0.4) + 0.8 * Math.cos(a * 5);
    const rx1 = 32 + Math.cos(a) * (rRing - 1.5);
    const ry1 = 32 + Math.sin(a) * (rRing - 1.5);
    const rx2 = 32 + Math.cos(a) * (rRing + 1.5);
    const ry2 = 32 + Math.sin(a) * (rRing + 1.5);
    // working/listening: 3D orthographic point-cloud sphere (6 rings x 6 columns)
    const row = Math.floor(i / 6);
    const col = i % 6;
    const lat = ((row + 0.5) / 6 - 0.5) * Math.PI * 0.88;
    const lon = (col / 6) * Math.PI * 2 + row * 0.28;
    const R = 21;
    const sx = 32 + R * Math.cos(lat) * Math.sin(lon);
    const sy = 32 + R * Math.sin(lat) + 2.2 * Math.cos(lon) * Math.cos(lat);
    const sz = Math.cos(lat) * Math.cos(lon); // depth [-1..1]
    const sr = 0.85 + Math.max(0, sz + 0.5) * 0.85;
    const sop = 0.28 + Math.max(0, sz + 0.6) * 0.55;
    // focused (waiting-approval): crisp 36-dot equilateral triangle (12 dots/edge)
    const V = [[32, 10], [53, 48], [11, 48]];
    const edge = Math.floor(i / 12);
    const u = (i % 12) / 12;
    const [ax, ay] = V[edge];
    const [bx, by] = V[(edge + 1) % 3];
    const tx = ax + (bx - ax) * u;
    const ty = ay + (by - ay) * u;
    // sheepish (model revision): constellation node scatter
    const cr = 9 + ((i * 7) % 13);
    const ca = a + ((i % 3) - 1) * 0.22;
    const cx = 32 + Math.cos(ca) * cr;
    const cy = 32 + Math.sin(ca) * cr;
    // alert (critical gate): serrated outer ring
    const rErr = 21.5 + 1.8 * Math.sin(a * 6);
    const ex1 = 32 + Math.cos(a) * (rErr - 1.8);
    const ey1 = 32 + Math.sin(a) * (rErr - 1.8);
    const ex2 = 32 + Math.cos(a) * (rErr + 1.8);
    const ey2 = 32 + Math.sin(a) * (rErr + 1.8);
    return { i, rx1, ry1, rx2, ry2, sx, sy, sr, sop, tx, ty, cx, cy, ex1, ey1, ex2, ey2 };
});
const CONSTELLATION_EDGES = [
    [0, 5], [5, 11], [11, 17], [17, 23], [23, 29], [29, 35], [35, 0],
    [2, 14], [14, 26], [26, 2], [8, 20], [20, 32], [32, 8], [4, 22], [10, 28],
];
const mascot = (mood = 'calm', id = '') => {
    const f = (n) => n.toFixed(1);
    const ticks = ORB_NODES.map((p) => {
        const x1 = mood === 'alert' ? p.ex1 : p.rx1;
        const y1 = mood === 'alert' ? p.ey1 : p.ry1;
        const x2 = mood === 'alert' ? p.ex2 : p.rx2;
        const y2 = mood === 'alert' ? p.ey2 : p.ry2;
        return `<line class="orb-tick" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" style="--i:${p.i}"/>`;
    }).join('');
    const links = CONSTELLATION_EDGES.map(([a, b]) => {
        const pa = ORB_NODES[a], pb = ORB_NODES[b];
        return `<line class="orb-link" x1="${f(pa.cx)}" y1="${f(pa.cy)}" x2="${f(pb.cx)}" y2="${f(pb.cy)}"/>`;
    }).join('');
    const dots = ORB_NODES.map((p) => {
        let x = p.sx, y = p.sy, r = p.sr, op = p.sop;
        if (mood === 'focused' || mood === 'alert') {
            x = p.tx;
            y = p.ty;
            r = 1.35;
            op = 0.95;
        }
        else if (mood === 'sheepish') {
            x = p.cx;
            y = p.cy;
            r = p.i % 3 === 0 ? 1.7 : 1.1;
            op = 0.9;
        }
        return `<circle class="orb-dot" cx="${f(x)}" cy="${f(y)}" r="${f(r)}" style="--op:${f(op)};--i:${p.i}"/>`;
    }).join('');
    return `<svg class="mascot" ${id ? `id="${id}"` : ''} viewBox="0 0 64 64" data-mood="${mood}" aria-hidden="true"><g class="orb-links">${links}</g><g class="orb-ticks">${ticks}</g><g class="orb-dots">${dots}</g></svg>`;
};
/** FlytBase Sentinel brand mark: a convergence delta inside a docking coordinate frame. */
const BRAND = `<svg viewBox="0 0 24 24" aria-hidden="true">
  <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity=".55"/>
  <path d="M12 5.5 17.5 16.5 12 14l-5.5 2.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
  <circle cx="12" cy="17.8" r="1.2" fill="var(--map-cyan)"/>
</svg>`;
const SITUATIONS = [
    { id: 'standby', sid: 'S-01', name: 'Standby', sub: 'No incident · Red Flag watch' },
    { id: 'small-incident', sid: 'S-02', name: 'Small incident', sub: 'One detection · one engine' },
    { id: 'contain', sid: 'S-03', name: 'Containable', sub: 'No evacuation · authority still notified' },
    { id: 'falsepos', sid: 'S-04', name: 'Permitted burn', sub: 'False positive · the save' },
    { id: 'wui-breakout', sid: 'S-05', name: 'WUI breakout', sub: 'Full incident · Encinal Canyon' },
];
const WIDGETS = {
    feed: { title: 'Drone gimbal' },
    recon: { title: 'Sensor & link ISR' },
    weather: { title: 'Fire weather' },
    growth: { title: 'Fire growth & spread' },
    evac: { title: 'Evacuation & routes' },
    structures: { title: 'Structures at risk' },
    fleet: { title: 'Autonomous UAS' },
    units: { title: 'Ground divisions' },
    bridge: { title: 'Command bridge · ICS-205' },
    events: { title: 'Timeline marks' },
};
/** Doc 12 §3: who owns each layer kind. */
const OWNER = { labels: 'World (OSM)', assets: 'Situation', detections: 'TALON · Recon', firePerimeter: 'TALON · Spread', headAxis: 'TALON · Spread', weather: 'Weather feed', evacZones: 'TALON · Egress (plan)', routes: 'TALON · Egress (plan)', staging: 'TALON · Egress (plan)', suppression: 'TALON · Dispatch (plan)', authority: 'Operator', planDraft: 'TALON (draft)' };
const LAYER_GROUPS = [
    ['detections', 'Detections', 'Heat reports, hotspots, spot fires'],
    ['firePerimeter', 'Perimeter + projection', 'Reached area, +15 / +30 / +60 min'],
    ['weather', 'Weather', 'Wind'],
    ['evacZones', 'Evacuation zones', 'Order · warning · safe'],
    ['routes', 'Routes', 'Egress, choke, projected cut'],
    ['planDraft', 'Draft revision', 'Proposed change to the plan'],
    ['staging', 'Staging', 'Assembly points'],
    ['suppression', 'Suppression', 'Dozer and hand lines'],
    ['assets', 'Docks & sensors', 'Drone docks, thermal masts'],
];
const BASE_LAYERS = [['units', 'Ground units'], ['drones', 'Drones'], ['vegetation', 'Vegetation'], ['roads', 'Roads'], ['buildings', 'Structures'], ['contours', 'Contours'], ['labels', 'Place names']];
/** Doctrinal dissent reasons — explicitly selectable via chip buttons (never single-letter text hijacks). */
const DISSENT_CHIPS = [
    ['Q', 'Field / radio intel supersedes the projection.'],
    ['W', 'Crew or aircraft safety margin.'],
    ['E', 'Local terrain or fuel factor.'],
];
/** Self-documenting provenance (C3): every MEA/MOD/AUT badge carries its epistemic authority. */
const PROV_TITLE = {
    measured: 'MEA · Measured — direct EO/IR or RAWS sensor telemetry (ground truth)',
    modeled: 'MOD · Modeled — deterministic spread-model projection (subject to wind/fuel drift)',
    authored: 'AUT · Authored — exercise scenario baseline or operator-entered',
};
const provTitle = (basis) => (basis && PROV_TITLE[basis] ? ` title="${PROV_TITLE[basis]}"` : '');
/** Emphasis for the primary stakes metric (C2): parseable in <2s under perceptual narrowing. */
const STAKES_STYLE = 'font-size:var(--fs-title);font-weight:var(--fw-semibold);font-variant-numeric:tabular-nums;letter-spacing:-.01em;color:var(--text-1)';
export async function mountConsole(app) {
    const params = new URLSearchParams(location.search);
    const $ = (s, el = app) => el.querySelector(s);
    document.getElementById('bootMascot').innerHTML = mascot('calm');
    const world = await loadWorldData('./data/');
    const engine = createTerrainEngine($('#map'), { world, view: 'perspective', lighting: params.get('lighting') === 'day' ? 'day' : 'night', hud: false, pipOnUnitClick: false });
    engine.setVerticalExaggeration(2, 0);
    // Radio-grade WGS84 for any world point (same projection the engine draws with).
    const geo = new GeoProjection(world.frame);
    const latlon = (p) => { const { lat, lon } = geo.toLatLon(p[0], p[1]); return geo.format(lat, lon); };
    window.engine = engine;
    app.insertAdjacentHTML('beforeend', SHELL);
    ensureAvionics();
    app.querySelector('details.tools')?.addEventListener('toggle', () => { positionInspector(); drawTether(); });
    $('#deckPanel').addEventListener('scroll', (e) => {
        const wb = e.target?.closest('.wbody');
        if (wb)
            captureDeckScroll();
    }, true);
    // Degraded-comms cue: the console runs on local data, but say it if the link drops.
    addEventListener('offline', () => toast('Network link down · console on local data only'));
    addEventListener('online', () => toast('Network link restored'));
    const TOKEN_KEYS = ['--plan-proposed', '--plan-committed', '--plan-draft', '--plan-cut', '--prov-measured', '--prov-modeled', '--prov-authored', '--map-cyan', '--map-amber', '--map-red', '--map-fire', '--map-ok', '--text-1', '--text-3'];
    const TOKEN_TO_PALETTE = {
        '--plan-proposed': 'proposed',
        '--plan-committed': 'cyan',
        '--plan-draft': 'amber',
        '--plan-cut': 'red',
        '--prov-measured': 'measured',
        '--prov-modeled': 'modeled',
        '--prov-authored': 'authored',
        '--map-cyan': 'cyan',
        '--map-amber': 'amber',
        '--map-red': 'red',
        '--map-fire': 'fire',
        '--map-ok': 'ok',
        '--text-1': 'text',
        '--text-3': 'dim',
    };
    function readDesignTokens() {
        const cs = getComputedStyle(document.documentElement);
        const out = {};
        for (const k of TOKEN_KEYS) {
            const v = cs.getPropertyValue(k).trim();
            if (v)
                out[k] = v;
        }
        return out;
    }
    function applyTokens() {
        const toks = readDesignTokens();
        const patch = {};
        for (const [k, pk] of Object.entries(TOKEN_TO_PALETTE))
            if (toks[k])
                patch[pk] = toks[k];
        engine.setPalette(patch);
    }
    const themeMode = () => (document.documentElement.getAttribute('data-theme') === 'daylight' || document.body.getAttribute('data-skin') === 'daylight' ? 'daylight' : 'dark');
    let themeTimer = 0;
    function applyTheme(mode) {
        if (mode === 'daylight') {
            document.documentElement.setAttribute('data-theme', 'daylight');
            document.body.setAttribute('data-skin', 'daylight');
        }
        else {
            document.documentElement.removeAttribute('data-theme');
            document.body.removeAttribute('data-skin');
        }
        store.set('theme', mode);
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'daylight' ? '#DCE3EA' : '#080A0E');
        // P7: the 3D engine follows the theme — Field High-Lux is a daylight cockpit, not
        // light chrome floating on a black canvas (visual audit 2026-10-30, split-brain HIGH).
        engine.setLighting(mode === 'daylight' ? 'day' : 'night', 900);
        // Swap instantly: ~35 simultaneous colour transitions read as a smear (review 07 §P1-4).
        // html.theme-swapping kills transitions for the swap, then they come back.
        document.documentElement.classList.add('theme-swapping');
        window.clearTimeout(themeTimer);
        themeTimer = window.setTimeout(() => document.documentElement.classList.remove('theme-swapping'), 420);
        applyTokens();
        keys.delete('top');
        schedule();
    }
    const ui = {
        sit: (params.get('situation') === 'random' ? SITUATIONS[Math.floor(Math.random() * SITUATIONS.length)].id : params.get('situation')) ?? store.get('situation', 'wui-breakout'),
        panel: params.get('talon') !== 'shut',
        tab: 'now',
        threadExpanded: false,
        wideSplit: store.get('wideSplit', false),
        // Counterfactual time lens: focused spread-model horizon in minutes (0 = NOW, view state only).
        lens: 0,
        // The crew deck's open category panel (L2) - one CATEGORY at a time, risen above its segment.
        deckPanel: null,
        savedDeckCat: null,
        savedPanelBeforeDeck: false,
        deckMemory: new Map(),
        // Lock active decision focus while the operator is mid-response (typing, dissenting, comparing)
        lockedFocusId: null,
        // Keyed hazard acknowledgements: scoped by run, situation, hazard state key, and revision.
        runId: `run-boot-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        hazardAcks: [],
        whyCache: new Map(),
        whyReqSeq: 0,
        whyItemSeq: new Map(),
        suggestOpen: false,
        logAgent: 'all',
        pinned: store.get('pinned', ['weather', 'fleet']),
        review: false,
        replay: false,
        playing: false,
        speed: 1,
        follow: store.get('follow', true),
        sound: store.get('sound', true),
        autopilot: params.get('autopilot') === '1',
        lastSeen: -Infinity,
        liveT: -Infinity,
        sel: null,
        hoverEv: null,
        dissent: null,
        dissentDrafts: new Map(),
        cmdDrafts: new Map(),
        expiredDissent: null,
        coaToggled: new Set(),
        takSync: new Map(),
        /** P5 working-memory anchor: scene time of the operator's last recorded decision. */
        lastDecisionT: -Infinity,
        /** P3 mic presence: the ears, not the voice. On the net by default (ambient); muted
         *  stops TALON hearing the room and net. Transmitting (V / hail) is `listening`. */
        micMuted: store.get('micMuted', false),
        /** P1 record loop: the bookmarked record review (brief: "reviewing footage from an
         *  earlier alert") that a P0 breakout preempts. liveT holds the live incident's head
         *  while the operator is inside the record; null until the first preemption. */
        bookmark: null,
        recordMode: false,
        endNudged: false,
        /** P4: MOD-vs-MEA comparison lit on the map while the correction card is open. */
        modMea: false,
        hold: null,
        feedDrone: null,
        feedSensor: null,
        seen: new Set(),
        pop: null,
        listening: false,
        /** F2: which open item the operator promoted into the focus card (a view preference —
         *  rendering stays a pure function of (state, t): it yields to a P0 interrupt and is
         *  ignored the moment the item is no longer open). */
        cardFocus: null,
        min: new Set(),
        ai: store.get('ai', null),
        aiProvider: 'openai',
        study: null,
        studyActivityOpen: false,
        studyTimer: 0,
    };
    let mountingStudy = false;
    function stopStudyTimer() {
        if (ui.studyTimer) {
            window.clearInterval(ui.studyTimer);
            ui.studyTimer = 0;
        }
    }
    function updateStudyClocksInPlace() {
        const st = ui.study;
        if (!st)
            return;
        const liveStr = fmtStudyMinSec(st.state.studyT);
        const wallSec = Math.max(0, Math.round((Date.now() - st.state.wallBootMs) / 1000));
        const wallStr = `${String(Math.floor(wallSec / 60)).padStart(2, '0')}:${String(wallSec % 60).padStart(2, '0')}`;
        const topStr = fmtStudyMinSec(st.state.inReviewContext ? st.state.savedReview.playheadT : st.state.studyT);
        app.querySelectorAll('[data-study-clock="live"]').forEach((el) => { if (el.textContent !== liveStr)
            el.textContent = liveStr; });
        app.querySelectorAll('[data-study-clock="wall"]').forEach((el) => { if (el.textContent !== wallStr)
            el.textContent = wallStr; });
        app.querySelectorAll('[data-study-clock="topbar"]').forEach((el) => { if (el.textContent !== topStr)
            el.textContent = topStr; });
    }
    function startStudyBgClock() {
        stopStudyTimer();
        ui.studyTimer = window.setInterval(() => {
            const st = ui.study;
            if (!st)
                return stopStudyTimer();
            if (st.state.checkpoint === 'opening') {
                const prevMs = studyMilestoneKey(st);
                st.syncAtTime(Number((st.state.studyT + 1 / 60).toFixed(4)), {
                    duringVoiceTx: ui.listening,
                    soundEnabled: ui.sound,
                    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
                });
                if (!st.state.inReviewContext && Math.abs(player.getTime() - st.state.studyT) > 0.015) {
                    player.setTime(st.state.studyT, { fadeMs: 250 });
                    ui.liveT = Math.max(ui.liveT, st.state.studyT);
                }
                updateStudyClocksInPlace();
                if (studyMilestoneKey(st) !== prevMs)
                    schedule();
            }
        }, 1000);
    }
    async function mountStudy(opts = {}) {
        stopStudyTimer();
        const checkpoint = opts.checkpoint ?? 'opening';
        const variant = opts.variant ?? 'pending';
        const dispatchMode = opts.dispatchMode ?? 'linked';
        const st = new StudySession({
            runId: `study-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
            checkpoint,
            variant,
            dispatchMode,
            wallNow: Date.now(),
            onChange: () => {
                keys.delete('cards');
                keys.delete('ustrip');
                keys.delete('rail');
                keys.delete('now');
                keys.delete('deck');
                render();
            },
        });
        mountingStudy = true;
        try {
            if (checkpoint === 'opening' && !opts.skipReview) {
                await mount('falsepos');
                ui.study = st;
                ui.studyActivityOpen = false;
                ui.recordMode = true;
                ui.review = true;
                ui.panel = true;
                ui.tab = 'now';
                ui.sel = { kind: 'layer', id: 'burn-plot' };
                player.setTime(6.0);
                ui.liveT = 6.0;
                ui.lastSeen = 6.0;
                st.syncAtTime(0.05);
                startStudyBgClock();
            }
            else {
                await mount('study-90s');
                ui.study = st;
                ui.studyActivityOpen = false;
                ui.recordMode = false;
                ui.review = false;
                ui.panel = true;
                ui.tab = 'now';
                if (checkpoint === 'forecast-a' || checkpoint === 'forecast-ab' || checkpoint === 'forecast-b' || checkpoint === 'forecast-none') {
                    player.setStudyFact('study_ft02_spot_evidence', 89);
                    if (checkpoint === 'forecast-b')
                        player.setActiveRoute('route-b');
                    player.setTime(89.0);
                    ui.liveT = 89.0;
                    st.syncAtTime(89.0);
                }
                else if (checkpoint === 'no-ft02') {
                    player.setTime(89.0);
                    ui.liveT = 89.0;
                    st.syncAtTime(89.0);
                }
                else if (checkpoint === 'collision-6m30') {
                    player.setTime(6.5);
                    ui.liveT = 6.5;
                    st.syncAtTime(6.5);
                }
                else {
                    st.state.inReviewContext = false;
                    player.setTime(0.05);
                    ui.liveT = 0.05;
                    st.syncAtTime(0.05);
                    startStudyBgClock();
                }
            }
            window.__sentinelStudy = st;
            keys.clear();
            schedule();
        }
        finally {
            mountingStudy = false;
        }
    }
    async function viewLiveFromStudy() {
        const st = ui.study;
        if (!st)
            return;
        const ta = document.getElementById('studyPrivateNote');
        if (ta)
            st.saveReviewDraft(ta.value, ta.selectionStart ?? ta.value.length, ta.selectionEnd ?? ta.value.length, document.activeElement === ta, player.getTime());
        const cam = engine.getView();
        st.state.savedReview.camera = { target: [cam.target[0], cam.target[1]], range: cam.range, pitch: cam.pitch, bearing: cam.bearing };
        st.state.savedReview.inspectorOpen = !!ui.sel;
        st.state.savedReview.drawerOpen = ui.deckPanel;
        const liveT = Math.max(0.05, st.state.studyT);
        mountingStudy = true;
        try {
            await mount('study-90s');
            ui.study = st;
            ui.recordMode = false;
            ui.review = false;
            ui.panel = true;
            ui.tab = 'now';
            st.enterLiveFromReview(Date.now(), liveT);
            if (st.state.missions.some((m) => m.assetId === 'FT-02' && (m.status === 'enroute' || m.status === 'usable-frame'))) {
                player.setStudyFact('study_ft02_airborne', liveT);
            }
            player.setTime(liveT);
            ui.liveT = liveT;
            ui.lastSeen = liveT;
            startStudyBgClock();
            keys.clear();
            schedule();
        }
        finally {
            mountingStudy = false;
        }
    }
    async function returnToReviewFromStudy() {
        const st = ui.study;
        if (!st)
            return;
        const cmdEl = $('#cmd');
        if (cmdEl)
            ui.cmdDrafts.set(cmdDraftKey(), cmdEl.value);
        mountingStudy = true;
        try {
            await mount(st.state.savedReview.sitId || 'falsepos');
            ui.study = st;
            const saved = st.returnToReview();
            ui.recordMode = true;
            ui.review = true;
            ui.panel = true;
            ui.tab = 'now';
            player.setTime(saved.playheadT);
            ui.liveT = saved.playheadT;
            if (saved.inspectorOpen)
                ui.sel = { kind: 'layer', id: 'burn-plot' };
            if (saved.drawerOpen)
                ui.deckPanel = saved.drawerOpen;
            if (saved.camera)
                engine.flyTo({ ...saved.camera, durationMs: 0 });
            startStudyBgClock();
            keys.clear();
            render();
            const restoredTa = document.getElementById('studyPrivateNote');
            if (restoredTa) {
                restoredTa.value = saved.privateNote;
                restoredTa.focus({ preventScroll: true });
                restoredTa.setSelectionRange(Math.min(saved.caretStart, restoredTa.value.length), Math.min(saved.caretEnd, restoredTa.value.length));
            }
        }
        finally {
            mountingStudy = false;
        }
    }
    const draftKey = (itemId, optionId, runId = ui.runId, sitId = ui.sit) => `${runId}|${sitId}|${itemId}|${optionId}`;
    const cmdDraftKey = (runId = ui.runId, sitId = ui.sit) => `${runId}|${sitId}`;
    const takSyncKey = (id, ver = player?.getState()?.planVersion ?? 0, runId = ui.runId, sitId = ui.sit) => `${runId}|${sitId}|${id}|v${ver}`;
    const activeAiControllers = new Set();
    const itemAiControllers = new Map();
    function abortAllAiRequests() {
        for (const ctrl of activeAiControllers) {
            try {
                ctrl.abort();
            }
            catch { /* already aborted */ }
        }
        activeAiControllers.clear();
        itemAiControllers.clear();
    }
    let rec = null;
    let player;
    let talon;
    let sit;
    let scale;
    let growth = null;
    const cache = new Map();
    // ------------------------------------------------------------------ situations
    async function loadSituation(id) {
        if (!cache.has(id)) {
            const r = await fetch(`./data/scenarios/${id}.json`);
            if (!r.ok)
                throw new Error(`${id}.json: HTTP ${r.status}`);
            cache.set(id, await r.json());
        }
        return cache.get(id);
    }
    async function mount(id, phaseParam) {
        if (!mountingStudy) {
            ui.study = null;
            ui.studyActivityOpen = false;
            stopStudyTimer();
        }
        abortAllAiRequests();
        if (rec) {
            try {
                rec.stop();
            }
            catch { /* ignore */ }
            rec = null;
        }
        sit = await loadSituation(id);
        ui.sit = id;
        store.set('situation', id);
        player?.dispose();
        engine.closeDronePip();
        engine.setOverlayLayer('talon:focus', null);
        player = createScenarioPlayer(engine, sit, { director: false, autopilot: ui.autopilot });
        talon = createTalon(player);
        window.player = player;
        window.talon = talon;
        scale = new TimeScale(sit);
        growth = buildGrowth(sit, world);
        batHist.clear();
        wxHist.clear();
        structOpen = false;
        ui.coaToggled.clear();
        ui.whyCache.clear();
        ui.whyItemSeq.clear();
        ui.deckMemory.clear();
        latching = false;
        tetherSrc = null;
        tetherTarget = null;
        brushKey = '';
        Object.assign(ui, {
            review: false,
            sel: null,
            dissent: null,
            expiredDissent: null,
            hold: null,
            feedDrone: null,
            feedSensor: null,
            tab: 'now',
            threadExpanded: false,
            suggestOpen: false,
            lens: 0,
            deckPanel: null,
            savedDeckCat: null,
            savedPanelBeforeDeck: false,
            logAgent: 'all',
            listening: false,
            lockedFocusId: null,
            hoverEv: null,
            cardFocus: null,
            recordMode: false,
            endNudged: false,
            modMea: false,
            lastDecisionT: -Infinity,
            runId: `run-${id}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
            hazardAcks: [],
        });
        applyLens();
        drawTether();
        const cmdEl = $('#cmd');
        if (cmdEl)
            cmdEl.value = ui.cmdDrafts.get(cmdDraftKey()) ?? '';
        ui.seen = new Set();
        keys.clear();
        stopPlay();
        const pi = phaseParam ? Math.max(0, sit.phases.findIndex((p) => p.id === phaseParam)) : 0;
        const t0 = sit.phases[pi]?.t ?? sit.clock.start;
        player.setTime(t0);
        ui.liveT = t0;
        ui.lastSeen = t0;
        const cam = sit.phases[pi]?.camera;
        if (cam)
            engine.flyTo({ ...cam, durationMs: 0 });
        for (const it of talon.state(t0).log)
            ui.seen.add(it.id);
        player.on('change', schedule);
        player.on('phase', onPhase);
        buildTimeline();
        applyHiddenGroups();
        keys.clear();
        schedule();
    }
    /** P1 record loop: non-destructive preemption. The operator is reviewing the S-04
     *  record when the breakout lands; the record is bookmarked, not discarded. Returning
     *  to live rebuilds the live incident (decisions are a function of the rebuilt talon) —
     *  the choreography preempts before any decision exists, so the normal path loses nothing. */
    let preempting = false;
    async function runPreemption() {
        if (preempting || !ui.recordMode || ui.bookmark)
            return;
        preempting = true;
        try {
            chime('interrupt');
            const bm = { sit: ui.sit, t: player.getTime(), label: `${SITUATIONS.find((x) => x.id === ui.sit)?.sid ?? 'S-04'} · ${SITUATIONS.find((x) => x.id === ui.sit)?.name ?? 'record'}`, liveT: -Infinity };
            toast('New 911 report · Trancas ridge. FT-01 is investigating. Your review is saved.', 'critical');
            await mount('wui-breakout', 'B');
            ui.bookmark = bm;
            player.setTime(0.05);
            ui.liveT = 0.05;
            startPlay();
        }
        finally {
            preempting = false;
        }
    }
    async function resumeRecord() {
        const bm = ui.bookmark;
        if (!bm || ui.recordMode)
            return;
        bm.liveT = ui.liveT;
        // F-02: carry the operator's record across the round trip — the ledger and the
        // working-memory anchor survive; the rebuilt live scene re-arms with them.
        bm.overrides = player.getOverrides();
        bm.lastDecisionT = ui.lastDecisionT;
        bm.runId = ui.runId;
        bm.hazardAcks = [...ui.hazardAcks];
        const cmdEl = $('#cmd');
        bm.cmdDraft = cmdEl ? cmdEl.value : (ui.cmdDrafts.get(cmdDraftKey()) ?? '');
        if (bm.cmdDraft)
            ui.cmdDrafts.set(cmdDraftKey(bm.runId, 'wui-breakout'), bm.cmdDraft);
        else
            ui.cmdDrafts.delete(cmdDraftKey(bm.runId, 'wui-breakout'));
        bm.dissentDrafts = [...ui.dissentDrafts.entries()].filter(([k]) => k.startsWith(`${bm.runId}|`));
        bm.takSync = [...ui.takSync.entries()].filter(([k]) => k.startsWith(`${bm.runId}|`));
        bm.whyCache = [...ui.whyCache.entries()];
        await mount(bm.sit);
        ui.recordMode = true;
        ui.review = true;
        player.setTime(bm.t);
        ui.liveT = bm.t;
        ui.lastSeen = bm.t;
    }
    async function returnLive() {
        const bm = ui.bookmark;
        if (!bm || !ui.recordMode)
            return;
        const restored = bm.overrides ?? [];
        const t0 = (await mount('wui-breakout'), sit.phases[0]?.t ?? sit.clock.start);
        // F-02: decisions are data — re-arm the ledger BEFORE seeking, so the rebuilt scene
        // re-derives with the operator's authorizations intact (patches, receipts, banner).
        if (restored.length) {
            player.restoreOverrides(restored);
            ui.lastDecisionT = bm.lastDecisionT ?? ui.lastDecisionT;
        }
        if (bm.runId)
            ui.runId = bm.runId;
        if (bm.hazardAcks?.length)
            ui.hazardAcks = [...bm.hazardAcks];
        if (bm.dissentDrafts?.length) {
            for (const [k, v] of bm.dissentDrafts)
                ui.dissentDrafts.set(k, v);
        }
        if (bm.takSync?.length) {
            for (const [k, v] of bm.takSync)
                ui.takSync.set(k, v);
        }
        if (bm.whyCache?.length) {
            for (const [k, v] of bm.whyCache)
                ui.whyCache.set(k, v);
        }
        if (bm.cmdDraft !== undefined) {
            if (bm.cmdDraft)
                ui.cmdDrafts.set(cmdDraftKey(), bm.cmdDraft);
            else
                ui.cmdDrafts.delete(cmdDraftKey());
        }
        const cmdEl = $('#cmd');
        if (cmdEl)
            cmdEl.value = ui.cmdDrafts.get(cmdDraftKey()) ?? '';
        if (Number.isFinite(bm.liveT) && bm.liveT > t0) {
            player.setTime(bm.liveT);
            ui.liveT = bm.liveT;
            ui.lastSeen = bm.liveT;
            for (const o of talon.state(bm.liveT).open)
                ui.seen.add(o.item.id);
        }
        keys.clear();
        if (restored.length)
            toast(`Returned to live · your ${restored.length} decision${restored.length === 1 ? ' is' : 's are'} on the record.`);
    }
    // ------------------------------------------------------------------ render scheduling
    let queued = false;
    function schedule() {
        if (queued)
            return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            render();
        });
    }
    const keys = new Map();
    const changed = (k, v) => {
        const s = JSON.stringify(v);
        if (keys.get(k) === s)
            return false;
        keys.set(k, s);
        return true;
    };
    const INCIDENT_GROUPS = new Set(['firePerimeter', 'evacZones', 'routes', 'detections', 'suppression', 'headAxis', 'authority', 'planDraft', 'staging']);
    /** Calm (no-incident) mode: the widgets dock as a left column instead of a bottom row. */
    const isCalm = (ps) => !ps.layers.some((l) => INCIDENT_GROUPS.has(l.group));
    const isWideSplit = () => ui.panel && ui.wideSplit && innerWidth >= 1680;
    const canCoexistDeckAndPanel = () => innerWidth >= 1280 && !isWideSplit();
    const isResponding = () => !!ui.dissent || !!document.activeElement?.closest('#cmd, #dissentText, #cards .opt, #cards .coa-tile, #cards .coa-tog') || (!!ui.lockedFocusId && ui.coaToggled.has(ui.lockedFocusId));
    function captureDeckScroll() {
        const dp = $('#deckPanel');
        const cat = dp && !dp.hidden ? (dp.dataset.w?.split('|')[0] ?? ui.deckPanel) : null;
        if (!dp || !cat)
            return;
        const prev = ui.deckMemory.get(cat) ?? { scroll: [] };
        prev.scroll = [...dp.querySelectorAll('.wbody')].map((b) => b.scrollTop);
        const activeRow = dp.contains(document.activeElement) ? document.activeElement.closest('[data-unit], [data-layer]') : null;
        if (activeRow?.dataset.unit)
            prev.focusSel = `[data-unit="${activeRow.dataset.unit}"]`;
        ui.deckMemory.set(cat, prev);
    }
    function saveAndYieldDeck() {
        if (!ui.deckPanel)
            return;
        captureDeckScroll();
        ui.savedDeckCat = ui.deckPanel;
        ui.deckPanel = null;
    }
    function restoreYieldedDeck() {
        if (!ui.savedDeckCat || ui.deckPanel)
            return;
        ui.deckPanel = ui.savedDeckCat;
        ui.savedDeckCat = null;
        keys.delete('deck');
    }
    function syncCardsSlot() {
        const cardsEl = $('#cards');
        const wstageEl = $('#wstage');
        const panelEl = $('#panel');
        if (!cardsEl || !wstageEl || !panelEl)
            return;
        const targetParent = isWideSplit() ? app : wstageEl;
        if (cardsEl.parentElement === targetParent)
            return;
        const active = document.activeElement;
        const ta = document.getElementById('dissentText');
        const wasInCards = !!active && cardsEl.contains(active);
        const wasTa = active === ta;
        const selStart = ta?.selectionStart ?? null;
        const selEnd = ta?.selectionEnd ?? null;
        const selDir = ta?.selectionDirection ?? 'none';
        const taScroll = ta?.scrollTop ?? 0;
        const cardsScroll = cardsEl.scrollTop;
        const wstageScroll = wstageEl.scrollTop;
        if (targetParent === app)
            app.insertBefore(cardsEl, panelEl);
        else
            wstageEl.prepend(cardsEl);
        cardsEl.scrollTop = cardsScroll;
        wstageEl.scrollTop = wstageScroll;
        if (ta)
            ta.scrollTop = taScroll;
        if (wasTa && ta) {
            ta.focus({ preventScroll: true });
            if (selStart !== null && selEnd !== null)
                ta.setSelectionRange(selStart, selEnd, selDir);
        }
        else if (wasInCards && active && cardsEl.contains(active)) {
            active.focus({ preventScroll: true });
        }
    }
    function render() {
        if (!player)
            return;
        const ps = player.getState();
        const ts = talon.state(ps.t);
        if (ps.t > ui.liveT && !ui.review)
            ui.liveT = ps.t;
        announce(ts, ps);
        // P1: the arc ends inside the record, not in silence — one nudge when the last
        // phase has run out and nothing waits on the operator.
        if (!ui.endNudged && !ui.recordMode && ui.sit === 'wui-breakout' && !ts.open.length && ps.t > (sit.phases[sit.phases.length - 1]?.t ?? 0) + 15 && ps.t >= ui.liveT - 0.05) {
            ui.endNudged = true;
            toast('Initial attack complete — the record is ready. Review (R) for the after-action brief.');
        }
        if (ui.panel && ui.deckPanel && !canCoexistDeckAndPanel()) {
            saveAndYieldDeck();
        }
        else if (!ui.panel && ui.savedDeckCat) {
            restoreYieldedDeck();
        }
        if (ui.panel && innerWidth < 1180 && ui.sel && !ui.deckPanel)
            ui.sel = null;
        app.classList.toggle('calm', isCalm(ps));
        app.classList.toggle('panel-open', ui.panel);
        app.classList.toggle('wide-split', isWideSplit());
        syncCardsSlot();
        renderTopbar(ps, ts);
        renderRail(ts);
        renderCards(ps, ts);
        renderChat(ps, ts);
        renderTimeline(ps);
        renderDeck(ps, ts);
        renderInspector(ps);
        renderAttention(ts);
        updateCountdowns(ps);
        updateInsets();
        positionInspector();
    }
    const isPast = () => !ui.review && player.getTime() < ui.liveT - 0.05;
    const canDecide = () => !ui.review && !ui.recordMode && !isPast();
    function isBlockingChromeOpen() {
        const overlay = $('#overlay');
        const probe = $('#mapProbe');
        return !!ui.pop || ((overlay?.childElementCount ?? 0) > 0) || !!(probe && !probe.hidden);
    }
    function isCardsSurfaceVisible() {
        const layoutShowsCards = !ui.panel || (ui.tab !== 'review' && (isWideSplit() || (ui.tab === 'now' && !ui.threadExpanded)));
        const c = $('#cards');
        return layoutShowsCards && !!c && !c.hidden && c.childElementCount > 0 && !isBlockingChromeOpen() && !ui.dissent;
    }
    function isElementVisiblyActionable(btn) {
        if (!btn || btn.disabled)
            return false;
        if (btn.getClientRects().length === 0)
            return false;
        const rect = btn.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0)
            return false;
        let clipLeft = 0;
        let clipRight = window.innerWidth;
        let clipTop = 0;
        let clipBottom = window.innerHeight;
        let cur = btn.parentElement;
        while (cur && cur !== document.documentElement) {
            const cs = getComputedStyle(cur);
            const ov = cs.overflow;
            const ovx = cs.overflowX;
            const ovy = cs.overflowY;
            if (ov === 'hidden' || ov === 'clip' || ov === 'auto' || ov === 'scroll' ||
                ovx === 'hidden' || ovx === 'clip' || ovx === 'auto' || ovx === 'scroll' ||
                ovy === 'hidden' || ovy === 'clip' || ovy === 'auto' || ovy === 'scroll') {
                const cr = cur.getBoundingClientRect();
                clipLeft = Math.max(clipLeft, cr.left);
                clipRight = Math.min(clipRight, cr.right);
                clipTop = Math.max(clipTop, cr.top);
                clipBottom = Math.min(clipBottom, cr.bottom);
            }
            cur = cur.parentElement;
        }
        if (rect.left < clipLeft - 2 ||
            rect.right > clipRight + 2 ||
            rect.top < clipTop - 2 ||
            rect.bottom > clipBottom + 2) {
            return false;
        }
        const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        return !!hit && btn.contains(hit);
    }
    // ------------------------------------------------------------------ announcements: sound + toast for new asks/interrupts
    let audio = null;
    function chime(kind) {
        if (!ui.sound)
            return;
        // G3: while the operator transmits on the radio (PTT), non-P0 chimes are held.
        // Life-safety interrupts always come through.
        if (ui.listening && kind === 'ask')
            return;
        try {
            audio ?? (audio = new AudioContext());
            const notes = kind === 'interrupt' ? [880, 660, 880] : [660, 990];
            notes.forEach((f, i) => {
                const o = audio.createOscillator(), g = audio.createGain();
                o.type = kind === 'interrupt' ? 'triangle' : 'sine';
                o.frequency.value = f;
                const t = audio.currentTime + i * 0.13;
                g.gain.setValueAtTime(0, t);
                g.gain.linearRampToValueAtTime(0.06, t + 0.02);
                g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
                o.connect(g).connect(audio.destination);
                o.start(t);
                o.stop(t + 0.25);
            });
        }
        catch {
            /* no audio */
        }
    }
    function announce(ts, ps) {
        for (const e of ts.log) {
            if (ui.seen.has(e.id))
                continue;
            ui.seen.add(e.id);
            if (ui.review || e.t < ps.t - 3)
                continue;
            // The decision card IS the interrupt — chime only, no duplicate toast.
            if (e.level === 'interrupt')
                chime('interrupt');
            else if (e.level === 'ask' && e.who === 'talon')
                chime('ask');
        }
    }
    // ------------------------------------------------------------------ topbar (TALON lives on the edge rail, not here)
    function renderTopbar(ps, ts) {
        const inc = ps.telemetry.incident;
        const wall = sit.meta.epoch ? player.wallClock(ps.t) : '';
        const mode = ui.recordMode ? 'record' : ui.review ? 'review' : isPast() ? 'past' : 'live';
        const mine = ts.open.filter(o => !o.item.reraise).length;
        const gateOpen = !!ps.gate?.open;
        // P5 plan drift: armed the moment the measured ground truth outran the model.
        const corr = ts.log.find((e) => e.kind === 'correction');
        const drift = !!corr && ps.t >= corr.t - 0.01;
        // G1: airspace deconfliction. Nominal by default; a situation may carry meta.tfr
        // (e.g. an air attack inbound with a lower UAS floor) and the pill says so in amber.
        // Nothing is rendered that the data does not state.
        const tfr = sit.meta.tfr;
        const k = [ui.sit, inc?.value, inc?.level, ps.phase.id, gateOpen, Math.floor(ps.gate?.expires ?? 0), wall, mode, ui.pop, mine, ui.panel, ui.replay, ui.listening, ui.ai?.model ?? '', tfr?.label ?? '', ui.recordMode ? 'rec' : '', ui.bookmark ? `bm${fmtT(ui.bookmark.t)}` : '', drift, ui.study?.state.checkpoint ?? '', ui.study?.state.inReviewContext ? 1 : 0];
        if (!changed('top', k)) {
            if (ui.study)
                updateStudyClocksInPlace();
            return;
        }
        const s = SITUATIONS.find((x) => x.id === ui.sit) ?? { id: ui.sit, sid: 'P5-STUDY', name: 'Trancas 90s Study', sub: 'Simulated coordination study' };
        $('#topbar').innerHTML = `
      <div class="brand">${BRAND}<span>SENTINEL</span></div><div class="vsep"></div>
      <button class="sitbtn" data-act="pop" data-pop="sit" aria-haspopup="menu" aria-expanded="${ui.pop === 'sit'}" title="Incidents"><span><b>${esc(sit.meta.title)} · ${esc(s.name)}</b><small>${esc(s.sid)} · ${esc(sit.meta.coords ?? '')} · ${ui.study ? 'Phase 5 Study (Sim)' : 'Training exercise'}</small></span>${ic('down', 'sm')}</button>
      <button class="posture ${inc?.level ?? 'ok'}" data-act="pop" data-pop="arc" aria-haspopup="dialog" aria-expanded="${ui.pop === 'arc'}" title="Incident journey — what happened, what is pending. The operator follows the incident, not the process.">
        <i class="dot"></i><b>${esc(ps.phase.name)}</b>${drift ? '<span class="gatechip drift" title="Measured spread outran the model — the FT-02 IR pass found the cut early. The draft amendment addresses it.">PLAN DRIFT</span>' : ''}
      </button>

      ${ui.study
            ? (ui.study.state.inReviewContext
                ? `<button class="btn sm primary" data-act="study-view-live">View live (<span data-study-clock="live">${fmtStudyMinSec(ui.study.state.studyT)}</span>)${ic('live', 'xs')}</button>`
                : ui.study.state.checkpoint === 'opening'
                    ? `<button class="chip bmchip" data-act="study-return-review">${ic('timeline', 'xs')}AU-2214 Review · ${fmtStudyMinSec(ui.study.state.savedReview.playheadT)}</button>`
                    : '')
            : ui.recordMode
                ? `<button class="btn sm primary" data-act="return-live" title="P0 breakout live — the S-05 Encinal Canyon incident needs you">${ui.bookmark ? 'Back to S-05 live' : 'Open live incident'}${ic('live', 'xs')}</button>`
                : ui.bookmark
                    ? `<button class="chip bmchip" data-act="resume-record" title="Resume the bookmarked S-04 record review — the live incident stays put">${ic('timeline', 'xs')}${esc(ui.bookmark.label)} · ${fmtT(ui.bookmark.t)}</button>`
                    : ''}
      <div class="grow"></div>
      ${ui.study ? `<button class="btn ghost sm" data-act="pop" data-pop="study-role" title="Inspect Coordinator assignment, permissions & handoff">Coord · Canyon Watch</button>` : ''}
      ${tfr ? `<button class="btn ghost sm" data-act="pop" data-pop="authority" title="${esc(tfr.label)}">Airspace restriction</button>` : ''}
      ${ui.ai?.key ? `<span class="chip working" title="Live model · grounded in the situation, held by the truth guard, never executing">AI · ${esc(ui.ai.model)}</span>` : ''}
      <div class="clock" title="Scene time · wall clock"><span class="live ${mode === 'record' ? 'review' : mode}" ${mode !== 'live' ? `title="Read-only record · the live head is ${fmtT(ui.liveT)} — decisions happen only at live"` : ''}>${mode === 'live' ? 'LIVE' : mode === 'record' ? 'REPLAY' : mode === 'review' ? 'REVIEW' : 'VIEWING'}</span><b ${ui.study ? 'data-study-clock="topbar"' : ''}>${ui.study ? fmtStudyMinSec(ui.study.state.inReviewContext ? ui.study.state.savedReview.playheadT : ui.study.state.studyT) : fmtT(ps.t)}</b><span class="clock-wall">${esc(wall)}</span></div>
      <div class="op" title="${ui.study ? esc(ui.study.state.assignment.seatLabel) : 'Operator on authority'}"><i class="dot done"></i><b>A. Rao</b><span>${ui.study ? 'Coord' : 'Auth'}</span></div>
      ${mode === 'past' ? `<button class="btn sm" data-act="golive">${ic('live', 'xs')}Back to live</button>` : (mode === 'review' && !ui.study) ? `<button class="btn sm" data-act="review" title="Exit after-action review (R)">Exit review (R)</button>` : ''}
      <button class="btn ghost" data-act="pop" data-pop="watch" aria-expanded="${ui.pop === 'watch'}">Watch menu ${ic('down', 'sm')}</button>`;
    }
    // ------------------------------------------------------------------ edge rail (getone.one minimal obsidian capsule):
    // 1. Top: TALON dot-matrix orb  2. Middle: dynamic sub-agents (working/needs only)  3. Bottom: ambient voice mic
    function cutHazardState(ps, ts) {
        const live = engine.getOverlayLayerIds().some((id) => id === 'route-a-cut' || id === 'cut-marker');
        const cutLog = ts.log.find((e) => /Projected cut time elapsed|Rd is cut/i.test(e.title));
        const cutElapsed = !!cutLog;
        const cutAt = cutLog ? fmtT(cutLog.t) : null;
        let projectedCutAt = null;
        for (const e of ts.log)
            for (const ev of e.evidence ?? []) {
                const m = /(?:New|Projected) cut ·\s*(.+)$/.exec(ev.label);
                if (m)
                    projectedCutAt = m[1];
            }
        for (const o of ts.open)
            for (const ev of o.item.evidence ?? []) {
                const m = /(?:New|Projected) cut ·\s*(.+)$/.exec(ev.label);
                if (m)
                    projectedCutAt = m[1];
            }
        const cutLayer = ps.layers.find((l) => l.id === 'cut-marker') ?? ps.layers.find((l) => l.id === 'route-a-cut');
        if (!projectedCutAt && cutLayer?.name) {
            const m = /T\+\d+:\d+/.exec(cutLayer.name);
            if (m)
                projectedCutAt = m[0];
        }
        const corrLog = ts.log.find((e) => e.kind === 'correction');
        const eventT = cutElapsed ? (cutLog?.t ?? ps.t) : (corrLog?.t ?? cutLayer?.since ?? ps.t);
        const eventKey = cutElapsed ? 'route-a-cut-elapsed' : 'route-a-cut-projected';
        const revision = `${cutElapsed ? (cutAt ?? 'elapsed') : (projectedCutAt ?? 'corr')}|${ps.primary ?? 'route-a'}|v${ps.planVersion}|${ps.revisionOutcome}`;
        const label = cutElapsed
            ? 'Route A cut forecast elapsed · ground check pending'
            : `Route A cut projected${projectedCutAt ? ` (${projectedCutAt})` : ''} · unconfirmed`;
        const acked = live && ui.hazardAcks.some((a) => a.runId === ui.runId && a.sitId === ui.sit && a.eventKey === eventKey && a.revision === revision);
        return { live, cutElapsed, cutAt, projectedCutAt, eventT, eventKey, revision, label, acked, pending: live && !acked };
    }
    function renderRail(ts) {
        const mine = ts.open.filter((o) => !o.item.reraise).length;
        const cutPending = cutHazardState(player.getState(), ts).pending;
        const waiting = ui.study ? ui.study.personalBadgeCount() : mine + (cutPending ? 1 : 0);
        const active = ts.agents.filter((a) => a.status === 'working' || a.status === 'needs');
        const orbMood = ui.listening ? 'listening' : ts.mood === 'calm' && active.some((a) => a.status === 'working') ? 'working' : ts.mood;
        const actKey = ui.study ? ui.study.state.activity.map((a) => `${a.specialist}:${a.status}:${a.task}`).join('|') : '';
        const k = [active.map((a) => `${a.id}:${a.status}:${a.line}`), waiting, ui.panel, ui.pop, orbMood, ui.listening, ts.budget.used, ui.micMuted, actKey, ui.study?.state.talonOffline ?? false];
        if (!changed('rail', k))
            return;
        const rail = $('#rail');
        const focused = rail.contains(document.activeElement) ? document.activeElement.dataset.act : undefined;
        const studyDots = ui.study
            ? `<button class="statuspill study-activity-dots" data-act="study-open-activity" aria-expanded="${ui.studyActivityOpen}" aria-label="TALON activity (5 capabilities) — ${waiting} personal obligations" title="Inspect TALON Activity (Recon, Spread, Egress, Dispatch, Notify)">
          ${ui.study.state.activity.map((a) => `<span class="adot" data-tip="${esc(a.label)} · ${esc(a.status)}|${esc(a.task)}"><i class="dot ${a.status === 'working' ? 'working' : a.status === 'waiting-human' ? 'needs' : a.status === 'blocked' ? 'blocked' : a.status === 'done' ? 'done' : 'quiet'}"></i></span>`).join('')}
        </button>`
            : (active.length ? `<button class="statuspill" data-act="pop" data-pop="agents" aria-haspopup="menu" aria-expanded="${ui.pop === 'agents'}" aria-label="TALON agents — ${waiting ? `${waiting} need${waiting > 1 ? '' : 's'} you` : 'working'}">
        ${active.map((a) => `<span class="adot" data-tip="${esc(a.name)} · ${a.status === 'needs' ? 'needs you' : a.status}|${esc(a.line)}"><i class="dot ${a.status}"></i></span>`).join('')}
      </button>` : '');
        rail.innerHTML = `
      <button class="rbtn face${waiting ? ' attn' : ''}" data-act="panel" aria-pressed="${ui.panel}" aria-expanded="${ui.panel}" aria-controls="panel" aria-label="TALON chat (T)${waiting ? ` — ${waiting} unresolved personal obligations` : ''}" data-tip="TALON|thread · log · review (T)">${mascot(orbMood)}${waiting ? `<span class="badge">${waiting}</span>` : ''}${!ui.panel && !ui.study ? `<span class="pips" aria-hidden="true">${Array.from({ length: ts.budget.max }, (_, i) => `<i class="${i < ts.budget.used ? 'on' : ''}"></i>`).join('')}</span>` : ''}</button>
      ${studyDots}
      <button class="rbtn mic${ui.micMuted && !ui.listening ? ' muted' : ''}" data-act="mic" aria-pressed="${ui.listening}" aria-label="${ui.micMuted ? 'Mic muted — click to put TALON on the net' : ui.listening ? 'Transmitting — TALON ducked' : 'TALON on the net — click to mute, V to transmit'}" data-tip="${ui.listening ? 'Transmitting|TALON ducked' : ui.micMuted ? 'Mic muted|[M] or click to un-mute' : 'On the net|click to mute · V to transmit'}">${ic('mic')}</button>`;
        if (focused)
            (rail.querySelector(`[data-act="${focused}"]`) ?? rail.querySelector('.face'))?.focus({ preventScroll: true });
    }
    // ------------------------------------------------------------------ TALON chat (the persistent right dock — the map's inset follows it)
    function renderChat(ps, ts) {
        const dr = $('#panel');
        // The dock is persistent: never hidden, only collapsed to its face tab (.shut).
        dr.hidden = false;
        dr.classList.toggle('shut', !ui.panel);
        // G3: PTT interrupt lockout — violet, near the composer, while the mic is hot.
        const ptt = $('#ptt');
        if (ptt)
            ptt.hidden = !ui.listening;
        const mine = ts.open.filter((o) => !o.item.reraise);
        // The derived road-cut card is a real pending item the operator must ACK — count it,
        // or the dock says "nothing needs you" under a red alert card (critique 2026-11-11).
        const cutPending = cutHazardState(ps, ts).pending;
        const waiting = mine.length + (cutPending ? 1 : 0);
        const folded = ui.panel && (ui.tab === 'review' || (!isWideSplit() && (ui.tab !== 'now' || ui.threadExpanded)));
        const wideCap = innerWidth >= 1680;
        const head = [ts.mood, ui.listening, waiting, ts.agents.filter((a) => a.status === 'working').length, ts.budget, ui.tab, ui.hoverEv ? 1 : 0, ui.review, ui.panel, folded, ui.wideSplit, wideCap];
        if (changed('phead', head)) {
            const working = ts.agents.filter((a) => a.status === 'working').length;
            const orbMood = ui.listening ? 'listening' : ts.mood === 'calm' && working ? 'working' : ts.mood;
            const line = ui.review ? 'After-action review · read-only' : waiting ? `${waiting} need${waiting > 1 ? '' : 's'} you` : working ? `${working} agent${working > 1 ? 's' : ''} working · nothing needs you` : 'Watching · nothing needs you';
            $('#phead').innerHTML = `${mascot(orbMood, 'talonFaceMain')}
        <div><h1>TALON</h1><div class="line">${waiting ? '<i class="dot needs"></i>' : working ? '<i class="dot working"></i>' : '<i class="dot done"></i>'}${esc(line)}${cadenceHtml(ts.mood, ui.listening)}</div></div>
        <div class="budget" title="Interrupt budget: at most ${ts.budget.max} per ${ts.budget.windowMin} min (ISA-18.2). Over budget, TALON holds an interrupt to an ask and logs it. Life-safety interrupts are exempt and always come through."><div class="pips">${Array.from({ length: ts.budget.max }, (_, i) => `<i class="${i < ts.budget.used ? 'on' : ''}"></i>`).join('')}</div><small>Interrupts ${ts.budget.used}/${ts.budget.max} · ${ts.budget.windowMin} min</small></div>
        <button class="btn icon sm ghost pheadtoggle" data-act="panel" aria-expanded="${ui.panel}" aria-label="${ui.panel ? 'Collapse TALON panel' : 'Expand TALON panel'} (T)" title="${ui.panel ? 'Collapse' : 'Expand'} (T)">${ic(ui.panel ? 'down' : 'up', 'sm')}</button>`;
            $('#ptabs').innerHTML = `<div class="ptab-group" role="tablist" aria-label="TALON views">${['now', 'log', 'review'].map((t) => {
                const label = t === 'now' ? 'Thread' : t === 'log' ? 'Log' : ui.review ? 'Review' : 'Summary';
                const tip = t === 'review' && !ui.review ? ' title="Live incident summary &amp; evidence export (read-only)"' : '';
                return `<button role="tab" aria-selected="${ui.tab === t}" data-act="tab" data-tab="${t}"${tip}>${label}</button>`;
            }).join('')}</div>${wideCap ? `<button type="button" class="ptab-split" data-act="widesplit" aria-pressed="${ui.wideSplit}" title="Split cards beside conversation on wide displays">Pin dual</button>` : ''}`;
        }
        const cardsEl = $('#cards');
        cardsEl.hidden = folded;
        renderUrgentStrip(ps, ts, mine, cutPending, folded);
        const decidingNow = ui.panel && ui.tab === 'now' && !ui.threadExpanded && mine.length > 0;
        const suggestEl = $('#suggest');
        if (suggestEl)
            suggestEl.hidden = decidingNow && !ui.suggestOpen;
        const suggestBtn = $('#composer [data-act="suggest-toggle"]');
        if (suggestBtn) {
            suggestBtn.hidden = !decidingNow;
            suggestBtn.setAttribute('aria-expanded', String(decidingNow ? ui.suggestOpen : true));
        }
        // The header is cheap and always rendered (the chat card keeps its identity when closed);
        // the body only renders while open.
        if (!ui.panel)
            return;
        $('#talonFaceMain')?.setAttribute('data-gaze', ui.hoverEv ? 'map' : '');
        if (ui.tab === 'now')
            renderNow(ps, ts);
        else if (ui.tab === 'log')
            renderLog(ts);
        else
            renderReview(ps);
        $('#composer').hidden = ui.tab === 'review';
        const basis = ui.ai?.key ? `replies by ${ui.ai.model} · grounded, truth-guarded, never executing` : 'replies are scripted in this prototype';
        const b = $('#aiBasis');
        if (b && b.textContent !== basis)
            b.textContent = basis;
    }
    function renderUrgentStrip(ps, ts, mine, cutPending, folded) {
        const strip = $('#urgentStrip');
        if (!strip)
            return;
        if (ui.study) {
            const activeEditingOrTx = ui.listening || !!document.activeElement?.closest('#cmd, #studyPrivateNote, #studyCollisionNote, #dissentText');
            const msKey = studyMilestoneKey(ui.study);
            const badge = ui.study.personalBadgeCount();
            if (!changed('ustrip', [ui.panel, msKey, badge, activeEditingOrTx ? 1 : 0])) {
                updateStudyClocksInPlace();
                return;
            }
            const studyHtml = renderStudyUrgentStripHtml(ui.study, activeEditingOrTx);
            strip.hidden = !ui.panel || !studyHtml;
            strip.innerHTML = ui.panel ? studyHtml : '';
            return;
        }
        const focus = focusItem(mine);
        const unifiedOpen = ui.panel && !isWideSplit();
        const preemptDeferred = !!(focus && mine[0] && mine[0].item.id !== focus.item.id && (mine[0].item.level === 'interrupt' || mine[0].raisedAt > focus.raisedAt));
        const queued = mine.filter((o) => o !== focus).slice(0, 2);
        const gateVisible = folded && (!!focus || cutPending || mine.length > 0);
        const queueInStrip = unifiedOpen && !folded && queued.length > 0;
        const show = ui.panel && (preemptDeferred || gateVisible || queueInStrip);
        const sk = [show, preemptDeferred, mine[0]?.item.id ?? '', focus?.item.id ?? '', focus?.closesAt ?? 0, folded, ui.tab, ui.threadExpanded, cutPending, queued.map((o) => `${o.item.id}:${o.closesAt}`).join(','), ps.primary ?? '', canDecide(), mine.length];
        if (!changed('ustrip', sk))
            return;
        strip.hidden = !show;
        if (!show)
            return void (strip.innerHTML = '');
        const parts = [];
        if (preemptDeferred && mine[0]) {
            parts.push(`<div class="ustrip-alert" role="alert"><i class="dot critical"></i><div class="ustrip-msg"><b>URGENT · ${esc(talon.text(mine[0].item.title, ps.t))}</b><small>Current [1-3] choice stays locked until you switch or respond</small></div><button type="button" class="btn sm primary" data-act="focusurgent" data-item="${mine[0].item.id}">Focus alert</button></div>`);
        }
        if (gateVisible) {
            const label = focus ? talon.text(focus.item.title, ps.t) : cutPending ? 'Route A projection alert' : 'Pending decision';
            const routeTag = focus?.item.compare ? ` · ${ps.primary === 'route-b' ? 'Route B' : 'Route A'} selected` : '';
            const until = focus ? (Number.isFinite(focus.closesAt) ? focus.closesAt : focus.expiresAt ?? 0) : 0;
            parts.push(`<div class="ustrip-gate"><i class="dot ${focus?.item.level === 'interrupt' || cutPending ? 'critical' : 'needs'}"></i><div class="ustrip-msg"><b>${esc(label)}${esc(routeTag)}</b>${until ? `<span class="countdown" data-until="${until}"></span>` : ''}${mine.length > 1 ? `<small>+${mine.length - 1} more waiting</small>` : ''}</div><button type="button" class="btn sm" data-act="focusgate">Focus decision</button></div>`);
        }
        if (queueInStrip) {
            const locked = mine[0].item.level === 'interrupt';
            const dead = locked || !canDecide();
            parts.push(`<div class="ustrip-queue"><div class="ustrip-qhead"><span class="caps">Waiting · ${mine.length - 1}</span>${locked ? `<span class="caps" style="color:var(--critical);letter-spacing:.04em">Locked by P0</span>` : ''}</div><div class="ustrip-qrows">${queued.map((o, i) => `<button type="button" class="row ustrip-q" data-act="promote" data-item="${o.item.id}" ${dead ? 'disabled' : ''} aria-label="Bring ${esc(talon.text(o.item.title, ps.t))} to the focus card"><i class="dot needs"></i><span class="uq-title"><b>${esc(talon.text(o.item.title, ps.t))}</b></span><span class="countdown" data-until="${Number.isFinite(o.closesAt) ? o.closesAt : o.expiresAt ?? 0}"></span><span class="kbd" aria-hidden="true">Alt+${i + 1}</span></button>`).join('')}</div></div>`);
        }
        strip.innerHTML = parts.join('');
    }
    function confBars(c) {
        const n = c === 'high' ? 3 : c === 'moderate' ? 2 : c === 'low' ? 1 : 0;
        return n ? `<span class="conf" title="Confidence: ${c}">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}<span>${c}</span></span>` : '';
    }
    function evChips(ev, scope = '') {
        if (!ev?.length)
            return '';
        const t = player?.getTime?.() ?? 0;
        return `<div class="evid" aria-label="Evidence on the map">${ev.map((e, i) => `<button class="chip talon" data-ev="${scope}|${i}" data-act="evfocus">${esc(talon.text(e.label, t))}</button>`).join('')}</div>`;
    }
    /** F2 + P0 safety: which open item holds the focus card. While the operator is actively
     *  typing, writing dissent, or comparing routes, keep the active [1-3] card locked so
     *  an incoming item cannot silently change what a hotkey executes. */
    function focusItem(mine) {
        if (!mine.length) {
            ui.lockedFocusId = null;
            return null;
        }
        if (ui.lockedFocusId && mine.some((o) => o.item.id === ui.lockedFocusId) && isResponding()) {
            return mine.find((o) => o.item.id === ui.lockedFocusId);
        }
        const pick = (mine[0].item.level !== 'interrupt' && mine.some((o) => o.item.id === ui.cardFocus))
            ? mine.find((o) => o.item.id === ui.cardFocus)
            : mine[0];
        ui.lockedFocusId = pick.item.id;
        return pick;
    }
    /** G4: lead with exact minute delta and both forecast timestamps beside the changed estimate. */
    function correctionDetail(it) {
        const eOld = (it.evidence ?? []).find((e) => /Earlier/i.test(e.label));
        const eNew = (it.evidence ?? []).find((e) => /New cut/i.test(e.label));
        const mOld = eOld ? /T\+?(\d{1,2}):(\d{2})/.exec(eOld.label) : null;
        const mNew = eNew ? /T\+?(\d{1,2}):(\d{2})/.exec(eNew.label) : null;
        if (mOld && mNew) {
            const mo = Number(mOld[1]) * 60 + Number(mOld[2]);
            const mn = Number(mNew[1]) * 60 + Number(mNew[2]);
            const d = Math.max(1, mo - mn);
            return {
                headline: `Road impact projected ${d} min earlier`,
                times: `Earlier T+${mOld[1]}:${mOld[2]} → Revised T+${mNew[1]}:${mNew[2]}`,
            };
        }
        return {
            headline: it.metric?.errorMin ? `Road impact projected ${it.metric.errorMin} min earlier` : 'Road impact projection revised',
            times: null,
        };
    }
    /** F1: the compact issued banner for the most recent statutory answer still inside its
     *  acknowledgement window. Derived from talon.issuedState — never stored — so scrubbing
     *  back past the answer un-issues it exactly. */
    function issuedCard(ps) {
        const GRACE = 0.25; // scene-minutes the banner stands down after public issuance
        let best = null;
        const items = [...talon.script.items];
        for (const d of player.getDecisions(ps.t)) {
            if (d.kind === 'answer' && d.item.startsWith('op_draft_')) {
                const dyn = talon.item(d.item);
                if (dyn)
                    items.push(dyn);
            }
        }
        for (const it of items) {
            if ((it.kind !== 'ask' && it.kind !== 'proposal') || it.reraise)
                continue;
            const s = talon.issuedState(it.id, ps.t);
            if (!s)
                continue;
            const tail = Math.max(s.ackAt ?? s.at + 0.5, s.issuedAt ?? 0);
            if (ps.t > tail + GRACE)
                continue;
            if (!best || s.at > best.s.at)
                best = { s, resolved: s.ackOccurred, pubIssued: s.issuedOccurred };
        }
        if (!best)
            return '';
        const { s, resolved, pubIssued } = best;
        const routeTag = s.hasRoutes ? (s.route === 'route-b' ? 'Route B' : s.route === 'route-a' ? 'Route A' : (s.route ?? '')) : '';
        const cleanLabel = s.label.replace(/\?$/, '');
        const verTag = s.hasRoutes ? `P-1 v${s.version ?? 1}${routeTag ? ` · ${routeTag}` : ''}` : cleanLabel;
        const headline = s.hasRoutes
            ? (pubIssued ? `Public alert issued · ${verTag}` : resolved ? `Agency receipt confirmed · ${verTag}` : `Local authorization · ${verTag}`)
            : (pubIssued ? `CAD report sent · ${verTag}` : resolved ? `Agency receipt confirmed · ${verTag}` : `Local authorization · ${verTag}`);
        const status = pubIssued
            ? `<span class="chip ok" title="Closed loop: receiving authority acknowledged and ${s.hasRoutes ? 'public alert issued' : 'report dispatched'}">✓ ${esc(s.by)} · ${s.hasRoutes ? 'Public alert issued' : 'Report sent'}</span>`
            : resolved
                ? `<span class="chip ok" title="Closed loop (ADR-3): the receiving authority confirmed receipt on the record">✓ ${esc(s.by)} received request</span>`
                : s.ackAt !== null
                    ? `<span class="ackcount" data-ack-at="${s.ackAt}" style="font:var(--fw-semibold) var(--fs-caption)/1 var(--font-mono);font-variant-numeric:tabular-nums;color:var(--needs);letter-spacing:.02em" title="Local authorization recorded — awaiting receiving authority receipt · scene time"></span>`
                    : `<span class="caps" style="font-size:var(--fs-micro)" title="The requisition is on the record; awaiting receipt (${s.hasRoutes ? 'no public alert sent without receipt' : 'awaiting confirmation'})">awaiting receipt${s.hasRoutes ? ' · no alert sent' : ''}</span>`;
        return `<article class="card issued" aria-live="polite" style="border-color:color-mix(in srgb, ${pubIssued || resolved ? 'var(--done)' : 'var(--needs)'} 35%, var(--border))">
      <div class="meta"><i class="dot ${pubIssued || resolved ? 'done' : 'needs'}"></i><span class="caps">Request → ${esc(s.by)}</span><span class="grow"></span>${status}</div>
      <h2>${esc(headline)}</h2></article>`;
    }
    function renderGate(it, ps, decide, coaShut) {
        let compare = '';
        if (it.compare) {
            const prim = ps.primary;
            const rows = it.compare.rows;
            const isEvac = it.compare.cols.some((c) => !!c.route);
            let diffNote = '';
            if (isEvac && it.compare.cols.length === 2 && rows.length >= 2) {
                const cA = parseInt(rows[0].values[0] ?? '', 10);
                const cB = parseInt(rows[0].values[1] ?? '', 10);
                const hA = parseInt(rows[1].values[0] ?? '', 10);
                const hB = parseInt(rows[1].values[1] ?? '', 10);
                if (Number.isFinite(cA) && Number.isFinite(cB) && Number.isFinite(hA) && Number.isFinite(hB)) {
                    const dm = Math.abs(cB - cA);
                    const dh = Math.abs(hA - hB);
                    diffNote = prim === 'route-b'
                        ? `B adds ${dm} modeled min and routes ${dh} fewer homes through the hairpin.`
                        : `A saves ${dm} modeled min; B routes ${dh} fewer homes through the hairpin.`;
                }
            }
            const briefRows = isEvac ? it.compare.cols.map((c, idx) => {
                const rec = !!c.recommended;
                const sel = prim === c.route;
                const r0 = rows[0]?.values[idx] ?? '–';
                const r1 = rows[1]?.values[idx] ?? '';
                const name = c.route === 'route-b' ? 'Route B split' : 'Route A south';
                return `<div class="coa-brief-row${sel ? ' sel' : ''}">
          <span class="cb-name">${esc(name)}</span>
          <span class="cb-stat">${esc(r0)} clear</span>
          <span class="cb-stat">${esc(r1.replace(' homes', ' hairpin'))}</span>
          <span class="cb-badges">${rec ? '<span class="coa-badge best" title="Model recommendation">REC</span>' : ''}${sel ? '<span class="coa-badge sel" title="Currently selected route">SEL</span>' : ''}</span>
        </div>`;
            }).join('') : '';
            const tiles = it.compare.cols.map((c, idx) => {
                const rec = !!c.recommended;
                const r0 = rows[0]?.values[idx] ?? '–';
                const r1 = rows[1]?.values[idx] ?? '';
                const bigLabel = isEvac ? 'to clear' : (rows[0]?.label.toLowerCase() ?? '');
                const subLeft = r1;
                const shortSub = c.sub ? c.sub.replace(/^All south to\s+/i, '').replace(/^Upper canyon\s+/i, '') : '';
                const sel = prim === c.route;
                return `<button type="button" class="coa-tile hd${rec ? ' rec' : ''}" data-act="coa" data-route="${c.route ?? ''}" aria-pressed="${sel}" ${decide ? '' : 'disabled'}>
          <div class="coa-top"><b>${esc(c.label)}${shortSub ? ` · ${esc(shortSub)}` : ''}</b><span class="coa-badges">${rec ? '<span class="coa-badge best">REC</span>' : ''}${sel ? '<span class="coa-badge sel">SELECTED</span>' : (!rec ? '<span class="coa-badge alt">ALT</span>' : '')}</span></div>
          <div class="coa-big">${esc(r0)} <small>${esc(bigLabel)}</small></div>
          <div class="coa-sub">${esc(subLeft)}</div>
        </button>`;
            }).join('');
            const detailRows = isEvac ? rows.slice(2) : rows.slice(2);
            compare = `${briefRows ? `<div class="coa-brief">${briefRows}${diffNote ? `<div class="coa-diff">${esc(diffNote)}</div>` : ''}</div>` : ''}
      <button class="coa-tog" data-act="coatog" data-item="${it.id}" aria-expanded="${coaShut ? 'false' : 'true'}"><span>${coaShut ? 'Compare courses of action · horizons' : 'Hide COA table'}</span>${ic(coaShut ? 'down' : 'up', 'xs')}</button>
      <div class="coa" role="group" aria-label="Courses of action">${timeLensHtml(ps)}<div class="coa-visual">${tiles}</div>${detailRows.map((r) => `<div class="rl">${esc(r.label)}</div>${r.values.map((v, i) => `<div class="v${r.best === i ? ' best' : ''}">${esc(v)}</div>`).join('')}`).join('')}</div>`;
        }
        const g = it.gate;
        if (!g)
            return { compare, gate: '' };
        const gate = `<section class="gate" aria-label="${esc(g.label)}">
      ${g.reach ? `<strong class="stakes">${esc(g.reach)}</strong>` : ''}
      ${g.reqs || g.owns ? `<div class="gate-auth">${g.reqs ? `<span class="gate-auth-line req"><b>Request</b> · ${esc(g.reqs)}</span>` : ''}${g.owns ? `<span class="gate-auth-line owned"><b>Local on approval</b> · ${esc(g.owns)}</span>` : ''}</div>` : ''}
      ${g.fragility ? `<span class="fragility">Assumption · ${esc(g.fragility)}</span>` : ''}
      <span class="lapse">On expiry · ${esc(g.onExpire ?? 'Nothing is sent.')}</span>
    </section>`;
        return { compare, gate };
    }
    function focusCard(o, ps, dSince = []) {
        const it = o.item;
        const t = ps.t;
        const decide = canDecide();
        const crit = it.level === 'interrupt';
        const agent = talon.agentName(it.agent);
        let opts = it.options ?? [];
        const draftNow = ui.dissent?.item === it.id ? it.options?.find((x) => x.id === ui.dissent.option) : null;
        let coaShut = false;
        if (it.compare) {
            const coaDefaultShut = true;
            coaShut = draftNow ? true : (ui.coaToggled.has(it.id) ? !coaDefaultShut : coaDefaultShut);
            opts = opts.filter((x) => !x.toggle);
        }
        const { compare, gate } = renderGate(it, ps, decide, coaShut);
        const corr = it.kind === 'correction' ? correctionDetail(it) : null;
        const modMeaBtn = it.kind === 'correction' && canDecide() ? `<button class="chip modmea" data-act="modmea" aria-pressed="${ui.modMea}" title="Light both projections on the map: the superseded model (MOD) against the measured cut (MEA)">${ic('timeline', 'xs')}Compare on map · MOD vs MEA</button>` : '';
        const recRoute = talon.recommendedRoute(it);
        const options = draftNow
            ? `<div class="dissent"><div><b>You're declining TALON's recommendation.</b><br><span style="color:var(--text-2)">Both positions go on the record verbatim: TALON's reasons and your words. A later re-raise can only cite new evidence, and goes to the Regional Duty Supervisor.</span></div>
          <div class="dchips" role="group" aria-label="Doctrinal reason chips">${DISSENT_CHIPS.map(([, text]) => `<button type="button" class="chip dchip" data-act="dissent-chip" data-text="${esc(text)}" title="Insert this reason">${esc(text)}</button>`).join('')}</div>
          <textarea id="dissentText" placeholder="Your reason, in your words (optional)" aria-label="Your reason"></textarea>
          <div class="row"><button class="btn ghost sm" data-act="dissent-cancel">Cancel</button><button class="btn primary sm" data-act="dissent-ok">Record: ${esc(draftNow.label)}</button></div></div>`
            : opts.length
                ? `<div class="opts" role="group" aria-label="Your options">${opts.map((x, i) => {
                    const optIsRec = !!x.recommended && (!recRoute || ps.primary === recRoute);
                    const optTag = optIsRec ? 'Model rec' : (x.effect?.kind === 'authorize' && recRoute && ps.primary !== recRoute ? 'Selected' : '');
                    return `<button class="opt${optIsRec ? ' rec' : ''}${x.effect?.kind === 'authorize' || x.effect?.kind === 'approve' ? ' act-commit' : x.effect?.kind === 'reject' || x.id === 'reject' ? ' act-decline' : ''}" data-act="answer" data-item="${it.id}" data-opt="${x.id}" ${decide ? '' : `disabled title="${ui.review ? 'Review is read-only' : 'Switch back to Live to decide'}"`}><span class="k">${i + 1}</span><b>${esc(talon.text(x.label, t))}</b><span class="tag">${optTag}</span></button>`;
                }).join('')}</div>${decide ? '' : `<span class="caps disabled-why" style="text-transform:none;letter-spacing:0">${ui.review ? 'Read-only review: return to Live to act.' : 'Viewing history: return to Live to act.'}</span>`}`
                : `<span class="caps" style="text-transform:none;letter-spacing:0">Reported for awareness — no action requested. It is on the record.</span>`;
        const rawWhyCached = ui.whyCache.get(it.id);
        const whyCached = rawWhyCached && (!rawWhyCached.routeAtSend || !it.compare || rawWhyCached.routeAtSend === ps.primary) ? rawWhyCached : undefined;
        const whyHtml = whyCached
            ? `<div class="basis why-drawer"><span class="caps" style="color:var(--talon-ink)">Why · ${esc(whyCached.title)} (${fmtT(whyCached.raisedAt)})</span><ul>${whyCached.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></div>`
            : '';
        const kindLabel = it.milestone ? `${it.milestone} · ${it.kind === 'proposal' ? 'Proposed' : 'Needs you'}` : `${agent} · ${it.kind === 'proposal' ? 'Proposed' : 'Needs you'}`;
        const hasDue = o.expiresAt !== null || Number.isFinite(o.closesAt);
        const dueHtml = hasDue ? `<span class="due-slot"><span class="due-prefix">Due in </span><span class="countdown${crit ? ' stakes' : ''}" data-fmt="raw" data-until="${Number.isFinite(o.closesAt) ? o.closesAt : o.expiresAt}" data-from="${o.raisedAt}" title="Closes at ${fmtT(o.closesAt)} (scene time)"></span></span>` : '';
        return `<article class="card ${crit ? 'critical' : 'needs'}${coaShut ? ' coa-shut' : ''}"${crit ? ' role="alert" aria-live="assertive"' : ' aria-live="polite"'}>
      <div class="meta"><i class="dot ${crit ? 'critical' : 'needs'}"></i><span class="caps"><span class="mono" title="Entered the record at ${fmtT(o.raisedAt)} (scene time)">${fmtT(o.raisedAt)}</span> · ${esc(kindLabel)}</span><span class="grow"></span>${dueHtml}</div>
      <h2>${corr ? esc(corr.headline) : esc(talon.text(it.title, t))}</h2>
      ${corr ? `<div class="rev-lead">${corr.times ? `<span class="mono" style="color:var(--text-1);font-weight:var(--fw-semibold)">${esc(corr.times)}</span> · ` : ''}<span class="prov measured"${provTitle('measured')}>mea</span> FT-02 IR pass · ground check pending · superseded projection ghosted <span class="prov modeled"${provTitle('modeled')}>mod</span></div>${modMeaBtn}` : ''}
      ${dSince.length && Number(o.item.at) > ui.lastDecisionT + 0.01 ? `<div class="since" title="What changed on the incident since you last decided — working-memory anchor">Δ since your last decision (${fmtT(ui.lastDecisionT)}): ${dSince.map((e) => esc(e.title)).join(' · ')}</div>` : ''}
      ${it.body && !corr ? `<p>${esc(talon.text(it.body, t))}</p>` : ''}
      ${compare}
      ${gate}
      <div class="basis-group">
        ${evChips(it.evidence, it.id)}
        <div class="basis">${it.authority === 'operator' ? '<span class="auth operator">Waits for you</span>' : ''}${confBars(it.confidence)}${it.basis ? `<span>${esc(it.basis)}</span>` : ''}</div>
        <div class="basis basis-acts"><button class="btn ghost sm" data-act="why" data-item="${it.id}">Why?</button>${it.evidence?.some((e) => e.point || e.unit) ? `<button class="btn ghost sm" data-act="showmap" data-item="${it.id}">Show on map</button>` : ''}</div>
      </div>
      ${whyHtml}
      ${options}
    </article>`;
    }
    function reraiseCard(o, ts) {
        const it = o.item;
        const d = ts.dissents.find((x) => x.itemId === it.reraise.of);
        return `<article class="card routed"><div class="meta"><i class="dot working"></i><span class="caps">Re-raised · routed to ${esc(it.reraise.to)}</span></div>
      <h2>${esc(it.title)}</h2><p>${esc(it.body ?? '')}</p>
      <div><span class="caps">New evidence only</span><ul style="margin:6px 0 0;padding-left:16px;color:var(--text-2);font-size:var(--fs-caption)">${it.reraise.newEvidence.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>
      ${d ? dissentRecord(d) : ''}
      <span class="caps" style="text-transform:none;letter-spacing:0">You are copied. Awaiting the ${esc(it.reraise.to)}'s ruling.</span></article>`;
    }
    function dissentRecord(d) {
        return `<div class="record"><div><span class="caps">TALON recommended</span><b>${esc(d.talon.position)}</b><ul>${d.talon.reasons.slice(0, 3).map((r) => `<li>${esc(r)}</li>`).join('')}</ul></div><div><span class="caps">Operator chose · ${fmtT(d.t)}</span><b>${esc(d.operator.position)}</b>${d.operator.words ? `<span class="quote">“${esc(d.operator.words)}”</span>` : '<span>No reason given</span>'}${d.reraised ? `<span>Re-raised to ${esc(d.reraised.to)}${d.reraised.ruling ? ` · ruled: ${esc(d.reraised.ruling)}` : ''}</span>` : ''}</div></div>`;
    }
    function entryHtml(e) {
        const who = e.who === 'operator' ? 'You' : e.who === 'autopilot' ? 'Exercise autopilot' : e.who === 'crew' ? esc(e.to ?? 'Crew') : e.who === 'system' ? esc(e.decider ?? 'System') : esc(talon.agentName(e.agent));
        if (e.kind === 'message' && e.who === 'operator')
            return `<div class="entry operator"><time>${fmtT(e.t)}</time><div class="bubble">${esc(e.title)}</div></div>`;
        const auth = e.authority === 'standing' ? `<span class="auth standing" title="${esc(e.standing ?? '')}">${esc(e.standing ?? 'Standing order')}</span>` : '';
        const lvl = e.level === 'interrupt' ? ' interrupt' : '';
        const tab = e.kind === 'answer' ? ' tab-done' : e.kind === 'correction' ? ' tab-talon' : e.level === 'interrupt' || e.kind === 'expired' ? ' tab-needs' : '';
        const decided = e.kind === 'answer' ? `<span class="chip ${e.who === 'operator' ? 'ok' : ''}" style="height:18px">${e.who === 'operator' ? 'Decision' : e.who === 'autopilot' ? 'Harness' : 'Ruling'}</span>` : e.kind === 'ack' ? `<span class="chip ok" style="height:18px" title="The receiving authority confirmed receipt — the escalation is not dangling">ack</span>` : '';
        // G4: the T+89 epistemic revision names its delta, both timestamps and both provenances cleanly.
        const corr = e.kind === 'correction' ? talon.item(e.itemId ?? '') : null;
        const revDetail = corr ? correctionDetail(corr) : null;
        const rev = revDetail ? `<div class="stakes" style="${STAKES_STYLE};margin:2px 0">${esc(revDetail.headline)}</div><div class="body">${revDetail.times ? `${esc(revDetail.times)} · ` : ''}<span class="prov measured"${provTitle('measured')}>mea</span> FT-02 IR pass · superseded projection ghosted <span class="prov modeled"${provTitle('modeled')}>mod</span></div>` : '';
        return `<div class="entry${lvl}${tab}"><time>${fmtT(e.t)}</time><div><div class="who"><b>${who}</b>${e.kind === 'expired' ? '<span class="chip needs" style="height:18px">lapsed</span>' : ''}${decided}</div>${e.kind === 'correction' ? `<div class="title">${esc(e.title)}</div><button class="chip modmea" data-act="modmea" aria-pressed="${ui.modMea}" title="Light both projections on the map: the superseded model (MOD) against the measured cut (MEA)">${ic('timeline', 'xs')}Compare on map · MOD vs MEA</button>` : e.evidence?.length ? `<button class="title linkish" data-act="evfocus" data-ev="e:${e.id}" title="Show on the map — the map is the reply">${esc(e.title)}</button>` : `<div class="title">${esc(e.title)}</div>`}${rev}${e.body && e.kind !== 'answer' ? `<div class="body">${esc(e.body)}</div>` : e.kind === 'answer' && e.body ? `<div class="body">${esc(e.body)}</div>` : ''}${e.bullets ? `<ul>${e.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}${auth || e.evidence?.length ? `<div class="foot">${auth}${evChips(e.evidence, `e:${e.id}`)}</div>` : ''}</div></div>`;
    }
    function renderNow(ps, ts) {
        if (ui.study && ui.studyActivityOpen) {
            const actK = ['study-act', ui.study.state.activity.map((a) => `${a.specialist}:${a.status}:${a.task}`).join('|'), ui.study.state.omittedCues.length];
            if (!changed('now', actK))
                return;
            const body = $('#pbody');
            body.innerHTML = renderStudyActivityHtml(ui.study);
            body.scrollTop = 0;
            return;
        }
        const mine = ts.open.filter((o) => !o.item.reraise);
        const routed = ts.open.filter((o) => o.item.reraise);
        const cutPending = cutHazardState(ps, ts).pending;
        const feed = ts.feed.filter((e) => !(e.kind === 'ask' || e.kind === 'proposal') || !ts.open.some((o) => o.item.id === e.itemId));
        const unified = ui.panel && !isWideSplit();
        const compact = unified && !ui.threadExpanded && (mine.length > 0 || cutPending);
        const k = ['now', mine.map((o) => o.item.id), routed.map((o) => o.item.id), cutPending, feed.map((e) => e.id), ps.primary, ps.planVersion, canDecide(), ts.agents.map((a) => a.status + a.line), ts.handled, Math.floor(ps.t * 2), ui.modMea, ui.threadExpanded, unified];
        if (!changed('now', k))
            return;
        const body = $('#pbody');
        let html = '';
        if (!mine.length && !routed.length && !cutPending) {
            html += `<div class="quiet">${mascot('calm')}<div><b>Nothing needs you.</b>${ts.handled ? `${ts.handled} thing${ts.handled > 1 ? 's' : ''} handled under standing orders since your last decision.` : 'TALON is watching the sensors and will ask when it matters.'}</div></div>`;
        }
        else if (!unified && !mine.length && !routed.length && cutPending) {
            html += `<div class="quiet" style="border-style:solid;border-color:color-mix(in srgb, var(--needs) 45%, var(--border))"><i class="dot critical"></i><div><b>Route A cut alert open on map.</b>Review and acknowledge the primary egress status card.</div></div>`;
        }
        html += routed.map((o) => reraiseCard(o, ts)).join('');
        const working = ts.agents.filter((a) => a.status === 'working');
        if (working.length)
            html += `<div><span class="caps">Working now</span><div class="working-rows">${working.map((a) => `<div class="wrow"><i class="dot working"></i><b>${esc(a.name)}</b><span title="${esc(a.line)}">${esc(a.line)}</span></div>`).join('')}</div></div>`;
        // Newest first: in compact decision-first mode show latest 2 turns below a hairline seam + expand control.
        const limit = compact ? 2 : 40;
        const shown = feed.slice(-limit).reverse();
        const toggleBtn = feed.length > 2 && (compact || ui.threadExpanded)
            ? `<button type="button" class="btn ghost sm thread-more" data-act="threadexpand">${ui.threadExpanded ? 'Back to compact view' : `Show full thread (${feed.length})`}</button>`
            : '';
        html += `<div class="thread-wrap"><div class="thread-head"><span class="caps">Latest</span>${toggleBtn}</div><div class="thread">${shown.map(entryHtml).join('') || '<div class="entry"><time></time><div class="body">TALON posts here when something changes. Quiet otherwise.</div></div>'}</div></div>`;
        body.innerHTML = html;
        body.scrollTop = 0;
    }
    // ------------------------------------------------------------------ decision cards (the interrupt surface — appears only while an item is open)
    // ─── Avionics craft & signature spatial interactions (2026-11-03) ─────────────
    // The tether and the probe are event-driven — hover, engine 'view' and 'time' —
    // with no rAF loop of their own: drawTether writes SVG attributes in place, the
    // elements are built once. Every tag string comes from the live state (no mocks).
    let tetherSrc = null;
    let tetherTarget = null;
    const fieldLayerId = () => player.getState().layers.find((l) => l.group === 'firePerimeter' && /^fire/.test(l.id))?.id ?? null;
    function applyLens() {
        engine.setHorizonFocus(ui.lens || null);
        const fid = fieldLayerId();
        if (ui.lens && fid) {
            brushKey = `lens|${ui.lens}`;
            engine.setLayerEmphasis([fid, 'labels'], 220);
        }
        else if (brushKey.startsWith('lens')) {
            brushKey = '';
            engine.setLayerEmphasis(null, 220);
        }
        keys.delete('cards');
    }
    /** The spread-model acreage series sampled at a scene time — same series the growth chart draws. */
    function growthSeriesAt(g, atT) {
        const known = g.switchAt !== null && atT >= g.switchAt;
        const cur = known && g.b ? g.b : g.a;
        const ts = g.t;
        if (atT <= ts[0])
            return cur[0];
        const lastI = ts.length - 1;
        if (atT >= ts[lastI])
            return cur[lastI];
        let i = 1;
        while (i < lastI && ts[i] < atT)
            i++;
        const f = (atT - ts[i - 1]) / Math.max(1e-6, ts[i] - ts[i - 1]);
        return cur[i - 1] + (cur[i] - cur[i - 1]) * f;
    }
    function lensReadoutHtml(ps) {
        const parts = [];
        const m2 = engine.reachedAreaAt(ui.lens);
        const acres = m2 != null ? m2 / 4046.86 : growth ? growthSeriesAt(growth, ps.t + ui.lens) : null;
        const risk = structureRisk(ps);
        const homes = risk ? risk.filter((x) => x.t <= ps.t + ui.lens).length : null;
        if (acres != null)
            parts.push(`<span class="prov modeled"${provTitle('modeled')}>mod</span> <b>${acres.toFixed(1)} ac</b>${ui.lens ? ` at +${ui.lens}m` : ' burned'}`);
        if (homes != null)
            parts.push(`<b>${homes}</b> ${homes === 1 ? 'home' : 'homes'} in view`);
        return parts.join('<i class="tl-sep"></i>') || '<span class="tl-empty">Spread model not sized yet</span>';
    }
    function timeLensHtml(ps) {
        const stops = [0, 15, 30, 60];
        return `<div class="time-lens" role="group" aria-label="Counterfactual spread horizons — spread model">
      <div class="tl-stops">${stops.map((s) => `<button type="button" class="tl-stop" data-act="lens" data-min="${s}" aria-pressed="${ui.lens === s ? 'true' : 'false'}" title="${s === 0 ? 'Spread model, burned to date' : `Spread model +${s} min`}">${s === 0 ? 'NOW' : `+${s}M`}</button>`).join('')}</div>
      <div class="tl-read">${lensReadoutHtml(ps)}</div>
    </div>`;
    }
    /** Wind vector rose for the weather cell — bound to the live RAWS reading and gust text. */
    function windRose(dir, gustKt) {
        const rad = (a) => (a * Math.PI) / 180;
        const P = (a, r) => `${(18 + r * Math.sin(rad(a))).toFixed(1)},${(18 - r * Math.cos(rad(a))).toFixed(1)}`;
        const line = (a, r1, r2) => {
            const [x1, y1] = P(a, r1).split(','), [x2, y2] = P(a, r2).split(',');
            return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--text-3)" stroke-width="1"/>`;
        };
        const arc = gustKt > 0 ? `<path d="M ${P(dir - 26, 16.6)} A 16.6 16.6 0 0 1 ${P(dir + 26, 16.6)}" fill="none" stroke="var(--needs)" stroke-width="2" stroke-linecap="round" opacity=".85"/>` : '';
        return `<svg class="windarrow" viewBox="0 0 36 36" role="img" aria-label="Wind rose, gust flagged">
      <circle cx="18" cy="18" r="14.5" fill="none" stroke="var(--border-strong)"/>
      ${line(0, 14.3, 12.4)}${line(90, 14.3, 13.3)}${line(180, 14.3, 13.3)}${line(270, 14.3, 13.3)}
      ${arc}
      <g transform="rotate(${dir} 18 18)"><path d="M18 11v16M18 11l-3.8 4.8M18 11l3.8 4.8" fill="none" stroke="var(--text-1)" stroke-width="1.7" stroke-linecap="round"/></g>
      <circle cx="18" cy="18" r="1.6" fill="var(--text-2)"/>
    </svg>`;
    }
    /** 4-segment endurance pips for fleet rows — thresholds match the .batt classes. */
    function unitPips(batt) {
        const filled = Math.max(0, Math.min(4, Math.ceil(batt / 25)));
        const cls = batt < 55 ? 'warn' : 'on';
        return `<span class="u-pips" aria-hidden="true" title="Battery ${batt}% — session trail (MEA)">${[0, 1, 2, 3].map((i) => `<i class="${i < filled ? cls : ''}"></i>`).join('')}</span>`;
    }
    /** 5-bar TALON cadence equalizer — panel header only, one instrument, not five. */
    function cadenceHtml(mood, listening) {
        const state = listening ? 'needs' : mood === 'calm' ? 'calm' : mood === 'working' ? 'working' : 'needs';
        return `<span class="cadence" data-state="${state}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>`;
    }
    /** Resolve a hover source to a real map target: evidence chip > COA column > option row > fleet row. */
    function tetherResolve(t) {
        if (!t || ui.pop)
            return null;
        const chip = t.closest('.evid .chip[data-ev]');
        if (chip) {
            const ev = evidenceFor(chip.dataset.ev)[0];
            if (!ev)
                return null;
            const lbl = talon.text(ev.label, player?.getTime?.() ?? 0);
            if (ev.unit)
                return { el: chip, target: { kind: 'unit', id: ev.unit, label: lbl, basis: 'mea', tone: 'done' } };
            if (ev.point)
                return { el: chip, target: { kind: 'point', id: '', point: ev.point, label: lbl, basis: null, tone: 'talon' } };
            if (ev.layers?.length)
                return { el: chip, target: { kind: 'layer', id: ev.layers[0], label: lbl, basis: null, tone: 'talon' } };
            return null;
        }
        const coa = t.closest('.coa button.hd[data-route]');
        if (coa && coa.dataset.route) {
            return { el: coa, target: { kind: 'layer', id: coa.dataset.route, label: (coa.querySelector('b')?.textContent ?? coa.dataset.route).trim(), basis: null, tone: 'needs' } };
        }
        const opt = t.closest('.opt[data-item]');
        if (opt && opt.dataset.item) {
            const ev = talon.item(opt.dataset.item)?.evidence?.find((e) => e.unit || e.point || e.layers?.length);
            if (!ev)
                return null;
            const lbl = talon.text(ev.label, player?.getTime?.() ?? 0);
            if (ev.unit)
                return { el: opt, target: { kind: 'unit', id: ev.unit, label: lbl, basis: 'mea', tone: 'done' } };
            if (ev.point)
                return { el: opt, target: { kind: 'point', id: '', point: ev.point, label: lbl, basis: null, tone: 'talon' } };
            if (ev.layers?.length)
                return { el: opt, target: { kind: 'layer', id: ev.layers[0], label: lbl, basis: null, tone: 'talon' } };
            return null;
        }
        const urow = t.closest('.urow[data-unit]');
        if (urow) {
            const uid = urow.dataset.unit;
            return { el: urow, target: { kind: 'unit', id: uid, label: `${uid}${urow.dataset.batt ? ` · ${urow.dataset.batt}%` : ''}`, basis: 'mea', tone: 'talon' } };
        }
        return null;
    }
    /** Redraw the tether from live state — attribute writes only, no innerHTML. */
    function drawTether() {
        const svg = $('#tetherSvg');
        const g = $('#tetherG');
        if (!svg || !g)
            return;
        let el = tetherSrc;
        let tgt = tetherTarget;
        // A focused lens tethers the horizon strip to the fire model's own anchor.
        if (!el && ui.lens) {
            el = document.querySelector('.time-lens');
            const fid = fieldLayerId();
            if (el && fid)
                tgt = { kind: 'layer', id: fid, label: `+${ui.lens}m isochrone`, basis: null, tone: 'talon' };
        }
        if (!el || !tgt || !document.contains(el)) {
            g.style.display = 'none';
            return;
        }
        const proj = tgt.kind === 'point' && tgt.point ? engine.projectWorld(tgt.point, 6) : engine.projectPoint(tgt.id);
        if (!proj || !proj.visible) {
            g.style.display = 'none';
            return;
        }
        const r = el.getBoundingClientRect();
        if (r.width === 0) {
            g.style.display = 'none';
            return;
        }
        const right = r.left > innerWidth / 2;
        const sx = Math.round(right ? r.left - 6 : r.left + r.width / 2);
        const sy = Math.round(right ? r.top + r.height / 2 : r.top - 6);
        const tx = Math.round(proj.x), ty = Math.round(proj.y);
        const knee = Math.round(sx + (right ? -1 : 1) * Math.min(64, Math.max(24, Math.abs(tx - sx) * 0.3)));
        const d = `M ${sx} ${sy} L ${knee} ${sy} L ${tx} ${ty}`;
        svg.setAttribute('data-tone', tgt.tone);
        g.querySelector('.tether-bg').setAttribute('d', d);
        g.querySelector('.tether-line').setAttribute('d', d);
        const dot = g.querySelector('.tether-dot');
        dot.setAttribute('cx', String(sx));
        dot.setAttribute('cy', String(sy));
        const kneeDot = g.querySelector('.tether-knee');
        kneeDot.setAttribute('cx', String(knee));
        kneeDot.setAttribute('cy', String(sy));
        g.querySelector('#tetherRet').setAttribute('transform', `translate(${tx} ${ty})`);
        const tag = g.querySelector('#tetherTag');
        const text = `${tgt.basis ? `[${tgt.basis.toUpperCase()}] ` : ''}${tgt.label}`;
        const tw = Math.max(120, text.length * 6.5 + 14);
        const tX = Math.max(6, Math.min(innerWidth - tw - 6, tx - tw / 2));
        tag.setAttribute('transform', `translate(${tX} ${Math.max(26, ty - 34)})`);
        tag.querySelector('rect').setAttribute('width', String(tw));
        const txt = tag.querySelector('text');
        txt.setAttribute('x', String(tw / 2));
        txt.textContent = text;
        if (svg.getAttribute('width') !== String(innerWidth)) {
            svg.setAttribute('width', String(innerWidth));
            svg.setAttribute('height', String(innerHeight));
        }
        g.style.display = '';
    }
    function hudUpdate() {
        const v = engine.getView();
        const el = $('#hudBearing');
        if (el)
            el.textContent = `HDG ${String(Math.round(v.bearing) % 360).padStart(3, '0')}° · R ${(v.range / 1000).toFixed(1)} KM`;
    }
    function openProbe(p, cx, cy) {
        const pr = $('#mapProbe');
        pr.style.left = `${Math.max(12, Math.min(innerWidth - 264, cx + 14))}px`;
        pr.style.top = `${Math.max(64, Math.min(innerHeight - 244, cy - 24))}px`;
        pr.dataset.wx = String(p.x);
        pr.dataset.wy = String(p.y);
        pr.innerHTML = `
      <div class="mpp-head"><span class="caps">Ground probe</span><button class="mpp-x" data-act="probe-close" aria-label="Close probe">×</button></div>
      <div class="mpp-coords">${esc(p.latLonText)}</div>
      <div class="mpp-facts">${Math.round(p.elevation)} m · slope ${Math.round(p.slopeDeg)}° · ${esc(p.aspect)} · ${esc(p.cover)}</div>
      ${p.fire.state === 'burned' ? `<div class="mpp-fire"><i class="dot bad"></i><span>Burned${p.fire.agoText ? ` ${esc(p.fire.agoText)}` : ''} <span class="prov measured"${provTitle('measured')}>mea</span></span></div>` : ''}
      <div class="mpp-acts">
        <button class="mpp-btn" data-act="probe-ask"><span>Ask TALON about this point</span><span class="k-sub">LOG</span></button>
        <button class="mpp-btn" data-act="probe-lens"><span>Preview +60m spread</span><span class="k-sub">MOD</span></button>
        <button class="mpp-btn" data-act="probe-pin"><span>Drop focus marker</span><span class="k-sub">AUT</span></button>
      </div>`;
        pr.hidden = false;
    }
    function closeProbe() {
        const pr = $('#mapProbe');
        if (pr)
            pr.hidden = true;
    }
    /** Build the three avionics layers once and bind their event sources. */
    function ensureAvionics() {
        if (!$('#tetherSvg')) {
            app.insertAdjacentHTML('beforeend', `<svg id="tetherSvg" class="tether-svg" data-tone="talon" aria-hidden="true" focusable="false"><g id="tetherG" style="display:none">
        <path class="tether-bg" fill="none"/>
        <path class="tether-line" fill="none"/>
        <circle class="tether-dot" r="3.2"/>
        <circle class="tether-knee" r="2"/>
        <g id="tetherRet"><circle class="tether-ring" r="14"/><path class="tether-ret" d="M -12 -5 L -12 -12 L -5 -12 M 5 -12 L 12 -12 L 12 -5 M 12 5 L 12 12 L 5 12 M -5 12 L -12 12 L -12 5"/><circle class="tether-pip" r="2.2"/></g>
        <g id="tetherTag"><rect class="tether-tagbg" height="19" rx="4"/><text class="tether-tagtext" y="13"></text></g>
      </g></svg>`);
        }
        if (!$('#hudFrame')) {
            app.insertAdjacentHTML('beforeend', `<div id="hudFrame" aria-hidden="true"><i class="hud-reg tl"></i><i class="hud-reg tr"></i><i class="hud-reg bl"></i><i class="hud-reg br"></i><span id="hudBearing"></span></div>`);
        }
        if (!$('#mapProbe')) {
            app.insertAdjacentHTML('beforeend', `<div id="mapProbe" class="glass" role="dialog" aria-label="Ground probe" hidden></div>`);
        }
        // Right-click ground probe — left-click interrogation (layerclick) is untouched.
        app.addEventListener('contextmenu', (e) => {
            if (!e.target.closest('canvas'))
                return;
            const p = engine.pick(e.clientX, e.clientY);
            if (!p)
                return;
            e.preventDefault();
            openProbe(p, e.clientX, e.clientY);
        });
        document.addEventListener('click', (e) => {
            const pr = $('#mapProbe');
            if (pr && !pr.hidden && !e.target.closest('#mapProbe'))
                closeProbe();
        }, true);
        app.addEventListener('mouseover', (e) => {
            const res = tetherResolve(e.target);
            if (res) {
                tetherSrc = res.el;
                tetherTarget = res.target;
                drawTether();
            }
        });
        app.addEventListener('mouseout', (e) => {
            const rel = e.relatedTarget;
            if (tetherSrc && (!rel || !tetherResolve(rel))) {
                tetherSrc = null;
                tetherTarget = null;
                drawTether();
            }
        });
        // The tether stays glued to its target through camera moves and scrubs.
        engine.on('view', () => { drawTether(); hudUpdate(); });
        engine.on('time', () => drawTether());
        hudUpdate();
    }
    function renderCards(ps, ts) {
        const el = $('#cards');
        const panelEl = $('#panel');
        if (ui.study) {
            const st = ui.study;
            const msKey = studyMilestoneKey(st);
            const sk = ['study-cards', st.state.runId, msKey];
            if (!changed('cards', sk)) {
                panelEl?.classList.toggle('has-cards', el.childElementCount > 0);
                updateStudyClocksInPlace();
                return;
            }
            const privTa = document.getElementById('studyPrivateNote');
            const colTa = document.getElementById('studyCollisionNote');
            const actTa = privTa ?? colTa;
            const prevFocusedId = actTa && document.activeElement === actTa ? actTa.id : null;
            const prevStart = actTa?.selectionStart ?? null;
            const prevEnd = actTa?.selectionEnd ?? null;
            if (privTa)
                st.state.savedReview.privateNote = privTa.value;
            if (colTa)
                st.state.collisionDraftNote = colTa.value;
            el.innerHTML = renderStudyCardsHtml(st);
            panelEl?.classList.toggle('has-cards', el.childElementCount > 0);
            if (prevFocusedId) {
                const nextAct = document.getElementById(prevFocusedId);
                if (nextAct) {
                    nextAct.focus({ preventScroll: true });
                    if (prevStart !== null && prevEnd !== null) {
                        nextAct.setSelectionRange(Math.min(prevStart, nextAct.value.length), Math.min(prevEnd, nextAct.value.length));
                    }
                }
            }
            return;
        }
        const mine = ts.open.filter((o) => !o.item.reraise);
        const routed = ts.open.filter((o) => o.item.reraise);
        const liveTa = document.getElementById('dissentText');
        if (liveTa && ui.dissent) {
            ui.dissentDrafts.set(draftKey(ui.dissent.item, ui.dissent.option), liveTa.value);
        }
        if (ui.dissent && !mine.some((o) => o.item.id === ui.dissent.item)) {
            const dItemId = ui.dissent.item;
            const dOptId = ui.dissent.option;
            if (!player.answerOf(dItemId, ps.t)) {
                const it = talon.item(dItemId);
                const opt = it?.options?.find((o) => o.id === dOptId);
                const note = ui.dissentDrafts.get(draftKey(dItemId, dOptId)) ?? '';
                const expLog = ts.log.find((e) => e.itemId === dItemId && e.kind === 'expired');
                const expiredAt = expLog ? expLog.t : ps.t;
                ui.expiredDissent = {
                    runId: ui.runId,
                    sitId: ui.sit,
                    itemId: dItemId,
                    title: it ? talon.text(it.title, expiredAt) : dItemId,
                    optionLabel: opt ? talon.text(opt.label, expiredAt) : dOptId,
                    note,
                    expiredAt,
                    reason: 'Decision window expired — late response was not recorded.',
                };
            }
            ui.dissent = null;
        }
        const focus = focusItem(mine);
        const issued = issuedCard(ps);
        // The time lens is a compare-card instrument: no compare card → no focus, no map dim.
        if (!mine.some((o) => o.item.compare) && ui.lens !== 0) {
            ui.lens = 0;
            applyLens();
        }
        // P5 working-memory anchor: what the incident did since the operator last decided.
        const dSince = Number.isFinite(ui.lastDecisionT)
            ? ts.log.filter((e) => e.t > ui.lastDecisionT && (e.kind === 'action' || e.kind === 'correction' || e.kind === 'expired')).slice(-2)
            : [];
        const coaKey = [...ui.coaToggled].sort().join('|');
        const hz = cutHazardState(ps, ts);
        const queueOwnedByStrip = ui.panel && !isWideSplit();
        const expiredActive = !!(ui.expiredDissent
            && ui.expiredDissent.runId === ui.runId
            && ui.expiredDissent.sitId === ui.sit
            && ps.t >= ui.expiredDissent.expiredAt - 1e-6);
        const expiredKey = expiredActive && ui.expiredDissent
            ? `${ui.expiredDissent.itemId}:${ui.expiredDissent.expiredAt}:${ui.expiredDissent.note}`
            : '';
        const whyCached = focus ? ui.whyCache.get(focus.item.id) : undefined;
        const whyKey = whyCached ? `${whyCached.title}|${whyCached.seq ?? 0}|${whyCached.routeAtSend ?? ''}|${whyCached.bullets.join('\u0001')}` : '';
        const k = [mine.map((o) => [o.item.id, o.expiresAt, o.closesAt]), routed.map((o) => o.item.id), ui.dissent, canDecide(), ps.primary, ps.planVersion, ps.revisionOutcome, !!ps.draft, hz.pending, hz.cutElapsed, hz.eventKey, hz.revision, hz.eventT, hz.cutAt ?? '', hz.projectedCutAt ?? '', whyKey, focus?.item.id ?? null, issued, coaKey, dSince.map((e) => e.id).join('|'), ui.lens, queueOwnedByStrip, expiredKey];
        if (!changed('cards', k)) {
            panelEl?.classList.toggle('has-cards', el.childElementCount > 0);
            return;
        }
        const wstageEl = $('#wstage');
        const prevWstageScroll = wstageEl?.scrollTop ?? 0;
        const prevCardsScroll = el.scrollTop;
        const prevTa = document.getElementById('dissentText');
        const prevTaFocused = !!prevTa && document.activeElement === prevTa;
        const prevTaSelStart = prevTa?.selectionStart ?? null;
        const prevTaSelEnd = prevTa?.selectionEnd ?? null;
        const prevTaSelDir = prevTa?.selectionDirection ?? 'none';
        const prevTaScroll = prevTa?.scrollTop ?? 0;
        // an overflowing unscrolled stack fades its last card instead of slicing it (review 04 §P1-3);
        // layout reads only on content change + resize — never per frame
        el.classList.toggle('overflows', el.scrollHeight > el.clientHeight + 4);
        const decide = canDecide();
        const primName = ps.primary === 'route-b' ? 'Route B (north split)' : 'Route A (south via PCH)';
        const affectedSegment = 'Route A above the hairpin';
        const authorizedRouteLabel = ps.committed
            ? `P-1 v${Math.max(1, ps.planVersion)} · ${primName}`
            : 'No evacuation order in force';
        const rerouteClause = ps.draft
            ? (ts.open.some((o) => o.item.id === 'draft' || o.item.id.startsWith('op_draft_'))
                ? `Proposed alternate: ${ps.draft.route === 'route-b' ? 'Route B (north split)' : 'Route A'} awaiting approval.`
                : 'Staged revision has no active approval gate.')
            : ps.revisionOutcome === 'rejected'
                ? `North reroute (Route B) rejected — ${authorizedRouteLabel} and Zone 2 warning remain in force.`
                : ps.revisionOutcome === 'expired'
                    ? `North reroute proposal lapsed without approval — ${authorizedRouteLabel} remains in force.`
                    : ps.committed && ps.primary === 'route-b'
                        ? 'Upper canyon is already routed north via Route B (lower canyon remains open below the hairpin).'
                        : ps.committed
                            ? 'No north reroute is ordered; Zone 2 warning remains in force.'
                            : 'Plan P-1 is not authorized.';
        const cutCard = hz.pending
            ? (hz.cutElapsed
                ? `<article class="card needs" role="alert" aria-live="assertive">
        <div class="meta"><i class="dot critical"></i><span class="caps"><span class="mono">${fmtT(hz.eventT)}</span> · Route · Elapsed Forecast</span></div>
        <h1>Route A cut forecast elapsed · ground check pending</h1>
        <p>${esc(`Affected segment: ${affectedSegment}. The modeled cut time (${hz.cutAt ?? fmtT(hz.eventT)}) has arrived with no field confirmation yet — treat ${affectedSegment} as unavailable pending ground verification.`)} ${esc(`Current authorized route: ${authorizedRouteLabel}.`)} ${esc(rerouteClause)}</p>
        <div class="basis"><span class="prov modeled"${provTitle('modeled')}>mod</span> <span>TALON spread model v3 (corrected) · elapsed forecast at ${esc(hz.cutAt ?? fmtT(hz.eventT))} · ground status unconfirmed</span></div>
        <div class="row"><button class="btn sm" data-act="cutack" ${decide ? '' : 'disabled'} title="${decide ? 'Acknowledge elapsed cut forecast for this run' : 'Read-only in review/history'}" aria-label="Acknowledge elapsed forecast">Acknowledge</button>${decide ? '' : '<span class="caps" style="text-transform:none;letter-spacing:0">Read-only record</span>'}</div>
      </article>`
                : `<article class="card needs" role="alert" aria-live="assertive">
        <div class="meta"><i class="dot critical"></i><span class="caps"><span class="mono">${fmtT(hz.eventT)}</span> · Route · Forecast (unconfirmed)</span></div>
        <h1>Route A cut projected${hz.projectedCutAt ? ` (${esc(hz.projectedCutAt)})` : ''} · unconfirmed</h1>
        <p>${esc(`Affected segment: ${affectedSegment}. Corrected spread model projects fire reaching ${affectedSegment}${hz.projectedCutAt ? ` at ${hz.projectedCutAt}` : ''} — modeled forecast only, ground confirmation pending.`)} ${esc(`Current authorized route: ${authorizedRouteLabel}.`)} ${esc(rerouteClause)}</p>
        <div class="basis"><span class="prov modeled"${provTitle('modeled')}>mod</span> <span>TALON spread model v3 (corrected) · modeled forecast${hz.projectedCutAt ? ` for ${esc(hz.projectedCutAt)}` : ''} · ground status unconfirmed</span></div>
        <div class="row"><button class="btn sm" data-act="cutack" ${decide ? '' : 'disabled'} title="${decide ? 'Acknowledge projected cut forecast for this run' : 'Read-only in review/history'}" aria-label="Acknowledge projected route loss">Acknowledge</button>${decide ? '' : '<span class="caps" style="text-transform:none;letter-spacing:0">Read-only record</span>'}</div>
      </article>`)
            : '';
        const expiredNotice = expiredActive && ui.expiredDissent
            ? `<article class="card needs expired-notice" role="status" aria-live="polite">
          <div class="meta"><i class="dot needs"></i><span class="caps"><span class="mono">${fmtT(ui.expiredDissent.expiredAt)}</span> · Window Expired</span><span class="grow"></span><button type="button" class="btn ghost sm" data-act="dismiss-expired-dissent">Dismiss</button></div>
          <h2>${esc(ui.expiredDissent.title)}</h2>
          <p>${esc(ui.expiredDissent.reason)} Unsubmitted choice: <b>${esc(ui.expiredDissent.optionLabel)}</b>.</p>
          ${ui.expiredDissent.note ? `<div class="expired-draft"><span class="caps">Preserved unsent note (read-only)</span><pre class="expired-note">${esc(ui.expiredDissent.note)}</pre></div>` : ''}
        </article>`
            : '';
        if (!mine.length && !routed.length) {
            // an emptied stack still carries the state that matters: the statutory receipt
            // after [1], the road-cut awareness card, and any preserved expired dissent notice
            if (issued || cutCard || expiredNotice) {
                el.innerHTML = expiredNotice + issued + cutCard;
                panelEl?.classList.add('has-cards');
                if (wstageEl)
                    wstageEl.scrollTop = prevWstageScroll;
                el.scrollTop = prevCardsScroll;
                return;
            }
            el.innerHTML = '';
            panelEl?.classList.remove('has-cards');
            return;
        }
        let html = expiredNotice + cutCard + issued;
        if (mine.length && focus) {
            html += focusCard(focus, ps, dSince);
            // F2: when TALON conversation chrome is collapsed or in Wide Split, keep "Also waiting" inside #cards.
            // Otherwise it mounts into the pinned #urgentStrip below #ptabs cleanly without duplication.
            const queued = queueOwnedByStrip ? [] : mine.filter((o) => o !== focus).slice(0, 2);
            if (queued.length) {
                const locked = mine[0].item.level === 'interrupt';
                const dead = locked || !canDecide();
                html += `<div class="mini"><span class="caps">Also waiting · ${mine.length - 1}</span>${locked ? `<span class="caps" style="color:var(--critical);letter-spacing:.06em" title="A P0 life-safety interrupt holds the focus card (ISA-18.2 preemption) — queued items cannot preempt it">Locked by P0 life-safety preemption</span>` : ''}${queued.map((o, i) => `<button class="row" data-act="promote" data-item="${o.item.id}" ${dead ? 'disabled' : ''} style="${dead ? 'opacity:.55;cursor:default;' : ''}grid-template-columns:8px 1fr auto auto" aria-label="Bring ${esc(talon.text(o.item.title, ps.t))} to the focus card"><i class="dot needs"></i><span><b>${esc(talon.text(o.item.title, ps.t))}</b>${esc(talon.agentName(o.item.agent))}</span><span class="countdown" data-until="${Number.isFinite(o.closesAt) ? o.closesAt : o.expiresAt ?? 0}"></span><span class="kbd" aria-hidden="true">Alt+${i + 1}</span></button>`).join('')}</div>`;
            }
        }
        html += routed.map((o) => `<div class="mini"><div class="row" style="cursor:default"><i class="dot working"></i><span><b>${esc(o.item.title)}</b>routed to ${esc(o.item.reraise.to)} · you are copied</span></div></div>`).join('');
        el.innerHTML = html;
        panelEl?.classList.toggle('has-cards', el.childElementCount > 0);
        const nextTa = document.getElementById('dissentText');
        if (nextTa && ui.dissent) {
            nextTa.value = ui.dissentDrafts.get(draftKey(ui.dissent.item, ui.dissent.option)) ?? '';
            nextTa.scrollTop = prevTaScroll;
            if (prevTaFocused) {
                nextTa.focus({ preventScroll: true });
                if (prevTaSelStart !== null && prevTaSelEnd !== null) {
                    const maxLen = nextTa.value.length;
                    nextTa.setSelectionRange(Math.min(prevTaSelStart, maxLen), Math.min(prevTaSelEnd, maxLen), prevTaSelDir);
                }
            }
        }
        if (wstageEl)
            wstageEl.scrollTop = prevWstageScroll;
        el.scrollTop = prevCardsScroll;
    }
    // ------------------------------------------------------------------ board head: removed — the widgets are independent elements;
    // the incident status lives in the posture pill, the KPIs live on the widgets they belong to.
    function renderLog(ts) {
        const k = ['log', ts.log.map((e) => e.id), ui.logAgent, ts.dissents.length, ui.modMea];
        if (!changed('now', k))
            return;
        const list = ts.log.filter((e) => ui.logAgent === 'all' || e.agent === ui.logAgent);
        $('#pbody').innerHTML = `<div class="toolseg" role="group" aria-label="Filter by agent"><button data-act="logagent" data-agent="all" aria-pressed="${ui.logAgent === 'all'}">All</button>${talon.script.agents.map((a) => `<button data-act="logagent" data-agent="${a.id}" aria-pressed="${ui.logAgent === a.id}">${esc(a.name)}</button>`).join('')}</div>
      ${ts.dissents.length ? `<div><span class="caps">Dissent records</span>${ts.dissents.map((d) => `<div style="margin-top:8px"><div style="font-weight:var(--fw-medium);margin-bottom:6px">${esc(d.question)}</div>${dissentRecord(d)}</div>`).join('')}</div>` : ''}
      <div><span class="caps">Everything on the record, including what TALON kept quiet</span><div class="thread">${list.map(entryHtml).join('')}</div></div>`;
    }
    /**
     * The evidence package: the whole decision trail as files. The SHA-256 is real and
     * labelled an *integrity digest* — a thing the recipient can re-compute to prove the
     * file unchanged. It is not a chain, not legal, not "court-ready": the copy says so.
     */
    async function exportPackage() {
        const ps = player.getState();
        const tEnd = Math.max(ps.t, ui.liveT);
        const rv = talon.review(tEnd);
        const stEnd = talon.state(tEnd);
        const s = SITUATIONS.find((x) => x.id === ui.sit) ?? { id: ui.sit, sid: 'P5-STUDY', name: 'Trancas 90s Study', sub: 'Simulated coordination study' };
        const digest = async (text) => {
            const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
            return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
        };
        const acks = ui.hazardAcks.filter((a) => a.runId === ui.runId && a.sitId === ui.sit);
        const answeredItems = [];
        const seenItemIds = new Set();
        for (const d of player.getDecisions(tEnd)) {
            if (d.kind !== 'answer' || seenItemIds.has(d.item))
                continue;
            const it = talon.item(d.item);
            if (it) {
                seenItemIds.add(d.item);
                answeredItems.push(it);
            }
        }
        const issuanceStates = answeredItems
            .map((it) => ({ it, s: talon.issuedState(it.id, tEnd) }))
            .filter((x) => !!x.s)
            .sort((a, b) => a.s.at - b.s.at);
        const toIssuanceRecord = (s) => ({
            itemId: s.itemId,
            incidentId: sit.id,
            runId: ui.runId,
            at: s.at,
            route: s.route ?? null,
            version: s.version ?? 1,
            hasRoutes: s.hasRoutes,
            label: s.label,
            agency: s.by,
            agencyReceiptAt: s.ackOccurred ? s.ackAt : null,
            agencyReceiptStatus: s.ackAt === null ? 'none' : s.ackOccurred ? 'received' : 'scheduled',
            scheduledAgencyReceiptAt: s.ackOccurred ? null : s.ackAt,
            publicIssuedAt: s.issuedOccurred ? s.issuedAt : null,
            publicIssueStatus: s.issuedAt === null ? 'none' : s.issuedOccurred ? 'issued' : 'scheduled',
            scheduledPublicIssuedAt: s.issuedOccurred ? null : s.issuedAt,
        });
        const issuances = issuanceStates.map((x) => toIssuanceRecord(x.s));
        const authEntry = issuanceStates.find(({ it, s }) => {
            if (!s.hasRoutes)
                return false;
            const ans = player.answerOf(it.id, tEnd);
            const opt = ans ? it.options?.find((o) => o.id === ans.option) : undefined;
            return opt?.effect?.kind === 'authorize';
        });
        const revEntries = issuanceStates.filter(({ it, s }) => {
            if (!s.hasRoutes)
                return false;
            const ans = player.answerOf(it.id, tEnd);
            const opt = ans ? it.options?.find((o) => o.id === ans.option) : undefined;
            return opt?.effect?.kind === 'approve';
        });
        const revEntry = revEntries.length ? revEntries[revEntries.length - 1] : undefined;
        const planIss = authEntry ? toIssuanceRecord(authEntry.s) : null;
        const draftIss = revEntry ? toIssuanceRecord(revEntry.s) : null;
        const psEnd = player.getState();
        const pkg = {
            schema: 'sentinel.evidence/1',
            generatedAt: new Date().toISOString(),
            situation: { id: sit.id, runId: ui.runId, incident: s.sid, title: sit.meta.title, scenario: s.sid + ' · ' + s.name, coords: sit.meta.coords, operator: 'A. Rao · Operator on authority', period: 'Operational period 1', refs: sit.meta.refs ?? [], epoch: sit.meta.epoch ?? null, incidentClockEnd: fmtT(tEnd), wallClockEnd: sit.meta.epoch ? player.wallClock(tEnd) : fmtT(tEnd) },
            provenance: 'Exercise data. Terrain/roads/buildings real (USGS/OSM/ESA); fire, weather, units and times authored; every number in the console carries its basis (MEA/MOD/AUT).',
            plan: {
                authorized: psEnd.committed,
                primary: psEnd.primary,
                authorizedRoute: psEnd.authorizedRoute,
                planVersion: psEnd.planVersion,
                revisionOutcome: psEnd.revisionOutcome,
                authorization: planIss,
                revision: draftIss,
            },
            issuances,
            acknowledgements: acks,
            measures: rv.measures,
            decisions: rv.decisions.map((d) => ({ item: d.item.id, title: d.titleAtRaised, raised: d.raisedAt, closed: d.closedAt, by: d.by, authority: d.authority, route: d.routeAtDecision, version: d.versionAtDecision, talonRecommended: d.recommended, operatorChoice: d.choice, note: d.note, latency: d.latency })),
            dissents: rv.dissents,
            standingOrderActions: rv.standing,
            interruptsHeldByBudget: rv.demoted,
            events: stEnd.log.map((e) => ({
                id: e.id,
                t: e.t,
                wall: sit.meta.epoch ? player.wallClock(e.t) : fmtT(e.t),
                kind: e.kind,
                status: e.t <= tEnd + 1e-6 ? 'occurred' : 'scheduled',
                title: e.title,
                itemId: e.itemId ?? null,
                decider: e.decider ?? null,
            })),
            scheduledEvents: talon.markers(tEnd, sit.clock.end)
                .filter((m) => m.future)
                .map((m) => ({
                t: m.t,
                wall: sit.meta.epoch ? player.wallClock(m.t) : fmtT(m.t),
                kind: m.kind,
                status: 'scheduled',
                label: m.label,
                itemId: m.itemId,
            })),
            comms: { messages: stEnd.log.filter((e) => e.kind === 'message').length, acks: stEnd.log.filter((e) => e.kind === 'ack').length },
            ...(ui.study ? { phase5Study: ui.study.exportStudyPackage() } : {}),
        };
        const json = JSON.stringify(pkg, null, 2);
        const sum = await digest(json);
        const md = [
            `# Sentinel evidence package — ${pkg.situation.scenario}`, '',
            `Generated ${pkg.generatedAt}. ${pkg.provenance}`, '',
            `Incident ${s.sid} · Run ${ui.runId} · Operator A. Rao · Operational period 1${sit.meta.refs?.length ? ` · Refs: ${sit.meta.refs.join(' · ')}` : ''}`, '',
            `**Integrity digest (SHA-256, of the .json file):**`, '', '```', sum, '```', '',
            'Re-compute with `shasum -a 256 ' + s.sid + '-evidence.json`. A digest proves the file is unchanged since export. It is not a signature and not legal attestation.', '',
            `Incident clock: ${fmtT(tEnd)} · ${sit.meta.epoch ? player.wallClock(tEnd) : fmtT(tEnd)}. Active egress: ${pkg.plan.primary ?? 'none'} (plan v${pkg.plan.planVersion} · revision ${pkg.plan.revisionOutcome}).`, '',
            ...(acks.length ? ['## Hazard acknowledgements', ...acks.map((a) => `- ${fmtT(a.at)} (${a.wall}) · ${a.by} acknowledged **${a.label}** [${a.eventKey} · rev ${a.revision}]`), ''] : []),
            '## Measures', ...rv.measures.map((m) => `- **${m.label}:** ${m.value}${m.note ? ` · ${m.note}` : ''}`), '',
            '## Decisions', ...rv.decisions.map((d) => `- ${fmtT(d.raisedAt)} · **${d.titleAtRaised}** · TALON: ${d.recommended ?? '–'} · ${d.by}: ${d.choice ?? '–'}${d.latency !== null ? ` · decided in ${fmtDur(d.latency)}` : ''}`), '',
            '## Transfer of command (ICS-201 brief)', '',
            `Handed to the relief: committed orders, open items, preserved dissents and standing-order receipts as of ${fmtT(tEnd)}.`,
            ...(pkg.comms.messages ? [`- Radio-to-text messages on the record: ${pkg.comms.messages} · authority acknowledgements: ${pkg.comms.acks}`] : []),
            ...rv.decisions.filter((d) => d.by === 'operator' && d.choice).map((d) => `- Committed: ${d.titleAtRaised} → ${d.choice}`),
            ...rv.decisions.filter((d) => d.by === 'open').map((d) => `- Open at close-out: ${d.titleAtRaised} (TALON: ${d.recommended ?? '–'})`),
            `- Preserved dissents: ${rv.dissents.length} · standing-order actions: ${rv.standing} · interrupts held by budget: ${rv.demoted}.`, '',
            '## Dissent records', ...(rv.dissents.length ? rv.dissents.map((d) => `- **${d.question}**\n  - TALON: ${d.talon.position} (${d.talon.reasons.slice(0, 2).join('; ')})\n  - Operator: ${d.operator.position}${d.operator.words ? ` — "${d.operator.words}"` : ''}${d.reraised ? `\n  - Re-raised to ${d.reraised.to}${d.reraised.ruling ? `, ruled: ${d.reraised.ruling}` : ''}` : ''}`) : ['_None — every recommendation was taken or lapsed._']), '',
            `Handled under standing orders: ${rv.standing} · interrupts held by budget: ${rv.demoted}.`,
        ].join('\n');
        const dl = (name, text, type) => {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob([text], { type }));
            a.download = name;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        };
        dl(`${s.sid}-evidence.json`, json, 'application/json');
        dl(`${s.sid}-evidence.md`, md, 'text/markdown');
        toast(`Evidence package exported · digest ${sum.slice(0, 12)}…`);
    }
    function renderReview(ps) {
        const rv = talon.review(Math.max(ps.t, ui.liveT));
        const k = ['review', ui.review, ps.t, ui.liveT, rv.measures, rv.decisions.map((d) => [d.item.id, d.by, d.choice, d.titleAtRaised]), rv.dissents.length, ps.hindsight];
        if (!changed('now', k))
            return;
        const by = (b) => (b === 'operator' ? 'You' : b === 'autopilot' ? 'Autopilot' : b === 'authority' ? 'Supervisor' : b === 'expired' ? 'Lapsed' : 'Open');
        const headerCard = ui.review
            ? `<div class="card" style="gap:var(--s-2)"><div class="meta"><span class="caps">After-action review</span></div><h2>${esc(sit.meta.title)} · ${esc(SITUATIONS.find((s) => s.id === ui.sit)?.name ?? '')}</h2><p>The map and TALON's panel show exactly what you saw at each moment. Scrub the timeline or pick a decision below.</p>
          ${sit.meta.refs?.length ? `<div class="refs"><span class="caps">Cross-incident references</span>${sit.meta.refs.map((r) => `<span class="chip" title="Sector-log lineage: incidents cite each other's precedent">${esc(r)}</span>`).join('')}</div>` : ''}
          <button type="button" class="lrow" role="switch" aria-checked="${ps.hindsight}" data-act="hindsight" style="grid-template-columns:1fr auto"><span class="nm">Overlay what we know now<small>Corrected projection at every time (hindsight)</small></span><span class="switch"></span></button>
          <div class="row" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" data-act="replay">${ic('play', 'xs')}Replay from the start</button><button type="button" class="btn sm" data-act="export">${ic('down', 'xs')}Export evidence</button></div></div>`
            : `<div class="card" style="gap:var(--s-2)"><div class="meta"><span class="caps">Incident summary · read-only</span></div><h2>${esc(sit.meta.title)} · ${esc(SITUATIONS.find((s) => s.id === ui.sit)?.name ?? '')}</h2><p>Live incident summary and evidence export. Enter formal After-Action Review to scrub the timeline, inspect hindsight, or replay.</p>
          ${sit.meta.refs?.length ? `<div class="refs"><span class="caps">Cross-incident references</span>${sit.meta.refs.map((r) => `<span class="chip" title="Sector-log lineage: incidents cite each other's precedent">${esc(r)}</span>`).join('')}</div>` : ''}
          <div class="row" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm primary" data-act="review">Enter After-Action Review (R)</button><button type="button" class="btn sm" data-act="export">${ic('down', 'xs')}Export evidence</button></div></div>`;
        const decRow = (d) => {
            const inner = `<time>${fmtT(d.raisedAt)}</time><span><b>${esc(d.titleAtRaised)}</b>TALON: ${esc(d.recommended ?? '–')} · ${by(d.by)}: ${esc(d.choice ?? '–')}${d.latency !== null ? ` · ${fmtDur(d.latency)} to decide` : ''}</span><span class="chip ${d.by === 'expired' ? 'needs' : d.choice && d.choice !== d.recommended ? 'needs' : ''}">${d.choice && d.recommended && d.choice !== d.recommended ? 'Dissent' : by(d.by)}</span>`;
            return ui.review
                ? `<button type="button" class="drow" data-act="jump" data-t="${d.closedAt ?? d.raisedAt}">${inner}</button>`
                : `<div class="drow">${inner}</div>`;
        };
        $('#pbody').innerHTML = `
      ${headerCard}
      <div class="measures">${rv.measures.map((m) => `<div class="measure"><b>${esc(m.value)}</b><span>${esc(m.label)}</span>${m.note ? `<small>${esc(m.note)}</small>` : ''}</div>`).join('')}<div class="measure"><b>${rv.standing}</b><span>Standing-order actions</span><small>${rv.demoted} interrupt${rv.demoted === 1 ? '' : 's'} held by budget</small></div></div>
      <div><span class="caps">Decisions</span>${rv.decisions.map(decRow).join('')}</div>
      ${rv.dissents.length ? `<div><span class="caps">Dissent records</span>${rv.dissents.map((d) => `<div style="margin-top:8px">${dissentRecord(d)}</div>`).join('')}</div>` : ''}`;
    }
    function updateCountdowns(ps) {
        app.querySelectorAll('.countdown[data-until]').forEach((el) => {
            const u = Number(el.dataset.until);
            if (!Number.isFinite(u))
                return void (el.textContent = '');
            const left = u - ps.t;
            el.textContent = el.dataset.fmt === 'raw' ? fmtDur(Math.max(0, left)) : `${fmtDur(Math.max(0, left))} left`;
            el.classList.toggle('low', left < 2);
            // The depleting bar: compositor-only scaleX from the window's own start (data-from).
            const from = Number(el.dataset.from);
            if (Number.isFinite(from) && u > from)
                el.style.setProperty('--fill', String(Math.max(0, Math.min(1, left / (u - from)))));
        });
        // F1: the issued banner's acknowledgement countdown — scene time only, no wall clock.
        app.querySelectorAll('.ackcount[data-ack-at]').forEach((el) => {
            const at = Number(el.dataset.ackAt);
            el.textContent = `ACK PENDING (${Math.max(0, Math.ceil((at - ps.t) * 60))}s)`;
        });
    }
    // ------------------------------------------------------------------ timeline (replay surface: hidden in live mode, the clock lives in the topbar)
    const timelineVisible = () => ui.replay || ui.review || isPast();
    function buildTimeline() {
        keys.delete('tlm');
        const ticks = [];
        let lastX = -1;
        for (const a of scale.anchors) {
            const x = scale.pos(a);
            if (x - lastX < 0.07 && a !== scale.anchors[scale.anchors.length - 1])
                continue;
            lastX = x;
            ticks.push(`<span style="left:${(x * 100).toFixed(2)}%">${fmtT(a)}</span>`);
        }
        $('#tlticks').innerHTML = ticks.join('');
    }
    function renderTimeline(ps) {
        const vis = timelineVisible();
        $('#timeline').hidden = !vis;
        app.classList.toggle('tl-open', vis);
        // Exercise controls live in the replay surface and the dev menu — never on the live product surface.
        if (vis && changed('ex', [ui.playing, ui.speed, ui.autopilot, ui.hold?.id, ui.review])) {
            $('#exercise').innerHTML = `<button class="btn icon" data-act="play" aria-pressed="${ui.playing}" aria-label="${ui.playing ? 'Pause' : 'Run'} the exercise clock (Space)" title="Exercise clock (Space)">${ic(ui.playing ? 'pause' : 'play')}</button>
        <button class="btn sm opt" data-act="speed" title="Exercise speed">${ui.speed}×</button>
        <button class="btn icon opt" data-act="beat" aria-label="Skip to the next beat (.)" title="Next beat (.)">${ic('next')}</button>
        <button class="btn sm opt" data-act="autopilot" aria-pressed="${ui.autopilot}" title="Autopilot: the exercise script takes the operator's decisions (harness only)">Autopilot</button>`;
            $('#holdmsg').innerHTML = ui.hold ? `${ic('pause', 'xs')}Held for your decision: ${esc(ui.hold.title)}` : '';
        }
        if (!vis)
            return;
        const x = scale.pos(ps.t), live = scale.pos(ui.review ? sit.clock.end : ui.liveT);
        const tr = $('#track');
        tr.setAttribute('aria-valuemin', String(sit.clock.start));
        tr.setAttribute('aria-valuemax', String(sit.clock.end));
        tr.setAttribute('aria-valuenow', String(Math.round(ps.t * 10) / 10));
        tr.setAttribute('aria-valuetext', `${fmtT(ps.t)}${sit.meta.epoch ? ` · ${player.wallClock(ps.t)}` : ''}`);
        $('#tlfill').style.setProperty('--fill', x.toFixed(4)); // compositor-only fill (bar contract)
        $('#tlhead').style.left = `${x * 100}%`;
        $('#tlfuture').style.left = `${live * 100}%`;
        const mk = talon.markers(ps.t, ui.review ? sit.clock.end : Math.max(ui.liveT, ps.t));
        if (changed('tlm', [mk.map((m) => [m.t, m.kind, m.label]), ui.review])) {
            $('#tlmarks').innerHTML = mk.map((m) => `<span class="mk ${m.kind}" style="left:${(scale.pos(m.t) * 100).toFixed(2)}%" title="${fmtT(m.t)} · ${esc(m.label)}"></span>`).join('');
        }
        $('#scrubtip').style.left = `${x * 100}%`;
        $('#scrubtip').textContent = `${fmtT(ps.t)}${sit.meta.epoch ? ` · ${player.wallClock(ps.t)}` : ''}`;
    }
    {
        // scrub
        let drag = false;
        const tr = () => $('#track');
        const at = (e) => {
            const r = tr().getBoundingClientRect();
            return scale.time(clamp((e.clientX - r.left) / r.width, 0, 1));
        };
        app.addEventListener('pointerdown', (e) => {
            if (!e.target.closest('#track'))
                return;
            drag = true;
            tr().classList.add('drag');
            tr().setPointerCapture(e.pointerId);
            stopPlay();
            scrubTo(at(e));
        });
        app.addEventListener('pointermove', (e) => drag && scrubTo(at(e)));
        app.addEventListener('pointerup', () => {
            drag = false;
            tr()?.classList.remove('drag');
        });
    }
    function scrubTo(t) {
        const lim = ui.review ? sit.clock.end : Math.max(ui.liveT, player.getTime());
        player.setTime(Math.min(t, lim));
    }
    // ------------------------------------------------------------------ exercise clock (harness)
    let raf = 0, lastTs = 0;
    function startPlay() {
        if (sit.clock.end <= sit.clock.start)
            return;
        if (player.getTime() >= sit.clock.end - 0.01)
            player.setTime(sit.clock.start);
        if (isPast())
            ui.liveT = player.getTime();
        ui.playing = true;
        ui.hold = null;
        lastTs = 0;
        raf = requestAnimationFrame(tick);
        schedule();
    }
    function stopPlay() {
        ui.playing = false;
        cancelAnimationFrame(raf);
        schedule();
    }
    const SECONDS_FULL = 110; // the whole timeline at 1×, paced by event density
    function tick(ts) {
        if (!ui.playing)
            return;
        if (!lastTs)
            lastTs = ts;
        const dt = (ts - lastTs) / 1000;
        if (dt < 1 / 30)
            return void (raf = requestAnimationFrame(tick));
        lastTs = ts;
        const t0 = player.getTime();
        let t1 = scale.time(Math.min(1, scale.pos(t0) + (Math.min(dt, 0.1) * ui.speed) / SECONDS_FULL));
        if (t1 <= t0)
            t1 = Math.min(sit.clock.end, t0 + 0.02);
        const hold = !player.autopilot && !ui.review ? talon.holdBetween(t0, t1) : null;
        if (hold)
            t1 = hold.t;
        player.setTime(t1, { fadeMs: 450 });
        if (!ui.review)
            ui.liveT = Math.max(ui.liveT, t1);
        if (hold) {
            ui.hold = hold.item;
            // The decision card in the stack is the surface for this — the chat stays closed.
            return stopPlay();
        }
        if (t1 >= sit.clock.end - 1e-3)
            return stopPlay();
        raf = requestAnimationFrame(tick);
    }
    function onPhase(s) {
        if (ui.follow && ui.playing && s.phase.camera)
            engine.flyTo({ ...s.phase.camera, durationMs: 1800 });
    }
    function nextBeat() {
        const t = player.getTime();
        const cands = [...talon.markers(t, sit.clock.end).map((m) => m.t), ...sit.phases.map((p, i) => player.phaseStart(i))].filter((x) => Number.isFinite(x) && x > t + 0.05).sort((a, b) => a - b);
        const to = Math.min(cands[0] ?? sit.clock.end, sit.clock.end);
        const hold = !player.autopilot ? talon.holdBetween(t, to + 0.25) : null;
        const target = hold ? hold.t : to + 0.25;
        stopPlay();
        player.setTime(Math.min(target, sit.clock.end), { fadeMs: 450 });
        ui.liveT = Math.max(ui.liveT, player.getTime());
        const ph = player.getState().phase;
        if (ui.follow && ph.camera)
            engine.flyTo({ ...ph.camera, durationMs: 1600 });
    }
    // ------------------------------------------------------------------ dock slots (independent widgets, not one bar)
    function available(w, ps) {
        if (w === 'feed')
            return ps.units.some((u) => u.kind === 'drone' && (u.altitudeFt ?? 0) > 0);
        if (w === 'evac')
            return !!player.boardAt('evac');
        if (w === 'growth' || w === 'structures')
            return !!growth && ps.layers.some((l) => l.group === 'firePerimeter' && /^fire/.test(l.id));
        return true;
    }
    function composition(ps, ts) {
        // Stage-first: the situation's own modules lead (TALON's hints + the phase's),
        // the operator's pins follow. No filler — an unused slot stays empty.
        const talonSlots = [];
        for (const d of ts.dock) {
            if (talonSlots.length >= 3)
                break;
            if (talonSlots.some((s) => s.w === d.widget) || !available(d.widget, ps))
                continue;
            talonSlots.push({ w: d.widget, reason: d.reason });
        }
        if (!talonSlots.some((x) => x.w === 'structures') && !ui.pinned.includes('structures') && available('structures', ps))
            talonSlots.push({ w: 'structures', reason: 'Arrival-ordered from the live field' });
        const op = ui.pinned.slice(0, 2).filter((w) => !talonSlots.some((s) => s.w === w) && available(w, ps));
        return { op, talonSlots };
    }
    const feedHost = document.createElement('div');
    feedHost.className = 'feedhost';
    let cardsRO = null;
    const batHist = new Map();
    const wxHist = new Map();
    let structOpen = false;
    /**
     * Structure risk, computed (MOD): every building's centroid sampled against the live
     * time-of-arrival field(s) — the same field the map draws. Arrival-ordered, so the
     * top of the list is the next home the fire reaches.
     */
    function structureRisk(ps) {
        const live = ps.layers.filter((l) => l.group === 'firePerimeter').map((l) => sit.layers.find((d) => d.id === l.id)?.spec).filter((f) => !!f && f.type === 'field');
        if (!live.length)
            return null;
        const W = world.frame.widthMeters, H = world.frame.heightMeters;
        const sample = (f, x, y) => {
            const c = Math.max(0, Math.min(f.cols - 1, Math.round(((x + W / 2) / W) * f.cols - 0.5)));
            const r = Math.max(0, Math.min(f.rows - 1, Math.round(((H / 2 - y) / H) * f.rows - 0.5)));
            return f.data[r * f.cols + c] ?? 9999;
        };
        const out = [];
        world.buildings.forEach((b, i) => {
            const fp = b.footprint;
            if (!fp?.length)
                return;
            const cx = fp.reduce((a, q) => a + q[0], 0) / fp.length;
            const cy = fp.reduce((a, q) => a + q[1], 0) / fp.length;
            const t = Math.min(...live.map((f) => sample(f, cx, cy)));
            if (Number.isFinite(t) && t < 9000)
                out.push({ i, t });
        });
        return out.sort((a, b2) => a.t - b2.t);
    }
    /** Tiny trend line from session-observed points — honest by construction (MEA). */
    function spark(pts) {
        if (pts.length < 2)
            return '';
        const w = 54, h = 14, min = Math.min(...pts.map((p) => p[1])), max = Math.max(...pts.map((p) => p[1]));
        const y = (v) => (max === min ? h / 2 : 1.5 + ((max - v) / (max - min)) * (h - 3));
        const x = (i) => (i / (pts.length - 1)) * w;
        return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts.map((p, i) => `${x(i).toFixed(1)},${y(p[1]).toFixed(1)}`).join(' ')}"/></svg>`;
    }
    const CAT_ORDER = ['recon', 'firewx', 'situation', 'resources', 'comms'];
    const BAY_PANES = {
        recon: ['feed', 'recon'],
        firewx: ['weather', 'growth'],
        situation: ['evac', 'structures'],
        resources: ['fleet', 'units'],
        comms: ['bridge', 'events'],
    };
    const CAT_META = {
        recon: { code: '01', label: 'Drone feed', glyph: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="5.5" stroke-dasharray="2.5 2"/><circle cx="8" cy="8" r="1.8" fill="currentColor" stroke="none"/></svg>' },
        firewx: { code: '02', label: 'Fire and weather', glyph: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M8 1.5 C10 4 12.5 6 12.5 9.5 A4.5 4.5 0 0 1 3.5 9.5 C3.5 7.5 4.5 6 5.5 5 C5.8 6.2 6.6 6.8 7 6.8 C7 4.8 7.4 3 8 1.5 Z"/></svg>' },
        situation: { code: '03', label: 'Evacuation', glyph: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2.4 2"><path d="M2 12 C5 12 5 4 8 4 S11 12 14 12"/></svg>' },
        resources: { code: '04', label: 'Resources', glyph: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="4" cy="4" r="2"/><circle cx="12" cy="4" r="2"/><circle cx="4" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><path d="M5.6 5.6 L10.4 10.4 M10.4 5.6 L5.6 10.4"/></svg>' },
        comms: { code: '05', label: 'Communications', glyph: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 9 C4 5 12 5 14 9 M4.5 11 C5.8 8.8 10.2 8.8 11.5 11 M8 13.2 V13.3" stroke-linecap="round"/></svg>' },
    };
    function segSpark(ps) {
        if (!growth || growth.t.length < 2) {
            return '<svg class="segspark" viewBox="0 0 40 16" aria-hidden="true"><path d="M2 12 Q 12 11, 20 8 T 38 4" fill="none" stroke="var(--needs)" stroke-width="1.4" stroke-linecap="round"/></svg>';
        }
        const cur = growth.switchAt !== null && ps.t >= growth.switchAt && growth.b ? growth.b : growth.a;
        const pts = growth.t.map((tt, i) => [tt, cur[i]]).filter(([tt]) => tt <= ps.t);
        if (pts.length < 2) {
            return '<svg class="segspark" viewBox="0 0 40 16" aria-hidden="true"><path d="M2 12 L38 12" fill="none" stroke="var(--text-4)" stroke-width="1.3" stroke-dasharray="3 2"/></svg>';
        }
        const W = 44, H = 14;
        const t0 = growth.t[0];
        const span = Math.max(1e-6, ps.t - t0);
        const max = Math.max(...pts.map((p) => p[1]), 1e-9);
        if (max <= 1) {
            return '<svg class="segspark" viewBox="0 0 40 16" aria-hidden="true"><path d="M2 12 L38 12" fill="none" stroke="var(--text-4)" stroke-width="1.3" stroke-dasharray="3 2"/></svg>';
        }
        const x = (tt) => 1 + ((tt - t0) / span) * (W - 2);
        const y = (v) => H - 2 - (v / max) * (H - 4);
        const line = pts.map(([tt, v], i) => `${i ? 'L' : 'M'}${x(tt).toFixed(1)},${y(v).toFixed(1)}`).join('');
        const area = `${line}L${x(pts[pts.length - 1][0]).toFixed(1)},${H - 1}L${x(pts[0][0]).toFixed(1)},${H - 1}Z`;
        return `<svg class="segspark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="sp-a" d="${area}"/><path class="sp-l" d="${line}"/></svg>`;
    }
    function segViz(cat, ps) {
        switch (cat) {
            case 'recon': {
                const up = ps.units.some((u) => u.kind === 'drone' && (u.altitudeFt ?? 0) > 0);
                return `<svg class="segspark" viewBox="0 0 36 16" aria-hidden="true"><circle cx="8" cy="8" r="5.5" fill="none" stroke="${up ? 'var(--map-cyan)' : 'var(--text-4)'}" stroke-width="1.4" stroke-dasharray="2.5 1.8"/><circle cx="8" cy="8" r="1.8" fill="${up ? 'var(--map-cyan)' : 'var(--text-4)'}"/><rect x="20" y="9" width="2.8" height="4" rx="1" fill="var(--done)"/><rect x="25" y="6.5" width="2.8" height="6.5" rx="1" fill="var(--done)"/><rect x="30" y="4" width="2.8" height="9" rx="1" fill="${up ? 'var(--done)' : 'var(--track-line)'}"/></svg>`;
            }
            case 'firewx':
                return segSpark(ps);
            case 'situation': {
                const cut = engine.getOverlayLayerIds().some((id) => id === 'route-a-cut' || id === 'cut-marker');
                return `<span class="segviz route ${cut ? 'is-cut' : ps.gate?.open ? 'is-gate' : 'is-ok'}" aria-hidden="true"><i></i><i></i><i></i></span>`;
            }
            case 'resources': {
                const bats = ps.units.filter((u) => u.kind === 'drone' && typeof u.info.battery === 'number').map((u) => u.info.battery);
                if (!bats.length)
                    return `<span class="segviz cells" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;
                const worst = Math.min(...bats);
                const filled = Math.max(0, Math.min(4, Math.ceil(worst / 25)));
                const cls = worst < 55 ? 'warn' : 'on';
                return `<span class="segviz cells" aria-hidden="true">${[0, 1, 2, 3].map((i) => `<i class="${i < filled ? cls : ''}"></i>`).join('')}</span>`;
            }
            case 'comms':
                return `<svg class="segspark" viewBox="0 0 32 16" aria-hidden="true"><rect x="2" y="6" width="2.8" height="5" rx="1" fill="var(--talon)"/><rect x="7" y="3" width="2.8" height="10" rx="1" fill="var(--talon)"/><rect x="12" y="5" width="2.8" height="7" rx="1" fill="var(--talon)"/><rect x="17" y="7" width="2.8" height="4" rx="1" fill="var(--track-line)"/><circle cx="26" cy="8" r="2.2" fill="var(--done)"/></svg>`;
        }
    }
    /** L1 glance readout for each of the 5 mission bays, re-derived directly from live state. */
    function bayGlance(cat, ps, ts) {
        if (ui.study) {
            const st = ui.study.state;
            const m1 = st.missions.find((m) => m.missionId === 'MSN-FT01');
            if (cat === 'recon') {
                if (st.coverage.farSlopeStatus === 'covered-by-camera')
                    return { v: 'CAM-TRANCAS-W', sub: 'far slope covered', st: 'done', prov: 'mea' };
                if (m1?.status === 'lost-link')
                    return { v: 'FT-01 lost link', sub: 'S-7 mast only', st: 'needs', prov: 'mea' };
                return { v: `FT-01 · ${m1?.status ?? 'retasked'}`, sub: st.studyT >= 1.3 ? 'IR frame ready' : 'checking', st: 'working', prov: 'mea' };
            }
            if (cat === 'firewx') {
                const fa = ui.study.forecastAssessment();
                if (fa.stage !== 'before-correction')
                    return { v: 'Road cut · −14 min', sub: '1 h 55 min (unconfirmed)', st: 'needs', prov: 'mod' };
                return { v: st.studyT >= 1.3 ? 'Heat observed' : 'S-7 anomaly', sub: 'extent unknown', st: 'working', prov: 'mea' };
            }
            if (cat === 'situation') {
                if (st.effectivePlan.effectiveRoute)
                    return { v: `P-1 v${st.effectivePlan.effectiveVersion} · ${st.effectivePlan.effectiveRoute.toUpperCase()}`, sub: st.effectivePlan.submittedPacketId ? 'revision pending' : 'in force', st: 'working', prov: 'aut' };
                if (st.effectivePlan.submittedPacketId)
                    return { v: `${st.effectivePlan.submittedPacketId}`, sub: 'command review pending', st: 'needs', prov: 'aut' };
                return { v: 'No evacuation proposed', sub: st.observations.length > 1 ? 'heat review' : 'initial verify', st: 'done', prov: 'aut' };
            }
            if (cat === 'resources') {
                const m2 = st.missions.find((m) => m.missionId === 'MSN-FT02');
                if (m2 && (m2.status === 'enroute' || m2.status === 'usable-frame'))
                    return { v: 'FT-02 airborne', sub: 'FT-01 head watch', st: 'working', prov: 'mea' };
                return { v: 'FT-01 diverted', sub: 'Sectors 1–6 paused', st: st.coverage.farSlopeStatus === 'unavailable' ? 'needs' : 'working', prov: 'aut' };
            }
            if (cat === 'comms') {
                const p = st.packets[st.packets.length - 1];
                return { v: p ? `${p.packetId} · ${p.status}` : st.dispatch.linkedIncidentId ?? 'C-214 check', sub: st.dispatch.mode, st: st.dispatch.mode === 'ambiguous' || p?.status === 'outcome-unknown' ? 'needs' : 'done', prov: 'aut' };
            }
        }
        switch (cat) {
            case 'recon': {
                const drones = ps.units.filter((u) => u.kind === 'drone' && (u.altitudeFt ?? 0) > 0);
                const want = drones.find((d) => d.id === ui.feedDrone)?.id ?? drones.find((d) => d.id === ts.feedSuggestion?.drone)?.id ?? drones[0]?.id ?? null;
                if (want) {
                    const sens = (ui.feedSensor ?? ts.feedSuggestion?.sensor ?? 'eo').toUpperCase();
                    return { v: `${want} · ${sens}`, sub: `${drones.length} airborne`, st: 'working', prov: 'mea' };
                }
                return { v: 'Docks ready', sub: 'S-7 mast watch', st: 'done', prov: 'mea' };
            }
            case 'firewx': {
                const T = ps.telemetry;
                const wv = T.wind?.value ?? '–';
                const gust = /G\s*(\d+)/i.exec(wv)?.[1];
                const windShort = wv.includes('mph') ? `${wv.split(' ').slice(0, 2).join(' ')} mph` : wv;
                const rh = T.rh?.value;
                const areaM2 = engine.reachedAreaAt(0);
                const st = Number(gust ?? 0) >= 42 ? 'needs' : areaM2 != null && areaM2 > 400 ? 'working' : 'done';
                if (areaM2 != null && areaM2 > 400) {
                    return { v: `${(areaM2 / 4046.86).toFixed(1)} ac`, sub: `${windShort}${rh ? ` · RH ${rh}` : ''}`, st, prov: 'mod' };
                }
                return { v: windShort, sub: rh ? `RH ${rh}` : gust ? `gust ${gust}` : 'RAWS live', st, prov: 'mea' };
            }
            case 'situation': {
                const hz = cutHazardState(ps, ts);
                if (hz.live && hz.cutElapsed)
                    return { v: 'Route A · forecast elapsed', sub: 'Field check pending', st: 'needs', prov: 'mod' };
                if (hz.live)
                    return { v: 'Route A cut projected', sub: hz.projectedCutAt ? `${hz.projectedCutAt} · unconfirmed` : 'unconfirmed forecast', st: 'needs', prov: 'mod' };
                const risk = structureRisk(ps);
                const in60 = risk ? risk.filter((x) => x.t > ps.t && x.t <= ps.t + 60).length : 0;
                const reached = risk ? risk.filter((x) => x.t <= ps.t).length : 0;
                const b = player.boardAt('evac');
                const hasEvacGate = !!ps.gate?.open && (!!b || /evac|order/i.test(ps.gate.label));
                if (hasEvacGate && ps.gate)
                    return { v: 'Evacuation plan pending', sub: `${fmtDur(Math.max(0, ps.gate.expires - ps.t))} · ${in60} homes`, st: 'needs', prov: 'aut' };
                if (ps.gate?.open)
                    return { v: 'County report pending', sub: `${fmtDur(Math.max(0, ps.gate.expires - ps.t))} · No evacuation`, st: 'needs', prov: 'aut' };
                if (b?.status === 'authorized-pending' || b?.status === 'revision-pending') {
                    return { v: `P-1 v${Math.max(1, ps.planVersion)} · awaiting receipt`, sub: ps.primary === 'route-b' ? 'Route B' : 'Route A', st: 'working', prov: 'aut' };
                }
                const z1 = b?.zones?.find((z) => typeof z.cleared === 'number');
                if (z1 && typeof z1.cleared === 'number')
                    return { v: `Z1 ${z1.cleared}% clear`, sub: `${in60} in +60m`, st: 'working', prov: 'aut' };
                if (in60 > 0 || reached > 0)
                    return { v: `${in60} in +60 min`, sub: `${reached} reached`, st: 'working', prov: 'mod' };
                return { v: risk ? 'No homes projected in 60 min' : 'No active order', sub: '', st: 'done', prov: risk ? 'mod' : 'aut' };
            }
            case 'resources': {
                const drones = ps.units.filter((u) => u.kind === 'drone' && typeof u.info.battery === 'number').sort((a, b) => Number(a.info.battery) - Number(b.info.battery));
                const low = drones[0];
                const enroute = ps.units.filter((u) => u.kind !== 'drone' && u.arrives && u.arrives > ps.t).sort((a, b) => (a.arrives ?? 0) - (b.arrives ?? 0))[0];
                if (low) {
                    const bat = Number(low.info.battery);
                    return { v: `${low.id} · ${bat}% battery`, sub: enroute ? `${enroute.id} ETA ${fmtDur(enroute.arrives - ps.t)}` : `${ps.units.length} units`, st: bat < 25 ? 'needs' : 'done', prov: 'mea' };
                }
                return { v: `${ps.units.length} units`, sub: enroute ? `${enroute.id} ETA ${fmtDur(enroute.arrives - ps.t)}` : 'staged', st: 'done', prov: 'aut' };
            }
            case 'comms': {
                const br = bridgeRows().length;
                const marks = talon.markers(ps.t, Math.max(ui.liveT, ps.t)).length;
                return { v: br ? `${br} field contacts` : `${marks} marks`, sub: br ? `${marks} marks · TAK` : 'timeline', st: ui.listening ? 'working' : 'done', prov: 'aut' };
            }
        }
    }
    function segHtml(cat, g, pulse = false, viz = '', reason = '') {
        const title = reason ? `TALON promoted: ${esc(reason)}` : `${esc(CAT_META[cat].label)} — ${BAY_PANES[cat].map((w) => WIDGETS[w]?.title ?? w).join(' + ')}`;
        return '<button class="seg' + (pulse ? ' attn' : '') + (ui.deckPanel === cat ? ' open' : '') + '" data-act="deck" data-cat="' + cat + '" aria-expanded="' + (ui.deckPanel === cat) + '" title="' + title + '">'
            + '<span class="ic" aria-hidden="true">' + CAT_META[cat].glyph + '</span>'
            + '<span class="t"><small>' + esc(CAT_META[cat].label) + (g.prov ? ' <span class="prov ' + g.prov + '">' + g.prov + '</span>' : '') + '</small><b>' + esc(g.v) + (g.sub ? ' <em>\u00b7 ' + esc(g.sub) + '</em>' : '') + '</b></span>'
            + '<span class="grow"></span>'
            + viz
            + '<span class="st st-' + g.st + '" aria-hidden="true"></span><span class="caret" aria-hidden="true">' + (ui.deckPanel === cat ? '\u25be' : '\u25b4') + '</span>'
            + '</button>';
    }
    function renderDeck(ps, ts) {
        const c = composition(ps, ts);
        const slots = $('#slots');
        const promotedByCat = new Map();
        for (const s of c.talonSlots) {
            if (s.w === 'feed')
                promotedByCat.set('recon', s.reason);
            else if (s.w === 'weather' || s.w === 'growth')
                promotedByCat.set('firewx', s.reason);
            else if (s.w === 'evac' || s.w === 'structures')
                promotedByCat.set('situation', s.reason);
            else if (s.w === 'fleet')
                promotedByCat.set('resources', s.reason);
            else if (s.w === 'events')
                promotedByCat.set('comms', s.reason);
        }
        const cutLive = cutHazardState(ps, ts).live;
        const glances = CAT_ORDER.map((cat) => bayGlance(cat, ps, ts));
        const pulses = CAT_ORDER.map((cat, i) => (promotedByCat.has(cat) && glances[i].st === 'needs') || (cat === 'situation' && (cutLive || !!ps.gate?.open)) || (cat === 'resources' && glances[i].st === 'needs'));
        const key = CAT_ORDER.map((cat, i) => `${cat}:${glances[i].v}:${glances[i].sub}:${glances[i].st}:${pulses[i] ? 1 : 0}`).join('|') + '#' + String(ui.deckPanel);
        if (changed('deck', key)) {
            slots.innerHTML = CAT_ORDER.map((cat, i) => segHtml(cat, glances[i], pulses[i], segViz(cat, ps), promotedByCat.get(cat) ?? '')).join('');
        }
        // L2: 320px non-scrolling 2-up Bento Stage with shared hairlines
        const panel = $('#deckPanel');
        const openCat = CAT_ORDER.find((cat) => cat === ui.deckPanel) ?? null;
        if (!openCat) {
            if (!panel.hidden) {
                captureDeckScroll();
                panel.hidden = true;
                panel.innerHTML = '';
                panel.dataset.w = '';
                for (const k of [...keys.keys()])
                    if (k.startsWith('w:panel:'))
                        keys.delete(k);
            }
        }
        else {
            const panes = BAY_PANES[openCat];
            const membersKey = panes.join('+');
            const needsRebuild = panel.hidden || panel.dataset.w !== openCat + '|' + membersKey;
            if (needsRebuild) {
                if (!panel.hidden && panel.dataset.w)
                    captureDeckScroll();
                panel.hidden = false;
                panel.dataset.w = openCat + '|' + membersKey;
                panel.innerHTML = panes.map((w) => '<article class="widget' + (w === 'feed' ? ' feed' : '') + '" data-slot="panel:' + w + '" data-w="' + w + '"><header></header><div class="wbody" tabindex="0"></div></article>').join('');
                for (const w of panes)
                    keys.delete('w:panel:' + w);
            }
            widgetChrome = 'panel';
            const arts = [...panel.querySelectorAll('.widget')];
            panes.forEach((w, idx) => renderWidget(arts[idx], { w, by: promotedByCat.has(openCat) && idx === 0 ? 'talon' : 'op', reason: promotedByCat.get(openCat) ?? '' }, ps, ts, idx === panes.length - 1));
            widgetChrome = 'dock';
            if (needsRebuild) {
                const mem = ui.deckMemory.get(openCat);
                if (mem) {
                    requestAnimationFrame(() => {
                        const bodies = [...panel.querySelectorAll('.wbody')];
                        mem.scroll.forEach((s, i) => { if (bodies[i])
                            bodies[i].scrollTop = s; });
                        if (mem.focusSel) {
                            const ft = panel.querySelector(mem.focusSel);
                            if (ft && (!document.activeElement || document.activeElement === document.body || panel.contains(document.activeElement))) {
                                ft.focus({ preventScroll: true });
                            }
                        }
                    });
                }
            }
        }
        // The feed wing: bottom-left docked PiP when a drone is airborne and 01 · Recon Bento is closed
        const wing = $('#feedWing');
        const droneUp = ps.units.some((u) => u.kind === 'drone' && (u.altitudeFt ?? 0) > 0);
        const panelHostsFeed = openCat === 'recon';
        if (droneUp && !openCat) {
            const wingBody = wing.querySelector('.wbody');
            const hostMisplaced = feedHost.parentElement !== wingBody;
            if (wing.hidden || wing.dataset.on !== '1' || hostMisplaced) {
                wing.hidden = false;
                wing.dataset.on = '1';
                wing.innerHTML = '<article class="widget glass feed" data-slot="wing:feed"><header></header><div class="wbody" tabindex="0"></div></article>';
                keys.delete('w:wing:feed');
            }
            widgetChrome = 'wing';
            renderWidget(wing.querySelector('.widget'), { w: 'feed', by: 'op', reason: '' }, ps, ts, false);
            widgetChrome = 'dock';
        }
        else if (!wing.hidden) {
            wing.hidden = true;
            wing.dataset.on = '';
            wing.innerHTML = '';
            if (engine.getPip() && !panelHostsFeed)
                engine.closeDronePip();
        }
        app.classList.toggle('has-deck', !!openCat);
        app.classList.toggle('has-wing', droneUp && !openCat);
        cardsRO ?? (cardsRO = (() => { const el = $('#cards'); const ro = new ResizeObserver(() => el.classList.toggle('overflows', el.scrollHeight > el.clientHeight + 4)); ro.observe(el); return ro; })());
    }
    let widgetChrome = 'panel';
    function widgetHeader(w, by, reason, extra = '', showClose = false) {
        const title = WIDGETS[w]?.title ?? w;
        const collapse = widgetChrome === 'panel' && showClose ? `<button class="btn icon sm ghost" data-act="deckclose" data-w="${w}" aria-label="Close panel" title="Close">${ic('close', 'sm')}</button>` : '';
        return `<h3 title="${by === 'talon' && reason ? `TALON promoted: ${esc(reason)}` : esc(title)}">${esc(title)}</h3><span class="grow"></span>${extra}${collapse}`;
    }
    function renderWidget(el, l, ps, ts, showClose = false) {
        const body = el.querySelector('.wbody');
        const head = el.querySelector('header');
        const key = `w:${el.dataset.slot}`;
        if (l.w === 'feed')
            return renderFeed(el, head, body, l, ps, ts, showClose);
        let html = '';
        let extra = '';
        let k;
        if (l.w === 'recon') {
            const drones = ps.units.filter((u) => u.kind === 'drone');
            const dets = ps.layers.filter((x) => x.group === 'detections' || x.group === 'assets');
            k = [drones.map((d) => [d.id, d.status, d.altitudeFt, d.info.battery]), dets.map((x) => x.id)];
            html = `<div class="wx two">
        ${drones.slice(0, 2).map((d) => `<div class="cell"><small>${esc(d.id)} · UAS<span class="prov measured"${provTitle('measured')}>mea</span></small><b>${(d.altitudeFt ?? 0) > 0 ? `${fmtN(d.altitudeFt)} ft · ${typeof d.info.battery === 'number' ? `${d.info.battery}%` : 'batt –'}` : 'Docked · ready'}</b></div>`).join('')}
        <div class="cell"><small>S-7 Mast<span class="prov measured"${provTitle('measured')}>mea</span></small><b>LWIR 360° · Live</b></div>
        <div class="cell"><small>Mesh / Link<span class="prov measured"${provTitle('measured')}>mea</span></small><b>${(ps.telemetry.status?.value ?? '').includes('drone-only') ? 'Drone LOS only' : 'GOES-18 + LOS'}</b></div>
      </div>
      <div style="margin-top:8px;display:grid;gap:4px">
        ${dets.slice(0, 3).map((x) => `<div class="srow"><i class="dot ${x.group === 'detections' ? 'warn' : 'ok'}"></i><span style="color:var(--text-1)">${esc(x.name ?? x.id)}</span><span style="margin-left:auto" class="mono">${fmtT(x.since)}</span></div>`).join('')}
      </div>`;
            extra = `<span class="prov measured"${provTitle('measured')}>mea</span>`;
        }
        else if (l.w === 'weather') {
            const T = ps.telemetry;
            k = [T, l.reason];
            const cell = (label, v, cls = '') => (v ? `<div class="cell ${cls}"><small>${label}${v.basis ? `<span class="prov ${v.basis}"${provTitle(v.basis)}>${v.basis.slice(0, 3)}</span>` : ''}</small><b>${esc(v.value)}</b></div>` : '');
            const w = T.wind;
            const gust = w ? Number((/G\s*(\d+)/i.exec(w.value) ?? [])[1] ?? 0) : 0;
            const num = (v) => { const m = v?.match(/(\d+(?:\.\d+)?)/); return m ? Number(m[1]) : null; };
            for (const [key2, val] of [['wind', w ? num(w.value) : null], ['rh', T.rh ? num(T.rh.value) : null]]) {
                if (val === null)
                    continue;
                const arr = wxHist.get(key2) ?? [];
                if (!arr.length || arr[arr.length - 1][0] < ps.t - 0.4)
                    arr.push([ps.t, val]);
                wxHist.set(key2, arr.filter((q) => q[0] <= ps.t + 1e-6));
            }
            const trend = (key2, label, unit) => {
                const pts = (wxHist.get(key2) ?? []).filter((q) => q[0] <= ps.t + 1e-6);
                return pts.length >= 2 ? `<span class="wxt">${label} ${spark(pts)}<b class="num">${pts[pts.length - 1][1]}${unit}</b></span>` : '';
            };
            html = `<div class="wx two">${w ? `<div class="cell wide">${windRose(w.dir ?? 0, gust)}<div style="min-width:0"><small style="font-size:var(--fs-micro);color:var(--text-3);display:flex;gap:6px">Wind<span class="prov measured"${provTitle('measured')}>mea</span></small><b style="font:var(--fw-semibold) var(--fs-title)/1.15 var(--font-mono)">${esc(w.value)}</b></div></div>` : ''}${cell('RH', T.rh)}${cell('Temp', T.temp)}${cell('Fuel', T.fuel)}${cell('Spread', T.spread) || cell('Danger', T.status)}</div>
        ${trend('wind', 'Wind', '') || trend('rh', 'RH', '%') ? `<div class="wxtrend" title="Observed this session (MEA) — the trail follows the clock/scrub">${trend('wind', 'Wind', '')}${trend('rh', 'RH', '%')}</div>` : ''}
        ${T.status ? `<div class="srow" style="margin-top:4px"><i class="dot ${T.status.level === 'bad' ? 'bad' : T.status.level === 'warn' ? 'warn' : 'ok'}"></i>${esc(T.status.value)}</div>` : ''}`;
        }
        else if (l.w === 'fleet') {
            const drones = ps.units.filter((u) => u.kind === 'drone');
            const list = drones.length ? drones : ps.units;
            k = [list, Math.floor(ps.t * 2)];
            for (const u of ps.units) {
                const b = typeof u.info.battery === 'number' ? u.info.battery : null;
                if (b === null)
                    continue;
                const arr = batHist.get(u.id) ?? [];
                if (!arr.length || arr[arr.length - 1][0] < ps.t - 0.4)
                    arr.push([ps.t, b]);
                batHist.set(u.id, arr.filter((p) => p[0] <= ps.t + 1e-6));
            }
            html = list.map((u) => unitRow(u, ps.t)).join('');
            extra = `<span class="prov measured"${provTitle('measured')}>mea</span><span class="chip">${list.length}</span>`;
        }
        else if (l.w === 'units') {
            const ground = ps.units.filter((u) => u.kind !== 'drone');
            const list = ground.length ? ground : ps.units;
            k = [list, Math.floor(ps.t * 2)];
            html = list.map((u) => unitRow(u, ps.t)).join('');
            extra = `<span class="prov measured"${provTitle('measured')}>mea</span><span class="chip">${list.length}</span>`;
        }
        else if (l.w === 'evac') {
            const b = player.boardAt('evac');
            k = [b, ps.committed, ps.primary, ps.planVersion, ps.revisionOutcome];
            const sw = { z1: 'var(--map-red)', z2: 'var(--map-amber)', z3: 'var(--map-ok)' };
            const cp = sit.layers.find((l2) => l2.id === 'cut-prev');
            const cpSpec = cp?.spec;
            const wasCut = cpSpec?.type === 'marker' ? /T\+\d{1,2}:\d{2}/.exec(cpSpec.title ?? '')?.[0] : undefined;
            const revKnown = !!wasCut && !!growth && growth.switchAt !== null && (ps.t >= growth.switchAt || ps.hindsight);
            html = b
                ? `${(b.zones ?? []).map((z) => `<div class="zrow"><b><i class="sw" style="${z.state === 'proposed' ? `background:transparent;border:1.5px dashed ${sw[z.id] ?? 'var(--text-3)'};box-sizing:border-box` : `background:${sw[z.id] ?? 'var(--text-3)'}`}"></i>${esc(z.name)} · ${esc(z.kind)}${z.state === 'proposed' ? ' <span class="chip" style="height:18px" title="Drawn on the plan, not yet authorized — hollow dashed swatch vs committed solid">proposed</span>' : ''}</b><small>${z.households ? `${z.households} ${z.households === 1 ? 'home' : 'homes'}` : ''}${typeof z.cleared === 'number' ? ` · <b class="num" style="display:inline;color:var(--text-1)">${z.cleared}%</b>` : ''}</small>${typeof z.cleared === 'number' ? `<div class="bar"><i style="--fill:${(z.cleared / 100).toFixed(2)}"></i></div>` : ''}</div>`).join('')}
          ${(b.routes ?? []).map((r) => {
                    const was = wasCut && revKnown && /T\+/i.test(r.status) && !r.status.includes(wasCut) ? ` <span class="was">(was ${wasCut})</span>` : '';
                    return `<div class="srow"><i class="dot ${r.level ?? 'muted'}"></i><span style="color:var(--text-1)">${esc(r.name)}</span><span style="margin-left:auto">${esc(r.status)}${was}</span></div>`;
                }).join('')}
          ${b.choke ? `<div class="srow"><i class="dot ${b.choke.level}"></i>${esc(b.choke.text)}</div>` : ''}${b.alerts ? `<div class="srow"><i class="dot ${b.alerts.level}"></i>${esc(b.alerts.text)}</div>` : ''}`
                : `<div class="wx two"><div class="cell wide"><small>Primary Corridor<span class="prov authored"${provTitle('authored')}>aut</span></small><b>Encinal Cyn Rd → PCH · Open</b></div><div class="cell"><small>North Alternate</small><b>Mulholland Hwy</b></div><div class="cell"><small>Order Posture</small><b>Clear · No active gate</b></div></div>`;
            const z1 = b?.zones?.find((z) => typeof z.cleared === 'number');
            extra = `${b ? `<span class="prov authored"${provTitle('authored')}>aut</span>` : ''}${z1 ? `<span class="chip num" title="Zone 1 cleared">${z1.cleared}%</span>` : ''}`;
        }
        else if (l.w === 'growth') {
            k = [Math.round(ps.t * 2), ps.hindsight, ps.layers.some((x) => x.id === 'fire-rev')];
            html = growth
                ? `${growthChart(growth, ps)}<div class="clegend" style="margin-top:4px"><span><i style="background:var(--map-fire)"></i>Burned</span><span><i style="border-top:2px solid var(--map-fire)"></i>+15m</span><span><i style="border-top:2px dashed var(--map-fire)"></i>+30m</span><span><i style="border-top:2px dotted var(--map-red)"></i>+60m</span></div>`
                : `<div class="wx two"><div class="cell"><small>Burned Area<span class="prov modeled"${provTitle('modeled')}>mod</span></small><b>Not sized</b></div><div class="cell"><small>+60m Isochrone</small><b>No active front</b></div><div class="cell wide"><small>Terrain Fuel Model</small><b>Chaparral · USGS 3DEP DEM ready</b></div></div>`;
            const st = engine.getFieldStats();
            extra = `<span class="prov modeled"${provTitle('modeled')}>mod</span>${st ? `<span class="chip num" title="Burned so far · modeled">${fmtN(st.reachedArea / 4046.86)} ac</span>` : ''}`;
        }
        else if (l.w === 'structures') {
            const risk = structureRisk(ps);
            const now = ps.t;
            const reached = risk?.filter((x) => x.t <= now).length ?? 0;
            const in60 = risk?.filter((x) => x.t > now && x.t <= now + 60).length ?? 0;
            k = [risk?.map((x) => x.i + ':' + Math.round(x.t * 4)), structOpen, Math.round(ps.t * 2)];
            const rows = risk ?? [];
            const shown = structOpen ? rows : rows.filter((x) => x.t > now).slice(0, 6);
            const remain = structOpen ? 0 : rows.filter((x) => x.t > now).length - shown.length;
            const dotSlice = rows.slice(0, 56);
            html = rows.length
                ? `<div class="dots" title="Structure exposure timeline · red reached · amber inside +60 min">${dotSlice.map((x) => `<i${x.t <= now ? ' class="bad"' : x.t <= now + 60 ? ' class="warn"' : ''}></i>`).join('')}</div>
           ${reached ? `<div class="srow"><i class="dot bad"></i><span style="color:var(--text-1)">${reached} reached</span></div>` : ''}
           ${shown.length ? shown.map((x) => x.t <= now
                    ? `<div class="srow"><i class="dot bad"></i><span>H-${x.i} · reached ${fmtT(x.t)}</span></div>`
                    : `<div class="srow"><i class="dot warn"></i><span>H-${x.i}</span><span style="margin-left:auto" class="num">${fmtDur(x.t - now)}</span></div>`).join('') : '<div class="empty">No structure inside the projection.</div>'}
           ${remain > 0 ? `<button class="srow" data-act="structoggle" style="width:100%;background:transparent;border:0;color:var(--talon-ink)">+ ${remain} more in the projection</button>` : structOpen && rows.length > 6 ? `<button class="srow" data-act="structoggle" style="width:100%;background:transparent;border:0;color:var(--talon-ink)">Collapse</button>` : ''}`
                : '<div class="empty">No structures threatened.</div>';
            extra = `<span class="prov modeled"${provTitle('modeled')}>mod</span><span class="chip num" title="Structures inside the +60-minute projection">${in60} in +60</span>`;
        }
        else if (l.w === 'bridge') {
            const rows = bridgeRows();
            const ver = ps.planVersion;
            const syncEntries = rows.map((b) => {
                const entry = ui.takSync.get(takSyncKey(b.id, ver));
                return entry ? `${b.id}:v${entry.version}@${entry.at.toFixed(2)}` : `${b.id}:0`;
            });
            k = [ui.runId, ui.sit, ver, rows.map((r) => r.id), syncEntries];
            html = rows.length
                ? `<div class="bridge bento-bridge">${rows.map((b) => {
                    const synced = ui.takSync.get(takSyncKey(b.id, ver));
                    return `<div class="brow compact" data-drone="${esc(b.drone ?? '')}" data-layers="${esc(b.layers ?? '')}">
            <div class="bhead"><b>${esc(b.name)}</b><span class="chip" style="height:18px;flex:none">${esc(b.net)}</span>${synced ? `<span class="chip" style="height:18px;color:var(--done)" title="Simulated local TAK sync (exercise) · ${esc(synced.wall)}">✓ TAK synced (sim · v${ver})</span>` : ''}</div>
            <div class="bacts"><span class="brole" style="margin-right:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(b.tag)}</span><button class="btn ghost sm" data-act="hail" data-id="${esc(b.id)}" title="Hail ${esc(b.name)}">${ic('mic', 'xs')}Hail</button><button class="btn ghost sm" data-act="takpush" data-id="${esc(b.id)}" title="Simulated local ATAK sync (exercise)">${ic('pin', 'xs')}${synced ? 'Synced (sim)' : 'TAK'}</button></div>
          </div>`;
                }).join('')}</div>`
                : `<div class="wx two">${ps.units.slice(0, 4).map((u) => `<div class="cell"><small>${esc(u.id)} · TAC NET</small><b>${esc(u.status ?? 'standby')}</b></div>`).join('')}</div>`;
            extra = `<span class="prov authored"${provTitle('authored')}>aut</span>`;
        }
        else if (l.w === 'events') {
            const mk = talon.markers(ps.t, ui.review ? sit.clock.end : Math.max(ui.liveT, ps.t)).filter((m) => m.kind !== 'answer');
            k = [mk.map((m) => [m.t, m.label, m.future])];
            html = mk.length ? mk.map((m) => `<button class="erow ${m.future ? 'future' : ''}" data-act="jump" data-t="${m.t}"><time>${fmtT(m.t)}</time><i class="dot ${m.kind === 'interrupt' ? 'critical' : m.kind === 'ask' ? 'needs' : m.kind === 'dissent' ? 'needs' : 'done'}"></i><span>${esc(m.label)}</span></button>`).join('') : '<div class="empty">No events yet.</div>';
        }
        if (changed(key, [l, k, showClose])) {
            head.innerHTML = widgetHeader(l.w, l.by, l.reason, extra, showClose);
            body.innerHTML = html;
        }
    }
    function unitRow(u, t) {
        const st = u.status === 'enroute' ? 'working' : u.status === 'alert' ? 'needs' : u.status === 'standby' ? '' : 'done';
        const hist = (batHist.get(u.id) ?? []).filter((p) => p[0] <= t + 1e-6);
        const batVal = typeof u.info.battery === 'number' ? u.info.battery : null;
        const batMark = batVal !== null
            // B1 red discipline: <25% is a handover floor (amber), not life safety — red stays
            // reserved for auto-land / link-lost failure states, which this board has none of.
            ? `${unitPips(batVal)}${spark(hist)}<span class="batt ${batVal < 25 ? 'low' : batVal < 55 ? 'warn' : ''}" title="Battery ${batVal}%${batVal < 25 ? ' · below the 25% handover floor' : ''} · trail observed this session (MEA)">${batVal}%</span>`
            : (u.kind === 'drone' ? '<span class="eta">batt –</span>' : '');
        const eta = u.arrives && u.kind !== 'drone' ? `ETA ${fmtDur(u.arrives - t)}` : '';
        const metric = [batMark, eta ? `<span class="eta">${esc(eta)}</span>` : ''].filter(Boolean).join('');
        const hlCls = ui.sel?.kind === 'unit' && ui.sel.id === u.id ? ' hl' : '';
        return `<button class="urow${hlCls}" data-act="unit" data-unit="${u.id}" data-batt="${batVal !== null ? batVal : ''}" data-hl="${u.id}">${ic(u.kind === 'drone' ? 'drone' : u.kind === 'dozer' ? 'dozer' : u.kind === 'law' ? 'law' : u.kind === 'crew' ? 'crew' : 'engine', 'xs')}<b>${esc(u.id)}</b><span class="urow-role"><i class="dot ${st}" style="display:inline-block;width:6px;height:6px;margin-right:6px;vertical-align:1px"></i>${esc(u.detail ?? u.status ?? '')}</span><span class="urow-metric">${metric}</span></button>`;
    }
    function renderFeed(el, head, body, l, ps, ts, showClose = false) {
        const drones = ps.units.filter((u) => u.kind === 'drone' && (u.altitudeFt ?? 0) > 0);
        const want = drones.find((d) => d.id === ui.feedDrone)?.id ?? drones.find((d) => d.id === ts.feedSuggestion?.drone)?.id ?? drones[0]?.id ?? null;
        const sensor = ui.feedSensor ?? (ts.feedSuggestion?.drone === want ? ts.feedSuggestion?.sensor : null) ?? 'eo';
        if (changed(`w:${el.dataset.slot}`, [l, drones.map((d) => d.id), want, sensor, showClose])) {
            head.innerHTML = widgetHeader('feed', l.by, l.by === 'talon' ? '' : '', `${drones.length > 1 ? `<div class="toolseg" role="group" aria-label="Drone">${drones.map((d) => `<button data-act="feeddrone" data-unit="${d.id}" aria-pressed="${d.id === want}">${esc(d.id.replace('FT-', ''))}</button>`).join('')}</div>` : `<span class="chip">${esc(want ?? '–')}</span>`}<div class="toolseg" role="group" aria-label="Sensor"><button data-act="sensor" data-s="eo" aria-pressed="${sensor === 'eo'}">EO</button><button data-act="sensor" data-s="ir" aria-pressed="${sensor === 'ir'}">IR</button></div>`, showClose);
            if (feedHost.parentElement !== body) {
                body.innerHTML = '';
                body.appendChild(feedHost);
            }
            if (!want)
                feedHost.innerHTML = '<div class="empty">No drone airborne.</div>';
        }
        if (!want)
            return void (engine.getPip() && engine.closeDronePip());
        const pip = engine.getPip();
        if (!pip || pip.drone !== want || !feedHost.querySelector('.tte-pip')) {
            feedHost.innerHTML = '';
            try {
                engine.openDronePip(want, { host: feedHost, bar: false });
            }
            catch {
                /* drone left */
            }
        }
        if (engine.getPip()?.sensor !== sensor)
            engine.setPipSensor(sensor);
    }
    // ------------------------------------------------------------------ inspector (interrogate any mark)
    function renderInspector(ps) {
        const s = ui.sel;
        const el = $('#inspector');
        if (!changed('insp', [s, s?.kind === 'unit' ? ps.units.find((u) => u.id === s.id) : null, s?.kind === 'layer' ? ps.layers.find((l) => l.id === s.id) : null, ps.committed, ps.primary, Math.floor(ps.t)]))
            return;
        if (!s)
            return void (el.hidden = true);
        el.hidden = false;
        let title = '', sub = '', facts = [], acts = '';
        const pv = (p) => (p ? `<span class="prov ${p.basis}"${provTitle(p.basis)}>${p.basis}</span> ${esc(p.source)}` : '–');
        if (s.kind === 'layer') {
            const L = ps.layers.find((l) => l.id === s.id);
            const def = sit.layers.find((l) => l.id === s.id?.replace(/^draft:/, ''));
            if (!L || !def)
                return void ((ui.sel = null), (el.hidden = true));
            title = L.name ?? def.name ?? L.id;
            sub = L.group === 'planDraft' ? 'Draft revision · awaiting approval' : L.state === 'proposed' ? 'Proposed · not authorized' : L.state === 'compromised' ? 'Compromised' : 'In force';
            facts = [['Basis', pv(L.provenance)], ['Owner', esc(OWNER[L.group] ?? 'Situation')], ['Since', `${fmtT(L.since)}${L.updated > L.since ? ` · updated ${fmtT(L.updated)}` : ''}`], ['State', esc(L.state)]];
            const lp = layerPoint(sit, s.id);
            if (lp)
                facts.push(['Position', `<span class="num">${esc(latlon(lp))}</span>`]);
            const spec = def.spec;
            if (spec.type === 'marker' && spec.detail)
                facts.unshift(['Detail', esc(spec.detail)]);
            if (def.route && canDecide()) {
                if (ps.primary === def.route)
                    acts = `<span class="chip ok">Primary egress</span>`;
                else if (!ps.committed && ps.gate?.open)
                    acts = `<button class="btn sm" data-act="route" data-route="${def.route}">Make primary (edits the proposal)</button>`;
                else if (ps.committed)
                    acts = `<button class="btn sm" data-act="route" data-route="${def.route}">Propose as primary (stages a draft)</button>`;
            }
        }
        else if (s.kind === 'unit') {
            const u = ps.units.find((x) => x.id === s.id);
            if (!u)
                return void ((ui.sel = null), (el.hidden = true));
            title = `${u.id}${u.name ? ` · ${u.name}` : ''}`;
            sub = `${u.type ?? u.kind}${u.info.role ? ` · ${u.info.role}` : ''}`;
            facts = [['Status', esc(u.status ?? 'active')], ['Task', esc(u.detail ?? '–')], ['Basis', pv(u.provenance)]];
            const up = engine.getUnitPosition(u.id);
            if (up)
                facts.push(['Position', `<span class="num">${esc(latlon(up))}</span>`]);
            if (u.arrives && u.kind !== 'drone')
                facts.push(['Arrives', `${fmtT(u.arrives)} · in ${fmtDur(u.arrives - ps.t)}`]);
            if (u.info.battery !== undefined)
                facts.push(['Battery', `${u.info.battery}%`]);
            if (u.info.payload)
                facts.push(['Payload', esc(u.info.payload)]);
            acts = `<button class="btn sm" data-act="message" data-unit="${u.id}">${ic('chat', 'xs')}Message</button><button class="btn sm" data-act="flyunit" data-unit="${u.id}">Show</button>${u.kind === 'drone' && (u.altitudeFt ?? 0) > 0 ? `<button class="btn sm" data-act="feeddrone" data-unit="${u.id}">Open feed</button>` : ''}`;
        }
        else {
            title = s.info?.title ?? 'Location';
            sub = s.info?.sub ?? '';
            facts = Object.entries(s.info ?? {}).filter(([k2]) => k2 !== 'title' && k2 !== 'sub');
        }
        const askQ = s.kind === 'unit' ? `Status of ${s.id}` : s.kind === 'layer' ? `${title}: what changed?` : null;
        const askBtn = askQ ? `<button class="btn sm ghost" data-act="askabout" data-q="${esc(askQ)}" title="Prefill the composer with this in context">${ic('chat', 'xs')}Ask TALON</button>` : '';
        el.innerHTML = `<header><div class="grow"><h2>${esc(title)}</h2><div class="sub">${esc(sub)}</div></div><button class="btn icon sm ghost" data-act="closeinsp" aria-label="Close">${ic('close', 'sm')}</button></header><dl class="facts">${facts.map(([k2, v]) => `<dt>${esc(k2)}</dt><dd>${v}</dd>`).join('')}</dl>${acts || askBtn ? `<div class="acts">${acts}${askBtn}</div>` : ''}`;
        positionInspector();
    }
    function positionInspector() {
        const el = $('#inspector');
        if (!el || el.hidden)
            return;
        const topR = $('#topbar').getBoundingClientRect();
        const toolsR = app.querySelector('details.tools').getBoundingClientRect();
        const dockR = $('#dock').getBoundingClientRect();
        const tl = $('#timeline');
        const tlR = !tl.hidden ? tl.getBoundingClientRect() : null;
        const deck = $('#deckPanel');
        const deckR = !deck.hidden ? deck.getBoundingClientRect() : null;
        const wing = $('#feedWing');
        const wingR = !wing.hidden ? wing.getBoundingClientRect() : null;
        const railR = $('#rail').getBoundingClientRect();
        const panel = $('#panel');
        const panelR = panel.getBoundingClientRect();
        const cards = $('#cards');
        const cardsR = cards.getBoundingClientRect();
        const hudR = $('#hudBearing')?.getBoundingClientRect();
        const rightBound = Math.min(railR.left, panelR.width > 0 ? panelR.left : railR.left, cardsR.width > 0 ? cardsR.left : railR.left) - 8;
        const inspW = Math.min(300, Math.max(220, rightBound - 12));
        el.style.width = `${inspW}px`;
        const bottomLeft = Math.min(dockR.top - 8, tlR && tlR.height > 0 ? tlR.top - 8 : Infinity, deckR && deckR.height > 0 ? deckR.top - 8 : Infinity, wingR && wingR.height > 0 ? wingR.top - 8 : Infinity);
        const belowTop = Math.max(topR.bottom + 8, toolsR.bottom + 8);
        const belowAvail = bottomLeft - belowTop;
        const besideLeft = toolsR.right + 10;
        const besideTop = Math.max(topR.bottom + 8, toolsR.top);
        const besideLimitX = hudR && hudR.width > 0 ? Math.min(rightBound, hudR.left - 8) : rightBound;
        if (belowAvail < 185 && besideLeft + inspW <= besideLimitX) {
            const besideBottom = Math.min(dockR.top - 8, tlR && tlR.height > 0 ? tlR.top - 8 : Infinity, deckR && deckR.height > 0 && besideLeft < deckR.right ? deckR.top - 8 : Infinity);
            el.style.left = `${Math.round(besideLeft)}px`;
            el.style.top = `${Math.round(besideTop)}px`;
            el.style.maxHeight = `${Math.max(150, Math.floor(besideBottom - besideTop))}px`;
        }
        else {
            el.style.left = `${Math.max(12, Math.round(toolsR.left))}px`;
            el.style.top = `${Math.round(belowTop)}px`;
            el.style.maxHeight = `${Math.max(140, Math.floor(belowAvail))}px`;
        }
    }
    // ------------------------------------------------------------------ attention: TALON points at the map
    function evPoint(e) {
        if (e.unit)
            return engine.getUnitPosition(e.unit);
        if (e.point)
            return e.point;
        if (e.layers?.length)
            return layerPoint(sit, e.layers[0]);
        return null;
    }
    function renderAttention(ts) {
        const hov = ui.hoverEv;
        const ev = hov ? hov.ev[0] : ts.attention?.evidence;
        const label = hov ? hov.label : ts.attention ? ts.attention.evidence.label : '';
        const p = ev ? evPoint(ev) : null;
        const k = [p?.map(Math.round), label, !!hov];
        if (!changed('att', k))
            return;
        engine.setOverlayLayer('talon:focus', p ? { type: 'marker', position: p, icon: 'focus', tone: 'violet', title: ev?.layers?.length || ev?.unit ? '' : `TALON · ${label.toUpperCase()}` } : null, { fadeMs: 200 });
        const ids = hov ? hov.ev.flatMap((e) => e.layers ?? []) : null;
        engine.setLayerEmphasis(ids && ids.length ? [...ids, 'talon:focus', 'labels'] : null, 220);
        engine.highlightUnit(hov ? hov.ev.find((e) => e.unit)?.unit ?? null : null);
    }
    function evidenceFor(ref) {
        const [scope, idx] = ref.split('|');
        let list;
        if (scope.startsWith('e:'))
            list = talon.state().log.find((e) => e.id === scope.slice(2))?.evidence;
        else
            list = talon.item(scope)?.evidence;
        const e = list?.[Number(idx)];
        return e ? [e] : [];
    }
    function showOnMap(ev) {
        const p = ev.map(evPoint).find(Boolean);
        if (p)
            engine.flyTo({ target: p, range: 1700, pitch: 56, durationMs: 1200 });
    }
    // ------------------------------------------------------------------ popovers
    function openPop(name, anchor) {
        const anchorRect = anchor.getBoundingClientRect();
        const railAnchor = name === 'agents' ? anchor.closest('#rail') : null;
        closePop();
        ui.pop = name;
        const pop = document.createElement('div');
        pop.className = 'pop glass';
        if (railAnchor)
            pop.classList.add('rail-agents');
        // E3: transform-origin follows the anchor — topbar popovers grow from the top centre,
        // rail popovers keep the default top right.
        if (name === 'sit' || name === 'arc' || name === 'dev')
            pop.classList.add('from-top');
        pop.id = 'pop';
        pop.setAttribute('role', name === 'sit' || name.startsWith('slot:') || name === 'agents' ? 'menu' : 'dialog');
        pop.innerHTML = popContent(name);
        app.appendChild(pop);
        const r = anchorRect;
        const pr = pop.getBoundingClientRect();
        const topMin = $('#topbar').getBoundingClientRect().bottom + 8;
        const tlEl = $('#timeline');
        const botMax = Math.min($('#dock').getBoundingClientRect().top, tlEl && !tlEl.hidden ? tlEl.getBoundingClientRect().top : Infinity) - 8;
        const rightMax = (name === 'dev' ? innerWidth - 8 : $('#rail').getBoundingClientRect().left - 10) - pr.width;
        if (name === 'dev') {
            // The dev menu anchors top-right, under the topbar.
            pop.style.top = `${clamp(r.bottom + 8, topMin, Math.max(topMin, botMax - pr.height))}px`;
            pop.style.left = `${clamp(innerWidth - pr.width - 12, 8, Math.max(8, innerWidth - pr.width - 8))}px`;
            return schedule();
        }
        const right = r.left > innerWidth / 2;
        pop.style.top = `${clamp(name.startsWith('slot:') ? r.top - pr.height - 8 : right && !name.startsWith('slot') && name !== 'sit' ? r.top : r.bottom + 8, topMin, Math.max(topMin, botMax - pr.height))}px`;
        const left = railAnchor ? railAnchor.getBoundingClientRect().left - pr.width - 10 : right && name !== 'sit' ? r.left - pr.width - 10 : r.left;
        pop.style.left = `${clamp(left, 8, Math.max(8, rightMax))}px`;
        schedule();
    }
    /** P2 command bridge (ICS-205): hovering a leader row brushes their paired drone and
     *  net target on the map — the person ↔ machine pairing, glanceable. */
    let brushKey = '';
    function bridgeRows() {
        return (sit.meta.bridge ?? []);
    }
    function closePop() {
        document.getElementById('pop')?.remove();
        if (ui.pop) {
            if (brushKey) {
                engine.highlightUnit(null);
                engine.setLayerEmphasis(null, 220);
                brushKey = '';
            }
            ui.pop = null;
            schedule();
        }
    }
    function popContent(name) {
        if (name === 'study-role') {
            return ui.study ? renderStudyRolePopHtml(ui.study) : `<p>No active Phase 5 Study session. Launch one from the Incidents menu.</p>`;
        }
        if (name === 'watch')
            return `<h3 class="caps">Watch menu</h3>
      <button class="menu-item" data-act="review">${ui.review ? 'Exit review' : 'After-action review'}</button>
      <button class="menu-item" data-act="pop" data-pop="sit">Phase 5 Study &amp; Checkpoints</button>
      <button class="menu-item" data-act="scrub">Incident timeline</button>
      <button class="menu-item" data-act="pop" data-pop="authority">Authority and airspace</button>
      <button class="menu-item" data-act="pop" data-pop="agents">TALON activity</button>
      <button class="menu-item" data-act="pop" data-pop="settings">Display and sound</button>
      <button class="menu-item" data-act="keys">Keyboard shortcuts</button>`;
        if (name === 'sit')
            return `<div class="caps" style="padding:4px 8px">Incidents · Encinal Canyon (Baseline)</div><button class="menu-item" data-act="situation" data-sit="random"><span class="chip" style="height:20px;flex:none">ANY</span><span><b>Assign me a situation</b><small>Random training incident</small></span></button>${SITUATIONS.map((s) => `<button class="menu-item" role="menuitemradio" aria-checked="${s.id === ui.sit && !ui.study}" data-act="situation" data-sit="${s.id}"><span class="chip" style="height:20px;flex:none">${s.sid}</span><span><b>${s.name}</b><small>${s.sub}</small></span></button>`).join('')}
      <div class="caps ghead" style="padding:8px 8px 4px">Phase 5 Studies · Coordination &amp; Attention (Sim)</div>
      ${STUDY_CATALOG.map((c) => `<button class="menu-item" role="menuitemradio" aria-checked="${ui.study?.state.checkpoint === c.checkpoint}" data-act="study-launch" data-cp="${c.checkpoint}"><span class="chip" style="height:20px;flex:none">${c.sid}</span><span><b>${esc(c.name)}</b><small>${esc(c.sub)}</small></span></button>`).join('')}`;
        if (name === 'agents') {
            // The One task list: agents with their live lines, then what is waiting on you.
            const ts = talon.state();
            const mine = ts.open.filter((o) => !o.item.reraise);
            const routed = ts.open.filter((o) => o.item.reraise);
            return `<h3 class="caps">TALON agents</h3>
        ${ts.agents.map((a) => `<button class="menu-item" data-act="agent" data-agent="${a.id}"><i class="dot ${a.status === 'idle' ? '' : a.status}" style="margin-top:5px"></i><span><b>${esc(a.name)}</b><small>${esc(a.line)}</small></span></button>`).join('')}
        ${mine.length ? `<div class="caps ghead">Waiting on you</div>${mine.map((o) => `<button class="menu-item" data-act="panel"><i class="dot needs" style="margin-top:5px"></i><span><b>${esc(talon.text(o.item.title, player.getTime()))}</b><small>${esc(talon.agentName(o.item.agent))} · waits for you</small></span></button>`).join('')}` : `<div class="caps ghead">Nothing needs you${ts.handled ? ` · ${ts.handled} handled under standing orders` : ''}</div>`}
        ${routed.map((o) => `<div class="menu-item" style="cursor:default"><i class="dot working" style="margin-top:5px"></i><span><b>${esc(o.item.title)}</b><small>routed to ${esc(o.item.reraise.to)} · you are copied</small></span></div>`).join('')}<div class="caps ghead">Inputs TALON works from</div><p style="margin:0 4px 8px;color:var(--text-2);font-size:var(--fs-caption)">S-7 LWIR mast · FT-01/02 EO+IR gimbals · RAWS wind/RH/temp · burn-permit registry · CAD status · run cards. Every derived number carries its basis (MEA/MOD/AUT) on screen.</p>`;
        }
        if (name === 'dev') {
            // The harness/dev menu — keyboard only (Ctrl+Shift+D or backtick). Never on the product surface.
            const phases = sit.phases.map((p, i) => {
                const t = player.phaseStart(i);
                return `<button class="menu-item" data-act="jump" data-t="${t}"><span><b>${esc(p.id)} · ${esc(p.name)}</b><small>${Number.isFinite(t) ? fmtT(t) : 'gated — needs the decision'}</small></span></button>`;
            }).join('');
            return `<h3 class="caps">Dev · exercise harness</h3>
        <div class="caps ghead">Jump to situation</div>${SITUATIONS.map((s) => `<button class="menu-item" role="menuitemradio" aria-checked="${s.id === ui.sit}" data-act="situation" data-sit="${s.id}"><span class="chip" style="height:20px;flex:none">${s.sid}</span><span><b>${s.name}</b></span></button>`).join('')}
        <div class="caps ghead">Jump to phase · ${esc(SITUATIONS.find((x) => x.id === ui.sit)?.name ?? '')}</div>${phases}
        <div class="caps ghead">Exercise clock</div>
        <div style="display:flex;gap:6px;padding:0 4px;flex-wrap:wrap">
          <button class="btn sm" data-act="play" aria-pressed="${ui.playing}">${ui.playing ? 'Pause' : 'Run'}</button>
          <button class="btn sm" data-act="speed">${ui.speed}×</button>
          <button class="btn sm" data-act="beat">Next beat</button>
          <button class="btn sm" data-act="autopilot" aria-pressed="${ui.autopilot}">Autopilot</button>
          <button class="btn sm" data-act="replay">${ic('play', 'xs')}Replay</button>
        </div>`;
        }
        if (name === 'arc') {
            // The journey, on demand: the operator follows the incident, not the process.
            const ps = player.getState();
            const cur = ps.phaseIndex;
            const rows = sit.phases.map((p, i) => {
                const start = player.phaseStart(i);
                const state = i < cur ? 'done' : i === cur ? 'now' : Number.isFinite(start) ? 'next' : 'wait';
                const label = state === 'done' ? 'done' : state === 'now' ? 'current' : state === 'next' ? 'pending' : `waiting on ${p.after ? 'your decision' : 'the exercise'}`;
                return `<button class="menu-item" data-act="jump" data-t="${start}" ${Number.isFinite(start) && state !== 'now' ? '' : 'disabled'}>
          <span><b>${esc(p.name)}</b><small>${Number.isFinite(start) ? fmtT(start) : 'not started'}${p.gate ? ` · gate ${fmtT(p.gate.expires)}` : ''}</small></span>
          <span class="chip ${state === 'now' ? 'needs' : state === 'done' ? 'ok' : ''}" style="height:20px">${label}</span></button>`;
            }).join('');
            return `<h3 class="caps">Incident journey</h3><p style="margin:0 0 10px;color:var(--text-2);font-size:var(--fs-caption);max-width:320px">Where the incident stands. The console shows what is happening now; this is the record and what is pending.</p>${rows}${sit.meta.refs?.length ? `<div class="caps ghead">Cross-incident references</div>${sit.meta.refs.map((r) => `<div class="menu-item" style="cursor:default"><span><small>${esc(r)}</small></span></div>`).join('')}` : ''}`;
        }
        if (name.startsWith('slot:')) {
            const cur = name.slice(5);
            return `<div class="caps" style="padding:4px 8px">Show in this slot</div>${Object.entries(WIDGETS).map(([id, w]) => `<button class="menu-item" role="menuitemradio" aria-checked="${id === cur}" data-act="setslot" data-from="${cur}" data-w="${id}"><span><b>${w.title}</b></span></button>`).join('')}`;
        }
        if (name === 'layers') {
            const present = new Map();
            for (const l of player.getState().layers)
                (present.get(l.group) ?? present.set(l.group, []).get(l.group)).push(l);
            return `<h3 class="caps">Layers</h3>${LAYER_GROUPS.map(([g, n, sub]) => {
                const ls = present.get(g) ?? [];
                const bases = [...new Set(ls.map((l) => l.provenance?.basis).filter(Boolean))];
                return `<div class="lrow ${ls.length ? '' : 'absent'}" role="switch" tabindex="0" aria-checked="${!hiddenGroups.has(g)}" data-act="group" data-g="${g}"><span>${bases.map((b) => `<span class="prov ${b}"${provTitle(b)}>${b.slice(0, 3)}</span>`).join('')}</span><span class="nm">${n}<small>${ls.length ? sub : 'Not at this time'}</small></span><span class="switch"></span></div>`;
            }).join('')}<div class="caps ghead">Base map</div>${BASE_LAYERS.map(([id, n]) => `<div class="lrow" role="switch" tabindex="0" aria-checked="${engine.isLayerVisible(id)}" data-act="base" data-g="${id}"><span></span><span class="nm">${n}</span><span class="switch"></span></div>`).join('')}
        <div class="caps ghead">Plan status</div>
        <div class="legend-row"><svg viewBox="0 0 28 12"><path d="M1 6h26" stroke="var(--plan-committed)" stroke-width="3"/><circle cx="14" cy="6" r="2.4" fill="var(--plan-committed)"/></svg>Committed · solid</div>
        <div class="legend-row"><svg viewBox="0 0 28 12"><path d="M1 6h26" stroke="var(--plan-proposed)" stroke-width="2.2" stroke-dasharray="4 3"/><circle cx="14" cy="6" r="2.8" fill="none" stroke="var(--plan-proposed)" stroke-width="1.4"/></svg>Proposed · not authorized · dashed, hollow</div>
        <div class="legend-row"><svg viewBox="0 0 28 12"><path d="M1 6h26" stroke="var(--map-amber)" stroke-width="1.8" stroke-dasharray="7 4" opacity=".75"/></svg>Draft revision</div>
        <div class="legend-row"><svg viewBox="0 0 28 12"><path d="M1 6h26" stroke="var(--map-red)" stroke-width="3" stroke-dasharray="3 3"/></svg>Compromised</div>
        <div class="legend-row"><svg viewBox="0 0 28 12"><circle cx="14" cy="6" r="4" fill="none" stroke="var(--talon)" stroke-width="1.6"/></svg>TALON is pointing here</div>`;
        }
        if (name === 'authority') {
            const psAuth = player.getState();
            const ver = psAuth.planVersion;
            return `<h3 class="caps">What TALON may do</h3><p>${esc(sit.meta.tfr?.label ?? 'No exercise airspace restriction supplied.')}</p><p style="margin:0 0 10px;color:var(--text-2);font-size:var(--fs-caption);max-width:320px">TALON never executes on its own initiative. It acts only inside standing orders your agency pre-authorized, and says so each time. Everything else waits for you. Set by the agency administrator.</p>
        <table style="border-collapse:collapse;font-size:var(--fs-caption);width:340px">${[
                ['Read every feed and sensor', 'Always', ''],
                ['Model, re-run, draft plans', 'Always', 'Drafts are proposals, never executions'],
                ['Send a drone to look', 'Standing order', 'SO-2 · pre-cleared airspace only'],
                ['Standard first response', 'Run card', 'ENC-N / ENC-H by fire-weather level'],
                ['Share intel with assigned units', 'Standing order', 'SO-4'],
                ['Escalate, request mutual aid', 'You decide', ''],
                ['Evacuation orders, public alerts', 'You decide', 'TALON drafts and checks the geofence'],
                ['Hide or remove data', 'Never', ''],
                ['Override you', 'Never', 'A re-raise goes to the Regional Duty Supervisor'],
            ].map(([a, b, c]) => `<tr style="border-top:1px solid var(--border-subtle)"><td style="padding:7px 8px 7px 0;color:var(--text-1)">${a}${c ? `<div style="color:var(--text-3);font-size:var(--fs-micro)">${c}</div>` : ''}</td><td style="padding:7px 0;white-space:nowrap;color:${b === 'Never' ? 'var(--critical)' : b === 'You decide' ? 'var(--needs)' : 'var(--text-2)'}">${b}</td></tr>`).join('')}</table>
        <div class="caps ghead">Provenance legend</div>
        <p style="margin:0 4px 8px;color:var(--text-2);font-size:var(--fs-caption);max-width:340px"><span class="prov measured"${provTitle('measured')}>mea</span> Measured — direct EO/IR or RAWS sensor telemetry (ground truth) · <span class="prov modeled"${provTitle('modeled')}>mod</span> Modeled — deterministic spread-model projection (subject to wind/fuel drift) · <span class="prov authored"${provTitle('authored')}>aut</span> Authored — exercise scenario baseline or operator-entered</p>
        ${bridgeRows().length ? `<div class="caps ghead">Command bridge · ICS-205 <span style="color:var(--text-3)">— the humans on this incident</span></div>
        <div class="bridge">${bridgeRows().map((b) => {
                const synced = ui.takSync.get(takSyncKey(b.id, ver));
                return `<div class="brow" data-drone="${esc(b.drone ?? '')}" data-layers="${esc(b.layers ?? '')}">
          <div class="bhead"><b>${esc(b.name)}</b><span class="chip" style="height:18px;flex:none">${esc(b.tag)}</span></div>
          <div class="brole">${esc(b.role)} · ${esc(b.where ?? '')}</div>
          <div class="bnet"><span class="chip" style="height:18px" title="ICS-205 net assignment">${esc(b.net)}${b.freq && b.freq !== '—' ? ` · ${esc(b.freq)}` : ''}</span>${b.drone ? `<span class="chip" style="height:18px" title="Autonomous drone paired to this leader's division — no joystick, a standing order">⟡ ${esc(b.drone)} · ${esc(b.droneJob ?? '')}</span>` : ''}${synced ? `<span class="chip" style="height:18px;color:var(--done)" title="Simulated local TAK sync (exercise) · ${esc(synced.wall)}">✓ TAK synced (sim · v${ver})</span>` : ''}</div>
          <div class="bacts"><button class="btn ghost sm" data-act="hail" data-id="${esc(b.id)}" title="Open the patch — TALON ducks while you transmit">${ic('mic', 'xs')}Hail · ${esc(b.net)}</button><button class="btn ghost sm" data-act="takpush" data-id="${esc(b.id)}" title="Simulated local ATAK sync (exercise)">${ic('pin', 'xs')}${synced ? 'Synced (sim)' : 'Push to TAK'}</button></div>
        </div>`;
            }).join('')}</div><p style="margin:0 4px;color:var(--text-3);font-size:var(--fs-micro)">Hover a leader to see their pairing on the map. Drones are autonomous — the pairing is a standing order, not a pilot.</p>` : ''}`;
        }
        if (name === 'settings') {
            const ai = ui.ai;
            const prov = ui.aiProvider ?? ai?.provider ?? 'openai';
            return `<h3 class="caps">Settings</h3>${[
                ['follow', 'Camera follows the exercise', ui.follow],
                ['sound', 'Sound for asks and interrupts', ui.sound],
            ].map(([k, n, v]) => `<div class="lrow" role="switch" tabindex="0" aria-checked="${v}" data-act="setting" data-k="${k}" style="grid-template-columns:1fr auto"><span class="nm">${n}</span><span class="switch"></span></div>`).join('')}
        <div class="airow"><span class="caps">Theme</span><div class="toolseg" role="group" aria-label="Theme posture"><button data-act="theme" data-t="dark" aria-pressed="${themeMode() !== 'daylight'}">EOC Darkroom</button><button data-act="theme" data-t="daylight" aria-pressed="${themeMode() === 'daylight'}">Field High-Lux</button></div></div>
        <div class="lrow" role="switch" tabindex="0" aria-checked="${engine.getLighting() === 'day'}" data-act="lighting" style="grid-template-columns:1fr auto"><span class="nm">Scene sun lighting (visual only · L)<small>Simulation illumination only — incident clock fixed</small></span><span class="switch"></span></div>
        <div class="caps ghead">Live model · optional</div>
        <p style="margin:0 0 10px;color:var(--text-2);font-size:var(--fs-caption);max-width:320px">Plug in an API key and TALON's replies come from the model — grounded in the live situation, held by the truth guard, never executing anything. The key stays in this browser (localStorage). No key: scripted replies, unchanged.</p>
        <div class="airow"><span class="caps">Provider</span><div class="toolseg" role="group" aria-label="Provider"><button data-act="aiprovider" data-p="openai" aria-pressed="${prov === 'openai'}">OpenAI-compatible</button><button data-act="aiprovider" data-p="anthropic" aria-pressed="${prov === 'anthropic'}">Anthropic</button></div></div>
        <div class="airow"><span class="caps">Model</span><input class="in" id="aiModel" placeholder="e.g. gpt-4o-mini, claude-sonnet-4, gemini-2.0-flash" value="${esc(ai?.model ?? '')}" aria-label="Model"></div>
        <div class="airow"><span class="caps">API key</span><input class="in" id="aiKey" type="password" placeholder="stored in this browser only" value="${esc(ai?.key ?? '')}" aria-label="API key"></div>
        <div class="airow"><span class="caps">Base URL</span><input class="in" id="aiBase" placeholder="optional · e.g. a local server" value="${esc(ai?.baseUrl ?? '')}" aria-label="Base URL"></div>
        <div class="row" style="display:flex;gap:8px;margin-top:10px"><button class="btn sm primary" data-act="aisave">Apply</button>${ai?.key ? `<button class="btn sm ghost" data-act="aiclear">Use scripted replies</button>` : ''}</div>
        <button class="menu-item" data-act="intro"><span><b>How TALON works</b><small>Replay the introduction</small></span></button>`;
        }
        return '';
    }
    // ------------------------------------------------------------------ layer groups (operator controls visibility, doc 12 §5)
    const hiddenGroups = new Set();
    function applyHiddenGroups() {
        for (const l of player.getState().layers) {
            const hide = hiddenGroups.has(l.group);
            if (engine.isLayerVisible(l.id) === hide)
                engine.setLayerVisible(l.id, !hide);
        }
    }
    // ------------------------------------------------------------------ insets: the map centres between topbar, the right lane and the dock
    let insetKey = '';
    function updateInsets() {
        const top = $('#topbar').getBoundingClientRect().bottom + 6;
        const dock = $('#dock').getBoundingClientRect();
        const cards = $('#cards').getBoundingClientRect();
        const panelEl = $('#panel');
        const panel = panelEl.getBoundingClientRect();
        const rail = $('#rail').getBoundingClientRect();
        const tl = $('#timeline');
        const tlRect = !tl.hidden ? tl.getBoundingClientRect() : null;
        const deck = $('#deckPanel');
        const deckRect = !deck.hidden ? deck.getBoundingClientRect() : null;
        const leftEdge = Math.min(rail.left, cards.width > 0 ? cards.left : rail.left, panel.width > 0 && !panelEl.classList.contains('shut') ? panel.left : rail.left);
        const right = innerWidth - leftEdge + 6;
        const bottom = Math.max(innerHeight - dock.top, tlRect && tlRect.height > 0 ? innerHeight - tlRect.top + 6 : 0, deckRect && deckRect.height > 0 ? Math.min(innerHeight - deckRect.top + 6, Math.round(innerHeight * 0.44)) : 0);
        const calm = app.classList.contains('calm');
        const rootStyle = document.documentElement.style;
        rootStyle.setProperty('--dock-h', `${Math.round(innerHeight - dock.top)}px`);
        rootStyle.setProperty('--tl-h', tlRect && tlRect.height > 0 ? `${Math.round(dock.top - tlRect.top)}px` : '0px');
        rootStyle.setProperty('--right-occ', `${Math.round(right)}px`);
        const k = `${Math.round(top)}|${Math.round(right)}|${Math.round(bottom)}|${calm ? 1 : 0}`;
        if (k === insetKey)
            return;
        const first = !insetKey;
        insetKey = k;
        engine.setViewInsets({ top, right, bottom, left: 0 }, first ? 0 : 280);
    }
    new ResizeObserver(() => {
        keys.delete('layout');
        schedule();
    }).observe(app);
    // Compact auto-collapse below 1120px (e.g. 1024x640) — 1280x720 and 1280x800 keep the unified column open cleanly.
    let narrowDocked = innerWidth < 1120;
    window.addEventListener('resize', () => {
        const narrow = innerWidth < 1120;
        if (narrow && !narrowDocked && ui.panel) {
            ui.panel = false;
            keys.delete('phead');
            schedule();
        }
        narrowDocked = narrow;
    });
    // ------------------------------------------------------------------ toasts
    function toast(msg, tone = '', item) {
        const el = document.createElement('div');
        el.className = `toast ${tone}`;
        el.setAttribute('role', tone === 'critical' ? 'alert' : 'status');
        el.innerHTML = `${tone === 'critical' ? '<i class="dot critical"></i>' : tone === 'needs' ? '<i class="dot needs"></i>' : ''}<span>${esc(msg)}</span>${item ? `<button class="btn sm" data-act="openitem" data-item="${item}">Open</button>` : ''}`;
        $('#toasts').appendChild(el);
        setTimeout(() => el.remove(), tone === 'critical' ? 7000 : 4200);
    }
    // ------------------------------------------------------------------ decisions
    // F1 "weighty commit": the fired row latches for 180ms before the record is written, so
    // the operator sees exactly which option fired even when the card re-renders after.
    let latching = false;
    function answer(itemId, optId, note) {
        const it = talon.item(itemId);
        const opt = it?.options?.find((o) => o.id === optId);
        if (!it || !opt || !canDecide() || latching)
            return;
        // F4 (2026-11-05): the verbatim dissent ritual is for items where TALON has a
        // position worth naming (authored flag, a statutory gate, or a P0 interrupt).
        // Logistics alternates (pre-position, release, monitor) record and move on -
        // a seasoned operator should not sign a dissent for routing a resource.
        const dissentable = it.dissent === true || !!it.gate || it.level === 'interrupt';
        if (!opt.recommended && !opt.toggle && it.options?.some((o) => o.recommended) && dissentable && note === undefined) {
            ui.dissent = { item: itemId, option: optId };
            keys.delete('now');
            schedule();
            // F-01: the old 30ms timer raced the rAF render that creates the box, so focus
            // intermittently never landed — double-rAF deterministically follows the commit.
            requestAnimationFrame(() => requestAnimationFrame(() => {
                const ta = document.getElementById('dissentText');
                if (ta && document.activeElement !== ta) {
                    ta.focus({ preventScroll: true });
                    ta.setSelectionRange(ta.value.length, ta.value.length);
                }
            }));
            return;
        }
        const row = $('#cards').querySelector(`.opt[data-item="${itemId}"][data-opt="${optId}"]`);
        if (row) {
            latching = true;
            row.classList.add('is-latching');
            // No new CSS: the latch rides existing vocabulary (done-green confirm, not red).
            row.style.borderColor = 'var(--done)';
            row.style.background = 'color-mix(in srgb, var(--done) 14%, var(--surface-raised))';
            row.style.boxShadow = 'inset 0 1px 0 color-mix(in srgb, var(--done) 30%, transparent)';
            const cap = { runId: ui.runId, sitId: ui.sit, targetTalon: talon };
            setTimeout(() => {
                latching = false;
                if (talon !== cap.targetTalon || ui.runId !== cap.runId || ui.sit !== cap.sitId || !canDecide()) {
                    row.classList.remove('is-latching');
                    return;
                }
                commitAnswer(itemId, opt, note);
            }, 180);
            return;
        }
        commitAnswer(itemId, opt, note);
    }
    function commitAnswer(itemId, opt, note) {
        const tNow = player.getTime();
        const liveTa = document.getElementById('dissentText');
        const wasDissent = ui.dissent?.item === itemId;
        const resolvedNote = note ?? (wasDissent ? (liveTa?.value ?? ui.dissentDrafts.get(draftKey(itemId, opt.id)) ?? '') : undefined);
        const r = talon.answer(itemId, opt.id, resolvedNote);
        if (!r.ok) {
            const preserved = resolvedNote ?? '';
            if ((wasDissent || preserved) && !player.answerOf(itemId, tNow)) {
                const it = talon.item(itemId);
                ui.expiredDissent = {
                    runId: ui.runId,
                    sitId: ui.sit,
                    itemId,
                    title: it ? talon.text(it.title, tNow) : itemId,
                    optionLabel: talon.text(opt.label, tNow),
                    note: preserved,
                    expiredAt: tNow,
                    reason: r.reason ?? 'Decision window expired — late response was not recorded.',
                };
            }
            ui.dissent = null;
            if (!talon.state(tNow).open.some((o) => o.item.id === itemId)) {
                const c = itemAiControllers.get(itemId);
                if (c) {
                    try {
                        c.abort();
                    }
                    catch { /* ignore */ }
                    activeAiControllers.delete(c);
                    itemAiControllers.delete(itemId);
                }
            }
            keys.delete('cards');
            schedule();
            return toast(r.reason ?? 'Could not record that.', 'needs');
        }
        const c = itemAiControllers.get(itemId);
        if (c) {
            try {
                c.abort();
            }
            catch { /* ignore */ }
            activeAiControllers.delete(c);
            itemAiControllers.delete(itemId);
        }
        ui.dissent = null;
        ui.dissentDrafts.delete(draftKey(itemId, opt.id));
        if (ui.expiredDissent?.itemId === itemId)
            ui.expiredDissent = null;
        if (ui.cardFocus === itemId)
            ui.cardFocus = null; // the promoted item resolved
        if (ui.lockedFocusId === itemId)
            ui.lockedFocusId = null;
        ui.lastSeen = player.getTime();
        ui.lastDecisionT = player.getTime(); // P5: the Δ-since anchor for the next card
        if (ui.hold?.id === itemId)
            startPlay();
        // P2 ground link: a committed gate that names field executors pushes its geometry to
        // their ATAK tablets — the center-to-ground handoff is a receipt, not a radio hope.
        const gate = talon.item(itemId)?.gate;
        if ((opt.effect?.kind === 'authorize' || opt.effect?.kind === 'approve') && (gate?.owns || gate?.reqs))
            toast('✓ Ground link · ATAK — waypoints and hazard pins pushed to the field teams on this plan.');
        toast(`${opt.toggle ? 'Proposal edited' : 'Recorded'}: ${talon.text(opt.label, player.getTime())}`);
    }
    // A refusal you can feel: typed approvals and unknown calls bounce the composer.
    const shakeField = () => {
        const f = $('.field');
        f.addEventListener('animationend', () => f.classList.remove('invalid'), { once: true });
        f.classList.remove('invalid');
        void f.offsetWidth;
        f.classList.add('invalid');
    };
    // F3: the wordless shake gets words. Self-clearing governance callout above the composer.
    let gateCalloutTimer = 0;
    function showGateCallout() {
        const el = $('#gatecallout');
        el.innerHTML = `<b>STATUTORY GATE LOCKED</b><span>Free-text chat cannot authorize life-safety or resource gates. Press [1]–[3] on the active gate card.</span>`;
        el.hidden = false;
        clearTimeout(gateCalloutTimer);
        gateCalloutTimer = window.setTimeout(() => {
            el.hidden = true;
        }, 4000);
    }
    function command(text, spoken = false, opts) {
        const ps = player.getState();
        const tsNow = talon.state(ps.t);
        const mine = tsNow.open.filter((o) => !o.item.reraise);
        const activeFocus = focusItem(mine);
        const boundItemId = opts?.itemId ?? activeFocus?.item.id;
        const reqSeq = ++ui.whyReqSeq;
        const st = engine.getFieldStats();
        const facts = { acres: st ? st.reachedArea / 4046.86 : undefined, threatened: st?.threatened, destroyed: st?.destroyed, phase: SITUATIONS.find((s) => s.id === ui.sit)?.name ?? '', wall: sit.meta.epoch ? player.wallClock(ps.t) : fmtT(ps.t), units: ps.units, boards: { evac: player.boardAt('evac') }, lastSeen: ui.lastSeen };
        ui.lastSeen = ps.t;
        // Typed approvals never execute (talon.ts refuses them) — the composer says so physically,
        // and while a statutory gate is open the refusal names the governance rule (F3).
        if (/^(approve|authori[sz]e|reject|confirm|dismiss|yes|no|ok)\b/.test(text.trim().toLowerCase())) {
            shakeField();
            if (ps.gate?.open || tsNow.open.some((o) => o.item.gate))
                showGateCallout();
        }
        const isWhy = /\b(why|reason|explain|how come|basis)\b/i.test(text);
        const targetIt = boundItemId ? talon.item(boundItemId) : null;
        if (ui.ai?.key) {
            // Live model: the operator's message goes on the record now; the model answers
            // through the adapter — grounded in the snapshot, held by the truth guard.
            // Bind request seq & itemId so a late reply never overwrites a newer selection.
            talon.command(text, facts, ps.t, { scripted: false, itemId: boundItemId });
            const reqItemId = boundItemId;
            let itemSeq = 0;
            if (isWhy && reqItemId) {
                itemSeq = (ui.whyItemSeq.get(reqItemId) ?? 0) + 1;
                ui.whyItemSeq.set(reqItemId, itemSeq);
                const prevCtrl = itemAiControllers.get(reqItemId);
                if (prevCtrl) {
                    try {
                        prevCtrl.abort();
                    }
                    catch { /* ignore */ }
                    activeAiControllers.delete(prevCtrl);
                    itemAiControllers.delete(reqItemId);
                }
            }
            const cap = {
                reqSeq,
                itemSeq,
                runId: ui.runId,
                sitId: ui.sit,
                itemId: reqItemId,
                routeAtSend: ps.primary,
                targetTalon: talon,
                isWhy,
            };
            const ctrl = new AbortController();
            activeAiControllers.add(ctrl);
            if (cap.isWhy && cap.itemId)
                itemAiControllers.set(cap.itemId, ctrl);
            const isValid = () => !ctrl.signal.aborted
                && talon === cap.targetTalon
                && ui.runId === cap.runId
                && ui.sit === cap.sitId
                && !ui.review
                && !ui.recordMode
                && (!cap.itemId || talon.state(player.getTime()).open.some((o) => o.item.id === cap.itemId));
            const testFetcher = window.__sentinelTestFetcher;
            const agent = createTalonAgent(talon, player, { ...ui.ai, fetcher: testFetcher ?? ui.ai.fetcher }, {
                onItem: () => {
                    if (!isValid())
                        return;
                    keys.clear();
                },
                onMessage: (unit) => {
                    if (!isValid())
                        return;
                    setTimeout(() => {
                        if (!isValid())
                            return;
                        talon.crewReply(unit, `${unit}: Copy.`);
                        keys.delete('now');
                        schedule();
                    }, 2500);
                },
                onFocus: (ev) => {
                    if (!isValid())
                        return;
                    if (cap.reqSeq !== ui.whyReqSeq)
                        return;
                    const curFocus = focusItem(talon.state(player.getTime()).open.filter((o) => !o.item.reraise))?.item.id;
                    if (cap.itemId && (!curFocus || curFocus !== cap.itemId))
                        return;
                    if (cap.itemId && cap.isWhy && ui.whyItemSeq.get(cap.itemId) !== cap.itemSeq)
                        return;
                    if (cap.itemId && targetIt?.compare && cap.routeAtSend !== player.getState().primary)
                        return;
                    ui.hoverEv = { ev, label: ev[0]?.label ?? '' };
                    showOnMap(ev);
                    setTimeout(() => {
                        if (talon !== cap.targetTalon || ui.runId !== cap.runId || ui.sit !== cap.sitId)
                            return;
                        ui.hoverEv = null;
                        keys.delete('att');
                        schedule();
                    }, 4500);
                },
            });
            void agent.ask(targetIt ? `[About item "${talon.text(targetIt.title, ps.t)}"] ${text}` : text, facts, reqItemId ? { itemId: reqItemId, agent: targetIt?.agent } : undefined, { signal: ctrl.signal, isValid }).then((reply) => {
                if (!isValid())
                    return;
                if (cap.isWhy && cap.itemId && typeof reply === 'string' && reply.trim()) {
                    const openNow = talon.state(player.getTime()).open.some((o) => o.item.id === cap.itemId);
                    const seqCurrent = ui.whyItemSeq.get(cap.itemId) === cap.itemSeq;
                    const routeCurrent = !targetIt?.compare || cap.routeAtSend === player.getState().primary;
                    if (openNow && seqCurrent && routeCurrent) {
                        const itNow = talon.item(cap.itemId);
                        const tNow = player.getTime();
                        const rAt = itNow ? player.resolveRef(itNow.at, tNow) : tNow;
                        const bullets = reply
                            .split(/\n+/)
                            .map((s) => s.replace(/^[\s•\-*]+/, '').trim())
                            .filter(Boolean);
                        ui.whyCache.set(cap.itemId, {
                            itemId: cap.itemId,
                            title: itNow ? talon.text(itNow.title, tNow) : cap.itemId,
                            raisedAt: Number.isFinite(rAt) ? rAt : tNow,
                            bullets: bullets.length ? bullets : [reply.trim()],
                            evidence: itNow?.evidence,
                            routeAtSend: cap.routeAtSend,
                            seq: cap.itemSeq,
                        });
                    }
                }
                keys.delete('now');
                keys.delete('cards');
                schedule();
            }).finally(() => {
                activeAiControllers.delete(ctrl);
                if (cap.itemId && itemAiControllers.get(cap.itemId) === ctrl) {
                    itemAiControllers.delete(cap.itemId);
                }
            });
            ui.panel = true;
            ui.tab = 'now';
            keys.delete('now');
            return schedule();
        }
        const scriptedCap = { runId: ui.runId, sitId: ui.sit, targetTalon: talon };
        const res = talon.command(text, facts, ps.t, { itemId: boundItemId });
        if (isWhy && res.itemId && res.bullets?.length) {
            const target = talon.item(res.itemId);
            const rAt = target ? player.resolveRef(target.at, ps.t) : ps.t;
            ui.whyCache.set(res.itemId, { itemId: res.itemId, title: res.targetLabel ?? (target ? talon.text(target.title, ps.t) : res.reply), raisedAt: Number.isFinite(rAt) ? rAt : ps.t, bullets: res.bullets, evidence: res.evidence, routeAtSend: ps.primary });
            keys.delete('cards');
        }
        if (spoken && ui.sound && 'speechSynthesis' in window) {
            const brief = [res.reply, res.bullets?.[0]].filter(Boolean).join(' ');
            window.speechSynthesis.speak(new SpeechSynthesisUtterance(brief));
        }
        if (/^No unit or TALON agent called/.test(res.reply ?? ''))
            shakeField();
        if (res.evidence?.length) {
            const curFocus = focusItem(talon.state(player.getTime()).open.filter((o) => !o.item.reraise))?.item.id;
            if (!boundItemId || !curFocus || curFocus === boundItemId) {
                ui.hoverEv = { ev: res.evidence, label: res.evidence[0].label };
                setTimeout(() => {
                    if (talon !== scriptedCap.targetTalon || ui.runId !== scriptedCap.runId || ui.sit !== scriptedCap.sitId)
                        return;
                    ui.hoverEv = null;
                    keys.delete('att');
                    schedule();
                }, 4500);
                showOnMap(res.evidence);
            }
        }
        if (res.open === 'review')
            setReview(true);
        if (res.to) {
            const unit = res.to;
            setTimeout(() => {
                if (talon !== scriptedCap.targetTalon || ui.runId !== scriptedCap.runId || ui.sit !== scriptedCap.sitId || ui.review || ui.recordMode)
                    return;
                talon.crewReply(unit, `${unit}: Copy. ${/hold|stay/i.test(text) ? 'Holding.' : 'Will do.'}`);
                keys.delete('now');
                schedule();
            }, 2600);
        }
        ui.tab = 'now';
        keys.delete('now');
        schedule();
    }
    function setReview(on) {
        if (!on && ui.recordMode)
            return;
        stopPlay();
        if (on)
            abortAllAiRequests();
        ui.review = on;
        if (on)
            ui.panel = true; // the review lives in the chat card — open it there
        ui.tab = on ? 'review' : 'now';
        ui.dissent = null;
        if (!on) {
            player.hindsight = false;
            player.setTime(ui.liveT);
        }
        keys.clear();
        schedule();
    }
    // ------------------------------------------------------------------ voice (Web Speech API where available)
    function voiceFallback(reason) {
        ui.panel = true;
        ui.tab = 'now';
        toast(reason + ' Choose a suggested question or type a command.');
        schedule();
    }
    function toggleVoice() {
        const W = window;
        const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
        if (ui.micMuted) {
            ui.micMuted = false;
            store.set('micMuted', false);
        }
        if (!Ctor)
            return voiceFallback('Voice input is unavailable in this browser.');
        if (ui.listening) {
            if (rec)
                return rec.stop();
            // A radio hail (P2) ducks TALON without ever opening the room mic — release it cleanly.
            ui.listening = false;
            keys.delete('rail');
            schedule();
            return;
        }
        try {
            rec = new Ctor();
        }
        catch (err) {
            return toast(`Voice unavailable: ${err.message}`);
        }
        window.speechSynthesis?.cancel();
        rec.lang = 'en-US';
        rec.onresult = (e) => {
            const text = e.results[0][0].transcript;
            $('#cmd').value = text;
            command(text, true);
            $('#cmd').value = '';
            ui.cmdDrafts.delete(cmdDraftKey());
        };
        rec.onerror = (e) => {
            ui.listening = false;
            const why = e.error === 'not-allowed' ? 'microphone permission was denied' : e.error === 'no-speech' ? 'no speech heard' : e.error ?? 'unavailable';
            voiceFallback(`Voice stopped · ${why}.`);
            schedule();
        };
        rec.onend = () => {
            rec = null;
            ui.listening = false;
            const inp = $('#cmd');
            if (inp)
                inp.placeholder = 'Ask TALON, or @E-31 to message a unit';
            schedule();
        };
        ui.listening = true;
        ui.deckPanel = null;
        ui.tab = 'now';
        const inp = $('#cmd');
        if (inp)
            inp.placeholder = 'Listening…';
        try {
            rec.start();
        }
        catch {
            ui.listening = false;
            rec = null;
            voiceFallback('Microphone unavailable.');
        }
        schedule();
    }
    // ------------------------------------------------------------------ onboarding & shortcuts
    const INTRO = [
        { h: "Hi, I'm TALON.", p: 'I watch the sensors, model the fire and draft plans, so you can decide in seconds instead of minutes. You are in command.', l: [] },
        { h: 'What I do without asking', p: 'Only inside standing orders your agency pre-authorized, and I say so every time.', l: [['look', 'Send a drone to look at a detection, in pre-cleared airspace'], ['model', 'Model the spread and keep the projection current'], ['share', 'Share intel with units already assigned'], ['card', 'Dispatch the run-card first response']] },
        { h: 'What waits for you', p: 'Press 1, 2 or 3 to answer. If you decline my recommendation, both of our positions go on the record.', l: [['esc', 'Escalation and mutual aid'], ['plan', 'Evacuation plans, orders and public alerts'], ['never', 'I never hide data, and I never override you. A re-raise goes to your supervisor, with new evidence only.']] },
    ];
    function intro(step = 0) {
        const s = INTRO[step];
        $('#overlay').innerHTML = `<div class="scrim" role="dialog" aria-modal="true" aria-label="Introduction"><div class="modal glass">${mascot(step === 2 ? 'focused' : 'calm')}<div class="steps">${INTRO.map((_, i) => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div><h2>${s.h}</h2><p>${s.p}</p>${s.l.length ? `<ul>${s.l.map(([, t]) => `<li>${ic('check', 'sm')}<span>${esc(t)}</span></li>`).join('')}</ul>` : ''}<div class="row">${step ? `<button class="btn" data-act="intro-step" data-step="${step - 1}">Back</button>` : `<button class="btn ghost" data-act="intro-done">Skip</button>`}<button class="btn primary" data-act="${step < INTRO.length - 1 ? 'intro-step' : 'intro-done'}" data-step="${step + 1}">${step < INTRO.length - 1 ? 'Next' : 'Start watch'}</button></div></div></div>`;
        $('#overlay .btn.primary').focus();
    }
    function shortcuts() {
        const rows = [['1 – 3', 'Answer the card TALON is asking'], ['Alt+1 / Alt+2', 'Promote a queued card to the focus'], ['/', 'Type to TALON'], ['V', 'Voice command'], ['M', 'Mic — on the net / muted'], ['T', 'TALON chat — thread, log, summary'], ['R', 'After-action review'], ['C', '2D / 3D map'], ['L', 'Day / night'], ['I', 'Drone feed · IR / EO sensor'], ['Ctrl+Shift+D', 'Dev menu — situations, phases, harness'], ['Esc', 'Close chat, popovers, highlight'], ['Space', 'Exercise clock (harness)'], ['.', 'Next beat (harness)']];
        $('#overlay').innerHTML = `<div class="scrim" data-act="overlay-close"><div class="modal glass" role="dialog" aria-label="Keyboard shortcuts"><h2>Shortcuts</h2><div class="keys">${rows.map(([k, d]) => `<span class="kbd">${k}</span><span>${d}</span>`).join('')}</div><div class="row"><button class="btn primary" data-act="overlay-close">Done</button></div></div></div>`;
    }
    // ------------------------------------------------------------------ input wiring
    // P2 bridge brushing: a leader row lights up their paired drone + net target on the map.
    app.addEventListener('mouseover', (e) => {
        if (ui.pop !== 'authority' && ui.deckPanel !== 'comms')
            return;
        const row = e.target.closest('.brow');
        const drone = row?.dataset.drone || '';
        const layers = row?.dataset.layers ? row.dataset.layers.split(',').filter(Boolean) : [];
        const key = `${drone}|${row?.dataset.layers ?? ''}`;
        if (key === brushKey)
            return;
        brushKey = key;
        engine.highlightUnit(drone || null);
        engine.setLayerEmphasis(drone || layers.length ? [...layers, 'labels'] : null, 220);
    });
    // P4 the map is the reply: hovering a COA column or an option lights the geometry it
    // authorizes and dims the rest — the card and the terrain read as one instrument.
    app.addEventListener('mouseover', (e) => {
        if (ui.pop)
            return;
        const t = e.target.closest('.coa button.hd[data-route], .opt');
        if (!t)
            return;
        let ids = [];
        if (t.dataset.route)
            ids = [t.dataset.route];
        else if (t.dataset.item)
            ids = talon.item(t.dataset.item)?.evidence?.flatMap((ev) => ev.layers ?? []) ?? [];
        const key = `card|${ids.join(',')}`;
        if (key === brushKey)
            return;
        brushKey = key;
        engine.setLayerEmphasis(ids.length ? [...ids, 'labels'] : null, 220);
    });
    $('#cards').addEventListener('mouseleave', () => {
        if (!brushKey.startsWith('card|'))
            return;
        brushKey = '';
        engine.setLayerEmphasis(null, 220);
    });
    app.addEventListener('click', (e) => {
        const t = e.target;
        if (ui.pop && !t.closest('#pop') && !t.closest('[data-pop]'))
            closePop();
        const a = t.closest('[data-act]');
        if (!a || a.disabled)
            return;
        const d = a.dataset;
        if (ui.pop === 'watch' && a.closest('#pop') && d.act !== 'pop')
            closePop();
        switch (d.act) {
            case 'voice':
                return toggleVoice();
            case 'pop':
                return ui.pop === d.pop ? closePop() : openPop(d.pop, a);
            case 'resume-record':
                closePop();
                void resumeRecord();
                return;
            case 'return-live':
                closePop();
                void (ui.bookmark ? returnLive() : runPreemption());
                return;
            case 'situation': {
                const target = d.sit === 'random' ? SITUATIONS[Math.floor(Math.random() * SITUATIONS.length)].id : d.sit;
                closePop();
                toast(`Assigned: ${SITUATIONS.find((x) => x.id === target)?.sid} · ${SITUATIONS.find((x) => x.id === target)?.name}`);
                return void mount(target);
            }
            case 'setslot': {
                const i = ui.pinned.indexOf(d.from);
                if (i >= 0)
                    ui.pinned[i] = d.w;
                store.set('pinned', ui.pinned);
                closePop();
                keys.delete('layout');
                return schedule();
            }
            case 'pin': {
                ui.pinned = [d.w, ...ui.pinned.filter((w) => w !== d.w)].slice(0, 2);
                store.set('pinned', ui.pinned);
                keys.delete('layout');
                return schedule();
            }
            case 'panel': {
                // The dock toggles expanded ↔ collapsed; restores yielded deck bay when collapsed on constrained screens.
                ui.panel = !ui.panel;
                if (ui.panel) {
                    if (!canCoexistDeckAndPanel())
                        saveAndYieldDeck();
                    setTimeout(() => $('#ptabs button')?.focus(), 30);
                }
                else {
                    restoreYieldedDeck();
                }
                keys.delete('phead');
                return schedule();
            }
            case 'widesplit':
                ui.wideSplit = !ui.wideSplit;
                store.set('wideSplit', ui.wideSplit);
                if (ui.wideSplit && ui.deckPanel && !canCoexistDeckAndPanel())
                    saveAndYieldDeck();
                keys.delete('phead');
                keys.delete('cards');
                return schedule();
            case 'threadexpand':
                ui.threadExpanded = !ui.threadExpanded;
                keys.delete('phead');
                keys.delete('now');
                keys.delete('ustrip');
                return schedule();
            case 'focusgate': {
                ui.tab = 'now';
                ui.threadExpanded = false;
                keys.delete('phead');
                keys.delete('now');
                keys.delete('ustrip');
                keys.delete('cards');
                render();
                const target = $('#cards')?.querySelector('.card .opt:not(:disabled), .card button:not(:disabled), .card h2, .card h1');
                if (target) {
                    if ((target.tagName === 'H2' || target.tagName === 'H1') && !target.hasAttribute('tabindex'))
                        target.setAttribute('tabindex', '-1');
                    target.focus({ preventScroll: true });
                    target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                }
                return;
            }
            case 'focusurgent': {
                const ta = document.getElementById('dissentText');
                if (ta && ui.dissent)
                    ui.dissentDrafts.set(draftKey(ui.dissent.item, ui.dissent.option), ta.value);
                ui.dissent = null;
                ui.tab = 'now';
                ui.threadExpanded = false;
                if (d.item) {
                    ui.cardFocus = d.item;
                    ui.lockedFocusId = d.item;
                }
                keys.delete('phead');
                keys.delete('cards');
                keys.delete('ustrip');
                keys.delete('now');
                return schedule();
            }
            case 'dismiss-expired-dissent':
                ui.expiredDissent = null;
                keys.delete('cards');
                return schedule();
            case 'study-launch':
                closePop();
                void mountStudy({ checkpoint: d.cp ?? 'opening' });
                return;
            case 'study-view-live':
                closePop();
                void viewLiveFromStudy();
                return;
            case 'study-return-review':
                closePop();
                void returnToReviewFromStudy();
                return;
            case 'study-set-variant': {
                const st = ui.study;
                if (!st)
                    return;
                const nextVar = d.var ?? 'pending';
                closePop();
                void mountStudy({ checkpoint: st.state.checkpoint, variant: nextVar, dispatchMode: st.state.dispatch.mode, skipReview: !st.state.inReviewContext });
                return;
            }
            case 'study-set-dispatch': {
                const st = ui.study;
                if (!st)
                    return;
                const nextMode = d.mode ?? 'linked';
                closePop();
                void mountStudy({ checkpoint: st.state.checkpoint, variant: st.state.variant, dispatchMode: nextMode, skipReview: !st.state.inReviewContext });
                return;
            }
            case 'study-toggle-offline':
                if (ui.study) {
                    ui.study.state.talonOffline = !ui.study.state.talonOffline;
                    ui.study.syncAtTime(ui.study.state.studyT);
                    keys.clear();
                    render();
                }
                return;
            case 'study-open-activity':
                ui.panel = true;
                ui.tab = 'now';
                ui.studyActivityOpen = true;
                keys.delete('now');
                keys.delete('phead');
                render();
                return;
            case 'study-close-activity':
                ui.studyActivityOpen = false;
                keys.delete('now');
                render();
                return;
            case 'study-req-cov':
                ui.study?.requestFarSlopeView();
                return;
            case 'study-keep-watch':
                ui.study?.keepCurrentWatch();
                return;
            case 'study-reconcile-cov':
                ui.study?.reconcileUnknownPacket('PKT-COV-01', 'received');
                return;
            case 'study-sim-av-launch':
                if (ui.study?.applyAviationLaunchEvent().ok) {
                    player.setStudyFact('study_ft02_airborne', ui.study.state.studyT);
                }
                return;
            case 'study-verify-cad':
                if (ui.study && d.id)
                    ui.study.selectDispatchCandidate(d.id, d.label ?? d.id);
                return;
            case 'study-send-disp':
                ui.study?.sendDispatchEvidenceUpdate();
                return;
            case 'study-manual-disp':
                ui.study?.sendDispatchEvidenceUpdate({ manualChannel: true });
                return;
            case 'study-toggle-perm-drift':
                if (ui.study) {
                    ui.study.state.assignment.permissionState = ui.study.state.assignment.permissionState === 'active' ? 'location-changed' : 'active';
                    ui.study.syncAtTime(ui.study.state.studyT);
                    keys.delete('cards');
                    render();
                }
                return;
            case 'study-submit-p1-a':
                ui.study?.submitProposalForCommand('route-a', 'Submit P-1 · Route A (Command Review)');
                return;
            case 'study-submit-b-v2':
                ui.study?.submitProposalForCommand('route-b', 'Submit P-1 · Route B Split (v2)');
                return;
            case 'study-jump-t':
                if (ui.study && d.t) {
                    const nt = Number(d.t);
                    player.setTime(nt);
                    ui.liveT = nt;
                    ui.study.syncAtTime(nt);
                    render();
                }
                return;
            case 'study-ack-89':
                ui.study?.acknowledgeForecastStage('t89');
                return;
            case 'study-ack-115':
                ui.study?.acknowledgeForecastStage('t115');
                return;
            case 'study-cmd-approve':
                if (ui.study?.state.effectivePlan.submittedPacketId) {
                    const pid = ui.study.state.effectivePlan.submittedPacketId;
                    if (ui.study.applyCommandDisposition(pid, 'approved')) {
                        if (ui.study.state.effectivePlan.effectiveRoute === 'route-b')
                            player.setActiveRoute('route-b');
                    }
                }
                return;
            case 'study-cmd-decline':
                if (ui.study?.state.effectivePlan.submittedPacketId) {
                    ui.study.applyCommandDisposition(ui.study.state.effectivePlan.submittedPacketId, 'declined');
                }
                return;
            case 'study-late-v1':
                if (ui.study) {
                    if (!ui.study.state.packets.some((p) => p.packetId === 'PKT-PLAN-A-v1')) {
                        ui.study.state.packets.unshift({
                            packetId: 'PKT-PLAN-A-v1', attemptToken: 'v1-init', kind: 'proposal-submission', version: 1, incidentId: 'study-90s', subjectId: 'plan-p1', recipient: 'Incident Command', objective: 'Initial Route A v1', locationLabel: 'Zone 1 South', attachments: [], evidenceSummary: 'Initial A v1', observedEvidenceAt: 6.5, status: 'submitted', createdAt: 6.5, sentAt: 6.5, receiptAt: null, partnerDecisionAt: null, partnerDecisionNote: null, effectiveAt: 7.0, excludedPrivateNoteCount: 0,
                        });
                    }
                    ui.study.applyLateReceiptToPacket('PKT-PLAN-A-v1', ui.study.state.studyT);
                }
                return;
            case 'study-req-handoff':
                ui.study?.requestHandoff();
                if (ui.pop === 'study-role') {
                    const p = $('#pop');
                    if (p)
                        p.innerHTML = renderStudyRolePopHtml(ui.study);
                }
                return;
            case 'study-res-handoff':
                ui.study?.resolveHandoff(d.ok === '1');
                if (ui.pop === 'study-role') {
                    const p = $('#pop');
                    if (p)
                        p.innerHTML = renderStudyRolePopHtml(ui.study);
                }
                return;
            case 'scrub':
                ui.replay = !ui.replay;
                return schedule();
            case 'agent':
                ui.panel = true;
                ui.tab = 'log';
                ui.logAgent = d.agent;
                keys.delete('now');
                closePop();
                return schedule();
            case 'tab': {
                const nextTab = d.tab;
                if (ui.dissent && (nextTab === 'review' || (nextTab !== 'now' && !isWideSplit()))) {
                    const ta = document.getElementById('dissentText');
                    if (ta)
                        ui.dissentDrafts.set(draftKey(ui.dissent.item, ui.dissent.option), ta.value);
                    ui.dissent = null;
                    keys.delete('cards');
                }
                ui.tab = nextTab;
                if (ui.tab !== 'review' && !ui.review && player.hindsight) {
                    player.hindsight = false;
                }
                if (ui.tab !== 'review' && !ui.review && player.getTime() < ui.liveT - 0.05) {
                    player.setTime(ui.liveT);
                }
                keys.delete('now');
                keys.delete('phead');
                keys.delete('ustrip');
                return schedule();
            }
            case 'logagent':
                ui.logAgent = d.agent;
                keys.delete('now');
                return schedule();
            case 'answer':
                return answer(d.item, d.opt);
            case 'promote':
                // F2: bring a queued "Also waiting" item into the focus card (a view preference).
                ui.cardFocus = d.item;
                ui.lockedFocusId = d.item;
                keys.delete('cards');
                keys.delete('ustrip');
                return schedule();
            case 'lens': {
                // Counterfactual time lens: focus a spread-model horizon on the map (view state).
                const min = Number(d.min);
                ui.lens = ui.lens === min ? 0 : min;
                applyLens();
                drawTether();
                return schedule();
            }
            case 'deck': {
                if (ui.deckPanel && ui.deckPanel !== d.cat)
                    captureDeckScroll();
                if (ui.deckPanel === d.cat) {
                    captureDeckScroll();
                    ui.deckPanel = null;
                    if (ui.savedPanelBeforeDeck) {
                        ui.savedPanelBeforeDeck = false;
                        ui.panel = true;
                    }
                }
                else {
                    ui.deckPanel = d.cat;
                    ui.savedDeckCat = null;
                    if (ui.panel && !canCoexistDeckAndPanel()) {
                        ui.savedPanelBeforeDeck = true;
                        ui.panel = false;
                    }
                }
                keys.delete('deck');
                keys.delete('phead');
                drawTether();
                return schedule();
            }
            case 'cutack': {
                if (!canDecide()) {
                    toast('Read-only history: return to Live to acknowledge.');
                    return;
                }
                const ps = player.getState();
                const hz = cutHazardState(ps, talon.state(ps.t));
                if (!hz.live || hz.acked)
                    return;
                const wall = sit.meta.epoch ? player.wallClock(ps.t) : fmtT(ps.t);
                ui.hazardAcks.push({ runId: ui.runId, sitId: ui.sit, eventKey: hz.eventKey, revision: hz.revision, at: ps.t, wall, by: 'A. Rao · Operator', label: hz.label });
                talon.recordAck(`Acknowledged · ${hz.label}`, `${wall} · ${hz.eventKey} (${hz.revision})`, ps.t);
                toast(`Acknowledged: ${hz.label}`);
                keys.delete('cards');
                keys.delete('now');
                keys.delete('rail');
                keys.delete('deck');
                keys.delete('ustrip');
                return schedule();
            }
            case 'deckclose':
                captureDeckScroll();
                ui.deckPanel = null;
                if (ui.savedPanelBeforeDeck) {
                    ui.savedPanelBeforeDeck = false;
                    ui.panel = true;
                    keys.delete('phead');
                }
                keys.delete('deck');
                return schedule();
            case 'probe-close':
                closeProbe();
                return;
            case 'probe-ask': {
                closeProbe();
                const where = $('#mapProbe')?.querySelector('.mpp-coords')?.textContent ?? 'the probe';
                ui.panel = true;
                keys.delete('now');
                command(`What is the exposure at the probe (${where.trim()})?`);
                return;
            }
            case 'probe-lens': {
                closeProbe();
                const hasCompare = talon.state().open.some((o) => !o.item.reraise && o.item.compare);
                if (!hasCompare) {
                    toast('The +60 min contour is always on the map (dotted) — open a plan card to scrub horizons.');
                    return;
                }
                ui.lens = 60;
                applyLens();
                drawTether();
                return schedule();
            }
            case 'probe-pin': {
                closeProbe();
                const src = $('#mapProbe');
                engine.setOverlayLayer('talon:focus', { type: 'marker', position: [Number(src.dataset.wx), Number(src.dataset.wy)], icon: 'focus', tone: 'violet', title: '' }, { fadeMs: 200 });
                toast('Focus marker dropped — operator pin [AUT]');
                return;
            }
            case 'theme': {
                const mode = d.t === 'daylight' ? 'daylight' : 'dark';
                applyTheme(mode);
                // Keep both buttons' pressed state honest while the popover stays open.
                app.querySelectorAll('#pop [data-act=theme]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === mode)));
                return;
            }
            case 'dissent-cancel':
                ui.dissent = null;
                keys.delete('now');
                return schedule();
            case 'dissent-chip': {
                const ta = document.getElementById('dissentText');
                if (ta) {
                    ta.value = ta.value ? `${ta.value} ${d.text}` : d.text ?? '';
                    if (ui.dissent)
                        ui.dissentDrafts.set(draftKey(ui.dissent.item, ui.dissent.option), ta.value);
                    ta.focus({ preventScroll: true });
                    ta.setSelectionRange(ta.value.length, ta.value.length);
                }
                return;
            }
            case 'dissent-ok':
                if (ui.dissent)
                    answer(ui.dissent.item, ui.dissent.option, document.getElementById('dissentText')?.value ?? '');
                return;
            case 'coa':
                if (d.route && canDecide())
                    player.setActiveRoute(d.route);
                return;
            case 'coatog':
                if (ui.coaToggled.has(d.item))
                    ui.coaToggled.delete(d.item);
                else
                    ui.coaToggled.add(d.item);
                // The lens lives inside the COA region — collapsing it resets the horizon focus.
                if (ui.lens) {
                    ui.lens = 0;
                    applyLens();
                }
                keys.delete('cards');
                schedule();
                return;
            case 'modmea': {
                ui.modMea = !ui.modMea;
                engine.setLayerEmphasis(ui.modMea ? ['cut', 'cut-prev', 'labels'] : null, 300);
                keys.delete('cards');
                schedule();
                return;
            }
            case 'hail': {
                const b = bridgeRows().find((x) => x.id === d.id);
                if (!b)
                    return;
                closePop();
                // A hail is a radio patch, not the room mic: duck TALON (G3 holds asks while the
                // operator transmits) without touching Web Speech.
                if (!ui.listening) {
                    ui.listening = true;
                    keys.delete('rail');
                    schedule();
                }
                toast(`Patching you to ${b.name} on ${b.net} — TALON ducks while you transmit.`);
                const capRunId = ui.runId;
                const capSitId = ui.sit;
                window.setTimeout(() => {
                    if (ui.runId !== capRunId || ui.sit !== capSitId)
                        return;
                    toast(`${b.tag.split('·')[0].trim()} · “${b.radio}”`);
                }, 3800);
                return;
            }
            case 'takpush': {
                const b = bridgeRows().find((x) => x.id === d.id);
                if (!b)
                    return;
                const ps = player.getState();
                const wall = sit.meta.epoch ? player.wallClock(ps.t) : fmtT(ps.t);
                ui.takSync.set(takSyncKey(d.id, ps.planVersion), {
                    at: ps.t,
                    wall,
                    route: ps.primary,
                    version: ps.planVersion,
                    simulated: true,
                });
                toast(`Simulated TAK sync · ${b.name} (${ps.primary ?? 'no route'}, v${ps.planVersion}). Local exercise record only — no external ATAK link.`);
                if (ui.pop === 'authority')
                    openPop('authority', document.querySelector('[data-pop="authority"]'));
                else {
                    keys.delete('w:panel:bridge');
                    schedule();
                }
                return;
            }
            case 'suggest-toggle':
                ui.suggestOpen = !ui.suggestOpen;
                keys.delete('phead');
                return schedule();
            case 'route': {
                const r = player.setActiveRoute(d.route);
                toast(r === 'primary' ? 'Proposal edited: new primary egress.' : r === 'draft' ? 'Draft staged next to the committed plan.' : 'Already the primary egress.');
                return;
            }
            case 'why': {
                const it = talon.item(d.item);
                if (it) {
                    ui.tab = 'now';
                    ui.threadExpanded = false;
                    command('why', false, { itemId: it.id });
                }
                return;
            }
            case 'showmap': {
                const it = talon.item(d.item);
                if (it?.evidence)
                    showOnMap(it.evidence);
                return;
            }
            case 'askabout': {
                ui.panel = true;
                ui.tab = 'now';
                const inp = $('#cmd');
                inp.value = `${d.q ?? ''} `;
                ui.cmdDrafts.set(cmdDraftKey(), inp.value);
                inp.focus();
                return schedule();
            }
            case 'evfocus':
                return showOnMap(evidenceFor(d.ev));
            case 'openitem':
                ui.panel = true;
                ui.tab = 'now';
                keys.delete('now');
                return schedule();
            case 'unit':
            case 'flyunit': {
                const p = engine.getUnitPosition(d.unit);
                ui.sel = { kind: 'unit', id: d.unit };
                if (p)
                    engine.flyTo({ target: p, range: 1500, durationMs: 1100 });
                return schedule();
            }
            case 'message': {
                ui.panel = true;
                ui.tab = 'now';
                const inp = $('#cmd');
                inp.value = `@${d.unit} `;
                ui.cmdDrafts.set(cmdDraftKey(), inp.value);
                inp.focus();
                return schedule();
            }
            case 'feeddrone':
                ui.feedDrone = d.unit;
                if (!composition(player.getState(), talon.state()).talonSlots.some((s) => s.w === 'feed') && !ui.pinned.includes('feed')) {
                    ui.pinned = ['feed', ...ui.pinned].slice(0, 2);
                    keys.delete('layout');
                }
                return schedule();
            case 'sensor':
                ui.feedSensor = d.s;
                return schedule();
            case 'closeinsp':
                ui.sel = null;
                return schedule();
            case 'review':
                return setReview(!ui.review);
            case 'golive':
                player.setTime(ui.liveT);
                return;
            case 'jump':
                stopPlay();
                return scrubTo(Number(d.t));
            case 'replay':
                player.setTime(sit.clock.start);
                return startPlay();
            case 'export':
                return void exportPackage();
            case 'hindsight':
                player.hindsight = !player.hindsight;
                keys.delete('now');
                return;
            case 'keys':
                return shortcuts();
            case 'overlay-close':
                if (t.closest('.modal') && !t.closest('button'))
                    return;
                $('#overlay').innerHTML = '';
                return;
            case 'intro':
                closePop();
                return intro(0);
            case 'intro-step':
                return intro(Number(d.step));
            case 'intro-done':
                store.set('intro', true);
                $('#overlay').innerHTML = '';
                return;
            case 'play': {
                ui.playing ? stopPlay() : startPlay();
                const popEl = document.getElementById('pop');
                if (ui.pop === 'dev' && popEl)
                    popEl.innerHTML = popContent('dev');
                return;
            }
            case 'speed': {
                ui.speed = ui.speed >= 4 ? 0.5 : ui.speed * 2;
                const popEl = document.getElementById('pop');
                if (ui.pop === 'dev' && popEl)
                    popEl.innerHTML = popContent('dev');
                return schedule();
            }
            case 'beat':
                return nextBeat();
            case 'autopilot': {
                ui.autopilot = !ui.autopilot;
                player.autopilot = ui.autopilot;
                toast(ui.autopilot ? 'Exercise autopilot on: the script takes the operator’s decisions.' : 'Exercise autopilot off: you decide.');
                const popEl = document.getElementById('pop');
                if (ui.pop === 'dev' && popEl)
                    popEl.innerHTML = popContent('dev');
                return schedule();
            }
            case 'aiprovider':
                ui.aiProvider = d.p;
                return schedule();
            case 'aisave': {
                const model = document.getElementById('aiModel')?.value.trim() ?? '';
                const key = document.getElementById('aiKey')?.value.trim() ?? '';
                const baseUrl = document.getElementById('aiBase')?.value.trim() ?? '';
                ui.ai = key && model ? { provider: ui.aiProvider ?? 'openai', model, key, baseUrl: baseUrl || undefined } : null;
                store.set('ai', ui.ai);
                closePop();
                toast(ui.ai ? `Live model on · ${ui.ai.model} · grounded, truth-guarded, never executing` : 'Scripted replies.');
                return schedule();
            }
            case 'aiclear':
                ui.ai = null;
                store.set('ai', null);
                closePop();
                toast('Scripted replies.');
                return schedule();
            case 'mic': {
                // P3 tri-state presence: click releases a transmit first (a hail or V can duck),
                // else cycles the ears. Mute never touches the radio or TALON's voice output.
                if (ui.listening) {
                    rec?.stop();
                    ui.listening = false;
                    keys.delete('rail');
                    schedule();
                    return;
                }
                ui.micMuted = !ui.micMuted;
                store.set('micMuted', ui.micMuted);
                keys.delete('rail');
                schedule();
                return;
            }
            case 'group': {
                const g = d.g;
                hiddenGroups.has(g) ? hiddenGroups.delete(g) : hiddenGroups.add(g);
                for (const l of player.getState().layers)
                    if (l.group === g)
                        engine.setLayerVisible(l.id, !hiddenGroups.has(g));
                a.setAttribute('aria-checked', String(!hiddenGroups.has(g)));
                return;
            }
            case 'base':
                engine.setLayerVisible(d.g, !engine.isLayerVisible(d.g));
                a.setAttribute('aria-checked', String(engine.isLayerVisible(d.g)));
                return;
            case 'setting': {
                const k = d.k;
                ui[k] = !ui[k];
                store.set(k, ui[k]);
                a.setAttribute('aria-checked', String(ui[k]));
                return;
            }
            case 'lighting': {
                const next = engine.getLighting() === 'day' ? 'night' : 'day';
                engine.setLighting(next, 1400);
                a.setAttribute('aria-checked', String(next === 'day'));
                return;
            }
            case 'view':
                return engine.setCamera(engine.getCameraMode() === 'perspective' ? 'topdown' : 'perspective', 1200);
            case 'zoomin':
            case 'zoomout': {
                const v = engine.getView();
                return engine.flyTo({ target: v.target, range: v.range * (d.act === 'zoomin' ? 0.6 : 1.6), pitch: v.pitch, bearing: v.bearing, durationMs: 400 });
            }
            case 'north': {
                const v = engine.getView();
                return engine.flyTo({ target: v.target, range: v.range, pitch: v.pitch, bearing: 0, durationMs: 600 });
            }
            case 'fit': {
                const cam = player.getState().phase.camera;
                if (cam)
                    engine.flyTo({ ...cam, durationMs: 1200 });
                return;
            }
            case 'ir': {
                const on = a.getAttribute('aria-pressed') !== 'true';
                engine.setThermal(on);
                a.setAttribute('aria-pressed', String(on));
                return;
            }
            case 'structoggle':
                structOpen = !structOpen;
                return schedule();
            case 'wmin': {
                ui.min.has(d.w) ? ui.min.delete(d.w) : ui.min.add(d.w);
                keys.delete('layout');
                return schedule();
            }
        }
    });
    // Evidence hover: TALON points, the map dims everything else (focus + context).
    app.addEventListener('pointerover', (e) => {
        const c = e.target.closest('[data-ev]');
        const u = e.target.closest('[data-hl]');
        if (u)
            engine.highlightUnit(u.dataset.hl);
        if (!c)
            return;
        const ev = evidenceFor(c.dataset.ev);
        if (!ev.length)
            return;
        ui.hoverEv = { ev, label: ev[0].label };
        schedule();
    });
    app.addEventListener('pointerout', (e) => {
        const c = e.target.closest('[data-ev]');
        if (e.target.closest('[data-hl]'))
            engine.highlightUnit(null);
        if (c && !c.contains(e.relatedTarget)) {
            ui.hoverEv = null;
            schedule();
        }
    });
    // Rail tooltips (One-style pills to the left of the rail).
    app.addEventListener('pointerover', (e) => {
        const b = e.target.closest('[data-tip]');
        const tip = $('#tip');
        if (!b)
            return tip.classList.remove('on');
        const [a, sub] = (b.dataset.tip ?? '').split('|');
        tip.innerHTML = `${b.querySelector('.dot')?.outerHTML ?? ''}<span>${esc(a)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}`;
        const r = b.getBoundingClientRect();
        tip.style.top = `${r.top + r.height / 2 - 15}px`;
        tip.style.left = `${r.left - tip.offsetWidth - 10}px`;
        tip.classList.add('on');
    });
    $('#cards').addEventListener('input', (e) => {
        const tgt = e.target;
        const st = ui.study;
        if (st && tgt instanceof HTMLTextAreaElement) {
            if (tgt.id === 'studyPrivateNote')
                st.saveReviewDraft(tgt.value, tgt.selectionStart ?? tgt.value.length, tgt.selectionEnd ?? tgt.value.length, true, player.getTime());
            else if (tgt.id === 'studyCollisionNote')
                st.state.collisionDraftNote = tgt.value;
            return;
        }
        const ta = tgt.closest('#dissentText');
        if (!ta || !ui.dissent)
            return;
        ui.dissentDrafts.set(draftKey(ui.dissent.item, ui.dissent.option), ta.value);
    });
    $('#composer').addEventListener('input', (e) => {
        const inp = e.target.closest('#cmd');
        if (!inp)
            return;
        ui.cmdDrafts.set(cmdDraftKey(), inp.value);
    });
    $('#composer').addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = $('#cmd');
        if (!inp.value.trim())
            return;
        command(inp.value);
        inp.value = '';
        ui.cmdDrafts.delete(cmdDraftKey());
    });
    $('#suggest').addEventListener('click', (e) => {
        const b = e.target.closest('[data-say]');
        if (b)
            command(b.dataset.say);
    });
    // Map: interrogate anything.
    let layerHit = 0;
    engine.on('layerclick', ({ id }) => {
        layerHit = performance.now();
        ui.sel = { kind: 'layer', id };
        schedule();
    });
    engine.on('unitclick', (id) => {
        layerHit = performance.now();
        ui.sel = { kind: 'unit', id };
        const u = player.getState().units.find((x) => x.id === id);
        if (u?.kind === 'drone' && (u.altitudeFt ?? 0) > 0)
            ui.feedDrone = id;
        schedule();
    });
    {
        let down = { x: 0, y: 0 };
        const map = $('#map');
        map.addEventListener('pointerdown', (e) => (down = { x: e.clientX, y: e.clientY }));
        map.addEventListener('click', (e) => {
            if (performance.now() - layerHit < 80 || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5)
                return;
            if (e.target.closest('.tte-pill, .tte-mt'))
                return;
            const r = engine.pick(e.clientX, e.clientY);
            if (!r)
                return;
            const ps = player.getState();
            for (const z of ['evac-order', 'evac-warning', 'evac-safe']) {
                const L = ps.layers.find((l) => l.id === z);
                const def = sit.layers.find((l) => l.id === z);
                if (L && def && def.spec.type === 'polygon' && def.spec.rings.some((ring) => inRing(r.x, r.y, ring))) {
                    ui.sel = { kind: 'layer', id: z };
                    return schedule();
                }
            }
            const f = r.fire;
            ui.sel = { kind: 'place', point: [r.x, r.y], info: { title: r.latLonText, sub: `${fmtN(r.elevation)} m · ${Math.round(r.slopeDeg)}° slope · ${r.aspect}`, Cover: esc(r.cover), Fuel: esc(r.fuel), Fire: f.state === 'burned' ? `Inside the perimeter${f.burnedAt ? ` · ${esc(f.burnedAt)}` : ''}` : `Outside${f.distanceToFront !== undefined ? ` · front ${fmtN(f.distanceToFront)} m` : ''}` } };
            schedule();
        });
        let pend = null;
        map.addEventListener('pointermove', (e) => {
            if (e.buttons || e.pointerType === 'touch')
                return;
            if (!pend)
                requestAnimationFrame(() => {
                    const p = pend;
                    pend = null;
                    const r = engine.pick(p.x, p.y);
                    $('#readout').innerHTML = r ? `<span>${esc(r.latLonText)}</span><i>·</i><span>${fmtN(r.elevation)} m</span><i>·</i><span>${esc(r.cover)}</span>` : '';
                });
            pend = { x: e.clientX, y: e.clientY };
        });
        map.addEventListener('pointerleave', () => ($('#readout').innerHTML = ''));
    }
    engine.on('view', (v) => {
        const c = $('#compassNeedle');
        if (c)
            c.style.transform = `rotate(${-v.bearing}deg)`;
        $('#viewBtn').innerHTML = ic(v.mode === 'perspective' ? 'view3d' : 'view2d');
    });
    document.addEventListener('keydown', (e) => {
        const ev = e;
        const tgt = ev.target instanceof HTMLElement ? ev.target : document.body;
        if (ev.key === 'Escape') {
            closeProbe();
            closePop();
            $('#overlay').innerHTML = '';
            // The TALON dock is persistent furniture — Esc clears state around it, not the dock.
            ui.dissent = null;
            ui.sel = null;
            ui.hoverEv = null;
            keys.delete('now');
            tgt.blur?.();
            return schedule();
        }
        if (tgt.id === 'track' && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight' || ev.key === 'Home' || ev.key === 'End')) {
            ev.preventDefault();
            stopPlay();
            if (ev.key === 'Home')
                scrubTo(sit.clock.start);
            else if (ev.key === 'End')
                scrubTo(sit.clock.end);
            else
                scrubTo(player.getTime() + (ev.key === 'ArrowRight' ? 1 : -1));
            return;
        }
        // F2: Alt+N promotes the Nth "Also waiting" row into the focus card. Never while a P0
        // life-safety interrupt preempts, never while typing, and only when the promote control is visibly actionable.
        if (ev.altKey && !ev.metaKey && !ev.ctrlKey && /^[1-9]$/.test(ev.key) && !tgt.closest('input, textarea, select, [contenteditable="true"]')) {
            if (!canDecide() || isBlockingChromeOpen() || ui.dissent || !isCardsSurfaceVisible())
                return;
            const mine = talon.state().open.filter((o) => !o.item.reraise);
            if (!mine.length || mine[0].item.level === 'interrupt')
                return;
            const focus = focusItem(mine);
            if (!focus)
                return;
            const o = mine.filter((x) => x !== focus)[Number(ev.key) - 1];
            if (!o)
                return;
            const promoteBtn = app.querySelector(`[data-act="promote"][data-item="${o.item.id}"]`);
            if (!isElementVisiblyActionable(promoteBtn))
                return;
            ev.preventDefault();
            ui.cardFocus = o.item.id;
            ui.lockedFocusId = o.item.id;
            keys.delete('cards');
            keys.delete('ustrip');
            schedule();
            return;
        }
        if (tgt.closest('input, textarea, select, [contenteditable="true"]') || ev.metaKey || ev.ctrlKey || ev.altKey) {
            if (tgt.id === 'dissentText' && ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey) && ui.dissent) {
                ev.preventDefault();
                answer(ui.dissent.item, ui.dissent.option, tgt.value);
            }
            return;
        }
        // F-01 (2026-11-06 audit): while the dissent box is open it owns the keyboard. A
        // stranded focus (body, buttons) must never turn prose into global commands —
        // printable characters route into the note, everything else is dead until the box
        // closes. Escape (handled above), Tab, and button-activation keys stay live.
        const dissentTa = document.getElementById('dissentText');
        const dissentVisible = !!dissentTa && !$('#cards')?.hidden && dissentTa.getClientRects().length > 0;
        if (ui.dissent && !isBlockingChromeOpen() && dissentVisible && !ev.ctrlKey && !ev.metaKey && !ev.altKey && ev.key !== 'Escape' && ev.key !== 'Tab') {
            const ae = document.activeElement;
            const onButton = ae?.tagName === 'BUTTON';
            const safeOnButton = ev.key === 'Enter' || ev.key === ' ' || ev.key.startsWith('Arrow') || ev.key === 'Home' || ev.key === 'End';
            if (!onButton || !safeOnButton) {
                ev.preventDefault();
                const ta = document.getElementById('dissentText');
                if (ta && ev.key.length === 1) {
                    if (document.activeElement !== ta)
                        ta.focus({ preventScroll: true });
                    const start = ta.selectionStart ?? ta.value.length;
                    const end = ta.selectionEnd ?? start;
                    ta.value = ta.value.slice(0, start) + ev.key + ta.value.slice(end);
                    ta.selectionStart = ta.selectionEnd = start + 1;
                    ui.dissentDrafts.set(draftKey(ui.dissent.item, ui.dissent.option), ta.value);
                }
                return;
            }
        }
        const k = ev.key.toLowerCase();
        // Dev menu (harness): Ctrl+Shift+D or backtick. Keyboard actions get no animation — instant.
        if ((ev.ctrlKey && ev.shiftKey && k === 'd') || ev.key === '`') {
            ev.preventDefault();
            return ui.pop === 'dev' ? closePop() : openPop('dev', $('#topbar'));
        }
        if (/^[1-9]$/.test(k)) {
            if (!canDecide() || !isCardsSurfaceVisible())
                return;
            if (ui.study) {
                if (ui.study.state.inReviewContext)
                    return;
                const studyBtns = [...$('#cards').querySelectorAll('.study-opt')];
                const sb = studyBtns[Number(k) - 1];
                if (sb && isElementVisiblyActionable(sb)) {
                    ev.preventDefault();
                    sb.click();
                }
                return;
            }
            const ts = talon.state();
            // F2: keys 1-3 always answer the FOCUS card (the operator may have promoted a
            // queued item into it — the keys follow the card, never the queue order).
            const focus = focusItem(ts.open.filter((o) => !o.item.reraise));
            const opts = (focus?.item.options ?? []).filter((o) => !(focus?.item.compare && o.toggle));
            const o = opts[Number(k) - 1];
            if (!focus || !o)
                return;
            const btn = $('#cards').querySelector(`.opt[data-item="${focus.item.id}"][data-opt="${o.id}"]`);
            if (isElementVisiblyActionable(btn)) {
                ev.preventDefault();
                answer(focus.item.id, o.id);
            }
            else if (btn) {
                ev.preventDefault();
                btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                toast('Revealed option — press key again or click to confirm');
            }
            return;
        }
        if (k === '/') {
            ev.preventDefault();
            ui.panel = true;
            ui.tab = 'now';
            schedule();
            setTimeout(() => $('#cmd').focus(), 20);
        }
        else if (k === ' ' && !tgt.closest('button, [role="tab"], a[href]')) {
            // A focused control owns Space — the browser activates the button; the global
            // play/pause must never steal it (critique 2026-11-11: Space on a decision
            // option paused the exercise instead of pressing the operator's choice).
            ev.preventDefault();
            ui.playing ? stopPlay() : startPlay();
        }
        else if (k === '.')
            nextBeat();
        else if (k === 't') {
            ui.panel = !ui.panel;
            if (ui.panel && !canCoexistDeckAndPanel())
                saveAndYieldDeck();
            else if (!ui.panel)
                restoreYieldedDeck();
            keys.delete('phead');
            schedule();
        }
        else if (k === 'r')
            setReview(!ui.review);
        else if (k === 'v')
            toggleVoice();
        else if (k === 'm') {
            // Muting ends a transmit too — muted and transmitting is incoherent.
            if (ui.listening) {
                rec?.stop();
                ui.listening = false;
            }
            ui.micMuted = !ui.micMuted;
            store.set('micMuted', ui.micMuted);
            keys.delete('rail');
            schedule();
        }
        else if (k === 'c')
            engine.setCamera(engine.getCameraMode() === 'perspective' ? 'topdown' : 'perspective', 1200);
        else if (k === 'l') {
            const next = engine.getLighting() === 'day' ? 'night' : 'day';
            engine.setLighting(next, 1400);
            const sw = document.querySelector('#pop [data-act=lighting]');
            if (sw)
                sw.setAttribute('aria-checked', String(next === 'day'));
        }
        else if (k === 'i') {
            // XC-1 (2026-11-06 audit): the sensor buttons render data-act="sensor" data-s="ir" —
            // the old [data-act=ir] selector matched nothing, so every press threw. No feed up: no-op.
            const b = app.querySelector('[data-act="sensor"][data-s="ir"]');
            if (b)
                b.click();
        }
        else if (k === '?')
            shortcuts();
    });
    // ------------------------------------------------------------------ start
    // Theme posture first (A3): stored tokens apply before the first paint, and the
    // engine's palette rides the same CSS variables (readDesignTokens → setPalette).
    const urlSkin = params.get('skin') === 'daylight' || params.get('theme') === 'daylight' ? 'daylight' : params.get('skin') === 'dark' || params.get('theme') === 'dark' ? 'dark' : null;
    applyTheme(urlSkin ?? store.get('theme', 'dark'));
    // P1 record loop: a first-time visitor to the canonical console boots INSIDE the record —
    // reviewing the closed S-04 permitted-burn incident — until the S-05 breakout preempts.
    // Suites and deep links are unaffected: the choreography requires both `situation` and
    // `intro` params to be absent, and `?boot=live|record` forces either path.
    const bootMode = params.get('boot');
    const urlCp = params.get('checkpoint');
    const urlVar = params.get('studyVariant');
    const urlDisp = params.get('dispatchMode');
    const isStudyBoot = params.get('situation') === 'study-90s' || !!urlCp;
    const choreo = !isStudyBoot && ((bootMode === 'record') || (!params.has('situation') && !params.has('intro') && !params.has('phase') && !store.get('recordIntro', false) && ui.sit === 'wui-breakout' && bootMode !== 'live'));
    if (isStudyBoot) {
        await mountStudy({
            checkpoint: urlCp ?? 'opening',
            variant: urlVar ?? 'pending',
            dispatchMode: urlDisp ?? 'linked',
            skipReview: params.get('skipReview') === '1',
        });
    }
    else if (choreo) {
        await mount('falsepos');
        ui.recordMode = true;
        ui.review = true;
        player.setTime(6);
        ui.liveT = 6;
        ui.lastSeen = 6;
    }
    else {
        await mount(ui.sit, params.get('phase'));
    }
    if (params.get('autoplay') === '1')
        startPlay();
    $('#boot').classList.add('gone');
    if (choreo) {
        window.sentinelBoot = { preempt: () => void runPreemption(), resume: () => void resumeRecord(), live: () => void returnLive() };
        window.setTimeout(() => void runPreemption(), 9000);
    }
    else if (!store.get('intro', false) && params.get('intro') !== '0')
        intro(0);
}
// ============================================================================
// Static shell
// ============================================================================
const SHELL = `
<header class="topbar glass" id="topbar"></header>
<details class="tools"><summary class="btn map-summary">${ic('layers')} Map tools</summary><div class="map-controls glass">
  <div class="toolgroup glass">
    <button class="btn compass" data-act="north" aria-label="Reset to north" title="North up"><svg viewBox="0 0 24 24" width="22" height="22" id="compassNeedle" aria-hidden="true"><path d="M12 3 15 12H9z" fill="var(--critical)"/><path d="M12 21 9 12h6z" fill="var(--n-8)"/></svg></button>
    <button class="btn" id="viewBtn" data-act="view" aria-label="2D / 3D (C)" title="2D / 3D (C)">${ic('view3d')}</button>
  </div>
  <div class="toolgroup glass">
    <button class="btn" data-act="zoomin" aria-label="Zoom in">${ic('plus')}</button>
    <button class="btn" data-act="zoomout" aria-label="Zoom out">${ic('minus')}</button>
    <button class="btn" data-act="fit" aria-label="Frame the incident" title="Frame the incident">${ic('fit')}</button>
  </div>
  <div class="toolgroup glass">
    <button class="btn" data-act="pop" data-pop="layers" aria-label="Layers" title="Layers">${ic('layers')}</button>
    <button class="btn" data-act="ir" aria-pressed="false" aria-label="Thermal map (I)" title="Thermal map (I)">${ic('ir')}</button>
  </div>
</div></details>
<div class="readout glass" id="readout" aria-hidden="true"></div>
<section class="inspector glass" id="inspector" aria-label="Inspector" hidden></section>
<div class="timeline glass" id="timeline" role="region" aria-label="Incident timeline" hidden>
  <div class="exercise" id="exercise" aria-label="Exercise controls (harness)"></div>
  <div class="track" id="track" role="slider" aria-label="Incident timeline" aria-orientation="horizontal" tabindex="0">
    <div class="line"></div><div class="fill" id="tlfill"></div><div class="future" id="tlfuture"></div>
    <div id="tlmarks"></div><div class="head" id="tlhead"></div><div class="ticks" id="tlticks"></div><div class="scrubtip" id="scrubtip"></div>
  </div>
  <div class="tl-right"><span class="holdmsg" id="holdmsg"></span></div>
</div>
<section class="dock" id="dock" aria-label="Crew deck">
  <div class="slots" id="slots"></div>
</section>
<div class="deckpanel" id="deckPanel" role="complementary" aria-label="Category panel" hidden></div>
<div class="feedwing" id="feedWing" role="complementary" aria-label="Drone feed" hidden></div>
<nav class="rail" id="rail" aria-label="TALON"></nav>
<aside class="chat glass" id="panel" aria-label="TALON">
  <header class="phead" id="phead"></header>
  <nav class="ptabs" id="ptabs" aria-label="TALON views"></nav>
  <div class="urgent-strip" id="urgentStrip" role="region" aria-label="Queue and urgent status" hidden></div>
  <div class="wstage" id="wstage">
    <div class="cards" id="cards" role="region" aria-label="TALON decision cards" aria-live="polite"></div>
    <div class="pbody" id="pbody" aria-live="polite" tabindex="0"></div>
  </div>
  <form class="composer" id="composer" autocomplete="off">
    <div class="gate gatecallout" id="gatecallout" role="status" aria-live="polite" hidden style="margin:0 0 8px"></div>
    <div class="caps" id="ptt" role="status" hidden style="color:var(--talon);padding:0 2px 6px;letter-spacing:.08em">PTT TX · AUDIO INTERRUPTS HELD</div>
    <div class="suggest" id="suggest"><button type="button" class="chip" data-say="status">Status</button><button type="button" class="chip" data-say="what changed">What changed?</button><button type="button" class="chip" data-say="why">Why?</button><button type="button" class="chip" data-say="show route b">Show route B</button><button type="button" class="chip" data-say="help">Help</button></div>
    <div class="field"><input id="cmd" placeholder="Ask TALON, or @E-31 to message a unit" aria-label="Command"><button type="button" class="chip suggest-tog" data-act="suggest-toggle" aria-expanded="false" aria-controls="suggest" hidden>Prompts</button><button type="button" class="btn icon sm ghost" data-act="voice" aria-label="Talk to TALON">${ic('mic', 'sm')}</button><button class="btn icon sm" type="submit" aria-label="Send">${ic('send', 'sm')}</button></div>
    <div class="to">Talking to <b>TALON</b> · <span id="aiBasis">replies are scripted in this prototype</span></div>
  </form>
</aside>
<div class="toasts" id="toasts" aria-live="assertive"></div>
<div class="tip" id="tip" aria-hidden="true"></div>
<div id="overlay"></div>`;
// ============================================================================
// Time scale: dense moments get more room (segments weighted by √duration)
// ============================================================================
class TimeScale {
    constructor(sit) {
        const a = new Set([sit.clock.start, sit.clock.end, ...sit.phases.map((p) => p.t).filter((t) => t > sit.clock.start && t < sit.clock.end)]);
        this.anchors = [...a].sort((x, y) => x - y);
        this.cum = [0];
        for (let i = 1; i < this.anchors.length; i++)
            this.cum.push(this.cum[i - 1] + Math.sqrt(Math.max(0.01, this.anchors[i] - this.anchors[i - 1])));
    }
    pos(t) {
        const A = this.anchors, C = this.cum, tot = C[C.length - 1] || 1;
        if (A.length < 2)
            return 0;
        if (t <= A[0])
            return 0;
        for (let i = 1; i < A.length; i++)
            if (t <= A[i])
                return (C[i - 1] + ((t - A[i - 1]) / (A[i] - A[i - 1])) * (C[i] - C[i - 1])) / tot;
        return 1;
    }
    time(p) {
        const A = this.anchors, C = this.cum, tot = C[C.length - 1] || 1;
        if (A.length < 2)
            return A[0] ?? 0;
        const v = clamp(p, 0, 1) * tot;
        for (let i = 1; i < A.length; i++)
            if (v <= C[i])
                return A[i - 1] + ((v - C[i - 1]) / Math.max(1e-9, C[i] - C[i - 1])) * (A[i] - A[i - 1]);
        return A[A.length - 1];
    }
}
function buildGrowth(sit, world) {
    const f1 = sit.layers.find((l) => l.id === 'fire')?.spec;
    if (!f1 || f1.type !== 'field')
        return null;
    const rev = sit.layers.find((l) => l.id === 'fire-rev');
    const f2 = rev?.spec.type === 'field' ? rev.spec : null;
    const cellAc = (world.frame.widthMeters / f1.cols) * (world.frame.heightMeters / f1.rows) / 4046.86;
    const hist = (data) => Float32Array.from(data).sort();
    const h1 = hist(f1.data), h2 = f2 ? hist(f2.data) : null;
    const count = (h, t) => {
        let lo = 0, hi = h.length;
        while (lo < hi) {
            const m = (lo + hi) >> 1;
            if (h[m] <= t)
                lo = m + 1;
            else
                hi = m;
        }
        return lo * cellAc;
    };
    const t = [], a = [], b = [];
    const t0 = Math.max(sit.clock.start, sit.phases.find((p) => p.id === 'C')?.t ?? 0), t1 = sit.clock.end;
    for (let x = t0; x <= t1 + 1e-6; x += 1) {
        t.push(x);
        a.push(count(h1, x));
        if (h2)
            b.push(count(h2, x));
    }
    const sw = typeof rev?.from === 'number' ? rev.from : null;
    return { t, a, b: h2 ? b : null, switchAt: sw, max: Math.max(...a, ...(h2 ? b : [0])) };
}
function growthChart(g, ps) {
    const W = 300, H = 120, L = 30, B = 16, T = 8;
    const x = (t) => L + ((t - g.t[0]) / (g.t[g.t.length - 1] - g.t[0])) * (W - L - 4);
    const y = (v) => T + (1 - v / (g.max * 1.05)) * (H - T - B);
    const known = g.switchAt !== null && (ps.t >= g.switchAt || ps.hindsight);
    // What TALON projects now: the corrected field once the spot fire is known.
    const cur = known && g.b ? g.b : g.a;
    const path = (vals, from, to) => g.t.map((t, i) => [t, vals[i]]).filter(([t]) => t >= from && t <= to).map(([t, v], i) => `${i ? 'L' : 'M'}${x(t).toFixed(1)},${y(v).toFixed(1)}`).join('');
    const now = clamp(ps.t, g.t[0], g.t[g.t.length - 1]);
    const end = g.t[g.t.length - 1];
    const area = `${path(cur, g.t[0], now)}L${x(now).toFixed(1)},${y(0)}L${x(g.t[0])},${y(0)}Z`;
    const ticks = [0, 0.5, 1].map((k) => Math.round((g.max * k) / 10) * 10);
    const tT = [g.t[0], Math.round((g.t[0] + end) / 2), end];
    const nowV = cur[g.t.findIndex((t) => t >= now)] ?? 0;
    // the projection's honest uncertainty: ±18% widening from now, clamped to the chart
    let band = '';
    if (end - now > 1e-6) {
        const up = [], dn = [];
        for (let i = 0; i < g.t.length; i++) {
            const t = g.t[i];
            if (t < now - 1e-6)
                continue;
            const u = (t - now) / (end - now);
            const v = cur[i];
            up.push(`${up.length ? 'L' : 'M'}${x(t).toFixed(1)},${y(Math.min(v * (1 + 0.18 * u), g.max * 1.05)).toFixed(1)}`);
            dn.push(`L${x(t).toFixed(1)},${y(Math.max(v * (1 - 0.18 * u), 0)).toFixed(1)}`);
        }
        band = `<path d="${up.join('')}${dn.reverse().join('')}Z" fill="color-mix(in srgb, var(--viz-1) 12%, transparent)"/>`;
    }
    // why the projection jumped: the T+89 spot fire, marked on the chart itself
    const swX = g.switchAt !== null && g.switchAt >= g.t[0] && g.switchAt <= end ? x(g.switchAt) : null;
    const flag = known && swX !== null ? `<line class="evflag" x1="${swX.toFixed(1)}" x2="${swX.toFixed(1)}" y1="${T}" y2="${H - B}"/><text class="evflag-lbl" x="${(swX + (swX > W - 44 ? -3 : 3)).toFixed(1)}" y="${T + 8}" text-anchor="${swX > W - 44 ? 'end' : 'start'}">SPOT-1</text>` : '';
    const legend = known && g.b ? `<div class="clegend"><span><i style="background:var(--viz-1)"></i>Projection now</span><span><i style="background:var(--viz-2)"></i>Earlier projection</span></div>` : `<div class="clegend"><span><i style="background:var(--viz-1)"></i>Burned area · projected after now (dashed)</span></div>`;
    return `<div style="display:grid;grid-template-rows:auto 1fr;height:calc(100% - 22px);gap:4px"><div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap"><b class="num" style="font-size:var(--fs-heading)">${fmtN(nowV)} ac</b><span style="color:var(--text-3);font-size:var(--fs-micro)">at ${fmtT(ps.t)}</span><span class="grow"></span>${legend}</div>
    <svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Burned area over time, ${fmtN(nowV)} acres now">
      ${ticks.map((v) => `<line class="grid" x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${L - 4}" y="${y(v) + 3}" text-anchor="end">${v}</text>`).join('')}
      ${tT.map((t, idx) => `<text class="axis" x="${x(t)}" y="${H - 3}" text-anchor="${idx === tT.length - 1 ? 'end' : 'middle'}">${fmtT(t)}</text>`).join('')}
      <path class="s1f" d="${area}"/>
      ${known && g.b ? `<path class="s2" d="${path(g.a, g.switchAt ?? g.t[0], end)}"/>` : ''}
      ${band}
      <path class="s1" d="${path(cur, g.t[0], now)}"/><path class="s1 proj" d="${path(cur, now, end)}"/>
      <line class="now" x1="${x(now)}" x2="${x(now)}" y1="${T}" y2="${H - B}"/>
      ${flag}
      <circle class="hdot" cx="${x(now)}" cy="${y(nowV)}" r="4" fill="var(--viz-1)"/>
    </svg></div>`;
}
function inRing(x, y, ring) {
    let c = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i], [xj, yj] = ring[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
            c = !c;
    }
    return c;
}
