/**
 * scenarioPlayer.ts: situation timeline player (tier 2 runtime)
 * --------------------------------------------------------------
 * Mounts a declarative situation file (tte.situation/1) on an engine and plays it.
 *
 *  - The map is a function of (situation, scene time, decisions). `resolve(t)` is
 *    pure: scrubbing backwards restores the earlier state exactly, nothing accumulates.
 *  - Phases are named instants on the scene clock (doc 12: A Standby, B Detection,
 *    C Sizing, D Plan, E Authorized, F Operations, G Revision). A situation lists only
 *    the phases it has; the player does not know what they mean.
 *  - Plan routes take their look from their role (primary / alternate). Before the plan
 *    is committed the operator can swap roles directly; after it, a swap is a draft that
 *    renders next to the committed plan until it is approved or rejected.
 *  - Decisions are data too. The exercise script and the operator both record decisions
 *    (authorize, answer, draft, approve...). Script decisions taken by the operator role
 *    only apply when `autopilot` is on, so a live operator is never pre-empted.
 *  - Time references can name a decision: "@authorize", "@approve", "@answer:plan:yes",
 *    each with an optional offset in minutes ("@authorize+6"). A reference to a decision
 *    that has not happened resolves to +Infinity, so whatever hangs off it does not exist.
 *  - The engine is driven only through its public API. No runtime imports.
 */
import type { Engine, LabelsOverlaySpec, LayerState, LineOverlaySpec, OverlaySpec, UnitSpec, Vec2 } from './terrainEngine.js';

/**
 * Scene minutes; a phase id ("D", "D+2"); a decision ("@authorize", "@answer:item:option+10");
 * or a list, which resolves to the earliest of its members.
 */
export type TimeRef = number | string | (number | string)[];

export interface Provenance {
  basis: 'measured' | 'modeled' | 'authored';
  source: string;
}

export interface PhaseDef {
  id: string;
  name: string;
  /** Scene minutes (T0 = first report). */
  t: number;
  /** The phase cannot start before this (e.g. "@authorize"): no authorization, no Phase E. */
  after?: TimeRef;
  /** Shell widgets that serve this phase best (a suggestion, never forced). */
  dock?: string[];
  operator?: string;
  talon?: string;
  job?: string;
  camera?: { target: Vec2; range: number; pitch: number; bearing: number };
  /** Suggested sensor feed; opened when the player directs the view. */
  feed?: { drone: string; sensor?: 'eo' | 'ir' } | null;
  /** Shell affordances for this phase (e.g. 'authorize', 'approve', 'reject'). */
  actions?: string[];
  /** A gated action waiting on the operator; it lapses at `expires` (silence is never approval). */
  gate?: { label: string; expires: number; item?: string };
}

export interface TimedLayer {
  id: string;
  /** Layer-catalogue kind (detections, firePerimeter, isochrones, routes, evacZones...). */
  group: string;
  name?: string;
  from?: TimeRef;
  until?: TimeRef;
  provenance?: Provenance;
  spec: OverlaySpec;
  /** State keyframes; before the first one the spec's own state applies. */
  states?: { at: TimeRef; state: LayerState }[];
  /** Spec patches keyframed in time (marker text, label text...). Later patches win. */
  patches?: { at: TimeRef; spec: Record<string, unknown>; when?: TimeRef; unless?: TimeRef }[];
  /** Plan route id: styling comes from the route's current role. */
  route?: string;
  /** Replacement window used when the player shows hindsight (what is known now). */
  hindsight?: { from?: TimeRef; until?: TimeRef };
}

export interface TimedUnit {
  spec: UnitSpec;
  from?: TimeRef;
  until?: TimeRef;
  /**
   * `rel`: track times in the patch are minutes after the patch's own time, so a drive can
   * hang off a decision ("@authorize+1"). `when` / `unless` gate a patch on other references.
   */
  patches?: { at: TimeRef; spec: Partial<UnitSpec>; rel?: boolean; when?: TimeRef; unless?: TimeRef }[];
  provenance?: Provenance;
  /** Shell-facing facts that are not rendering (battery, dock, role), keyframed like patches. */
  info?: { at: TimeRef; data: Record<string, string | number> }[];
}

export interface RouteDef {
  id: string;
  name: string;
  /** Style overrides for each role (merged over the layer spec). */
  primary: Partial<LineOverlaySpec>;
  alternate: Partial<LineOverlaySpec>;
  /** Where the draft marker sits. */
  anchor?: Vec2;
}

/** `supervisor`: a second authority (exercise inject); its script decisions always apply. */
export type Actor = 'talon' | 'operator' | 'supervisor';
interface DecisionBase {
  at: number;
  /** Who takes it. Script decisions by the operator role only apply under autopilot. */
  by?: Actor;
  /** Script only: applies if this reference has happened by `at` (e.g. no draft without a plan). */
  when?: TimeRef;
  /** Script only: skip when the active primary route already matches this id. */
  unlessPrimary?: string;
  /** Draft expiry time (after which an unapproved draft is no longer actionable). */
  expires?: TimeRef;
  /** Script only: the decision's time is this reference (e.g. "@answer:escalate:hold+7"), not `at`. */
  atRef?: TimeRef;
}
export type Decision = DecisionBase &
  (
    | { kind: 'primary'; route: string }
    | { kind: 'draft'; route: string; note?: string }
    | { kind: 'approve' }
    | { kind: 'reject' }
    | { kind: 'authorize' }
    | { kind: 'answer'; item: string; option: string; note?: string }
  );

export interface DecisionSnapshot {
  primary: string | null;
  authorizedRoute: string | null;
  planVersion: number;
  draftRoute: string | null;
  prePrimary: string | null;
  prePlanVersion: number;
}

/** A decision in force, with where it came from. */
export type AppliedDecision = Decision & { source: 'script' | 'operator'; actor: Actor; snapshot?: DecisionSnapshot };

export interface TelemetryValue {
  value: string;
  basis?: Provenance['basis'];
  source?: string;
  level?: 'ok' | 'warn' | 'bad';
  /** Optional numbers for shells that draw gauges (wind direction in degrees, speeds...). */
  num?: number;
  dir?: number;
}

export interface Situation {
  schema: 'tte.situation/1';
  id: string;
  meta: {
    title: string;
    subtitle?: string;
    coords?: string;
    size?: string;
    attribution?: string;
    disclaimer?: string;
    /** ISO time of scene minute 0, or one per lighting mode (exercise variants). */
    epoch?: string | { day: string; night: string };
    tz?: string;
    feedDrone?: string;
    /** Cross-incident references: how this incident cites (or is cited by) others in the sector log. */
    refs?: string[];
  };
  clock: { start: number; end: number };
  phases: PhaseDef[];
  layers: TimedLayer[];
  units: TimedUnit[];
  routes?: { defs: RouteDef[]; primary: string; committedAt?: TimeRef };
  /** What happened in the exercise: TALON drafts, operator approvals. */
  script?: Decision[];
  telemetry?: { at: TimeRef; values: Record<string, TelemetryValue> }[];
  presets?: { name: string; sub?: string; target: Vec2; range: number; pitch: number; bearing: number }[];
  /** Keyframed structured data for shell boards (evacuation status...). Latest keyframe wins. */
  boards?: Record<string, { at: TimeRef; data: unknown }[]>;
  /** Copilot script (talon.ts). The player does not read it. */
  talon?: unknown;
}

export interface UnitState {
  id: string;
  kind: UnitSpec['kind'];
  name?: string;
  type?: string;
  status?: UnitSpec['status'];
  detail?: string;
  altitudeFt?: number;
  /** Scene minute the current track ends (arrival), if moving. */
  arrives?: number;
  provenance?: Provenance;
  info: Record<string, string | number>;
}

export interface PlayerState {
  t: number;
  phaseIndex: number;
  phase: PhaseDef;
  primary: string | null;
  /** Committed primary route at initial authorization or latest approved revision (null while un-authorized). */
  authorizedRoute: string | null;
  /** Monotonic plan version: 0 = proposed, 1 = initial authorization, 2+ = approved revision. */
  planVersion: number;
  draft: { route: string; by?: string; note?: string; at?: number; expiresAt?: number | null } | null;
  /** Outcome of the latest revision lifecycle on top of an authorized plan. */
  revisionOutcome: 'none' | 'pending' | 'approved' | 'rejected' | 'expired';
  committed: boolean;
  /** When the plan was authorized (scene minutes), if it has been. */
  committedT: number | null;
  playing: boolean;
  autopilot: boolean;
  hindsight: boolean;
  telemetry: Record<string, TelemetryValue>;
  layers: { id: string; group: string; name?: string; state: LayerState; provenance?: Provenance; since: number; updated: number }[];
  units: UnitState[];
  gate: (PhaseDef['gate'] & { open: boolean }) | null;
}

export type PlayerEvent = 'change' | 'phase';

interface Resolved {
  layers: Map<string, { spec: OverlaySpec; sig: string; state: LayerState; group: string; name?: string; provenance?: Provenance; since: number; updated: number }>;
  units: { list: UnitSpec[]; sig: string; meta: UnitState[] };
  primary: string | null;
  authorizedRoute: string | null;
  planVersion: number;
  draft: PlayerState['draft'];
  revisionOutcome: PlayerState['revisionOutcome'];
}

/** Decisions in force at a time, and the references they resolve. */
interface Ctx {
  t: number;
  applied: AppliedDecision[];
  cache: Map<string, number>;
}

const DRAFT_PREFIX = 'draft:';

export class ScenarioPlayer {
  readonly situation: Situation;
  private engine: Engine;
  private t: number;
  private overrides: Decision[] = [];
  private applied = new Map<string, { sig: string; state: LayerState }>();
  private unitSig = '';
  private listeners = new Map<PlayerEvent, Set<(s: PlayerState) => void>>();
  private truncateListeners = new Set<(t: number) => void>();
  private offs: (() => void)[] = [];
  private fadeMs = 0;
  private lastPhase = -1;
  private playing = false;
  private playTimer = 0;
  private feedByDirector = false;
  private disposed = false;
  private ctxCache: Ctx | null = null;
  private resolved: { t: number; ver: number; r: Resolved } | null = null;
  private ver = 0;
  private _autopilot: boolean;
  private _hindsight = false;
  /** When true, phase changes also move the camera and open the suggested feed. */
  director = true;

  constructor(engine: Engine, situation: Situation, opts: { phase?: number; director?: boolean; autopilot?: boolean } = {}) {
    if (situation.schema !== 'tte.situation/1') throw new Error(`scenarioPlayer: unsupported schema "${situation.schema}"`);
    this.engine = engine;
    this.situation = situation;
    this.director = opts.director ?? true;
    this._autopilot = opts.autopilot ?? false;
    this.t = situation.phases[opts.phase ?? 0]?.t ?? situation.clock.start;
    this.offs.push(
      engine.on('time', (t: number) => this.onTime(t)),
      engine.on('pip', (p: { open: boolean }) => {
        if (!p.open) this.feedByDirector = false;
      }),
    );
    engine.setSceneTime(this.t, 0);
    this.apply(0);
    this.lastPhase = this.phaseIndexAt(this.t);
    if (this.director) this.direct(this.lastPhase, 0);
  }

  // ------------------------------------------------------------------ public API

  /** Exercise playback: the script also takes the operator's decisions. */
  get autopilot() {
    return this._autopilot;
  }
  set autopilot(on: boolean) {
    if (on === this._autopilot) return;
    this._autopilot = on;
    this.changed(350);
  }

  /** Show what is known now (hindsight layers) at every time, e.g. in an after-action review. */
  get hindsight() {
    return this._hindsight;
  }
  set hindsight(on: boolean) {
    if (on === this._hindsight) return;
    this._hindsight = on;
    this.changed(450);
  }

  getState(): PlayerState {
    const t = this.t;
    const c = this.ctx(t);
    const r = this.resolve(t);
    const i = this.phaseIndexAt(t);
    const phases = this.situation.phases;
    const committed = this.committedAt(t);
    let gate: PlayerState['gate'] = null;
    for (let k = i; k >= 0; k--) {
      const g = phases[k].gate;
      if (!g) continue;
      const answered = !!g.item && c.applied.some((a) => a.kind === 'answer' && a.item === g.item && a.at <= t + 1e-6);
      gate = { ...g, open: !committed && !answered && t < g.expires - 1e-6 && t >= this.phaseStartIn(k, c) - 1e-6 };
      break;
    }
    const ct = this.committedTime(c);
    return {
      t,
      phaseIndex: i,
      phase: phases[i],
      primary: r.primary,
      authorizedRoute: r.authorizedRoute,
      planVersion: r.planVersion,
      draft: r.draft,
      revisionOutcome: r.revisionOutcome,
      committed,
      committedT: committed && Number.isFinite(ct) ? ct : null,
      playing: this.playing,
      autopilot: this._autopilot,
      hindsight: this._hindsight,
      telemetry: this.telemetryAt(t),
      layers: [...r.layers.entries()].map(([id, l]) => ({ id, group: l.group, name: l.name, state: l.state, provenance: l.provenance, since: l.since, updated: l.updated })),
      units: r.units.meta,
      gate,
    };
  }

  /** Jump (tweened) to a phase: clock, layers with cross-fades, and, when directing, camera and feed. */
  setPhase(index: number, durationMs = 1600): void {
    const phases = this.situation.phases;
    const i = Math.max(0, Math.min(phases.length - 1, Math.round(index)));
    if (!this.playing) this.stop();
    this.fadeMs = Math.min(700, Math.max(250, durationMs * 0.45));
    const start = this.phaseStart(i);
    const p = phases[i];
    const to = Number.isFinite(start) ? start : p.t;
    this.engine.setSceneTime(to, durationMs);
    if (durationMs <= 0) this.onTime(to);
    if (this.director) this.direct(i, durationMs);
    this.lastPhase = i;
    this.emit('phase');
  }

  next(durationMs?: number) {
    this.setPhase(this.phaseIndexAt(this.t) + 1, durationMs);
  }

  prev(durationMs?: number) {
    const i = this.phaseIndexAt(this.t);
    // From inside a phase, "previous" returns to its start first.
    this.setPhase(this.t > this.phaseStart(i) + 0.01 ? i : i - 1, durationMs);
  }

  /** Scrub: instant, no camera moves. `fadeMs` cross-fades layers (live playback). */
  setTime(minutes: number, opts: { fadeMs?: number } = {}): void {
    this.stop();
    this.fadeMs = opts.fadeMs ?? 0;
    const c = this.situation.clock;
    this.engine.setSceneTime(Math.max(c.start, Math.min(c.end, minutes)), 0);
  }

  getTime(): number {
    return this.t;
  }

  phaseIndexAt(t: number): number {
    const c = this.ctx(t);
    let i = 0;
    for (let k = 0; k < this.situation.phases.length; k++) if (this.phaseStartIn(k, c) <= t + 1e-6) i = k;
    return i;
  }

  /** When phase `i` starts given the decisions in force at `t` (Infinity while it is gated). */
  phaseStart(i: number, t = this.t): number {
    return this.phaseStartIn(i, this.ctx(t));
  }

  /** Resolve any time reference against the decisions in force at `t`. */
  resolveRef(r: TimeRef, t = this.t): number {
    return this.refIn(r, this.ctx(t));
  }

  /** Decisions in force at `t`, in order, with their source. */
  getDecisions(t = this.t): AppliedDecision[] {
    return [...this.ctx(t).applied];
  }

  /** Every operator decision recorded this session (including ones after the current time). */
  getOverrides(): Decision[] {
    return [...this.overrides];
  }

  /** F-02 (2026-11-06 audit): re-arm operator decisions recorded in a previous session of
   *  this situation (record-loop round trips). Decisions are data — restoring the ledger
   *  and seeking re-derives the whole world (patches, receipts, banners, map) at their
   *  originally logged times, so nothing the operator authorized is lost off a bookmark. */
  restoreOverrides(entries: Decision[]): void {
    this.overrides = entries.map((d) => ({ ...d }));
    this.ctxCache = null;
    this.changed(0);
  }

  /** Pure route & plan-version state at any scene time `t` (safe for Review/History queries). */
  routeSummary(t = this.t) {
    const c = this.ctx(t);
    return { ...this.routeState(c), committed: this.committedAt(t) };
  }

  answerOf(item: string, t = this.t): (AppliedDecision & { kind: 'answer' }) | null {
    for (const d of this.ctx(t).applied) if (d.kind === 'answer' && d.item === item) return d;
    return null;
  }

  /** Record the operator's answer to a copilot question. Returns false if it was already answered. */
  answer(item: string, option: string, note?: string): boolean {
    if (this.answerOf(item)) return false;
    this.decide({ at: this.t, kind: 'answer', item, option, by: 'operator', ...(note ? { note } : {}) });
    return true;
  }

  /** Record or replace an explicit external/study fact marker at a scene timestamp (never auto-executes operator gates). */
  setStudyFact(item: string, at: number, option = 'yes', by: Actor = 'supervisor'): void {
    this.overrides = this.overrides.filter((d) => !(d.kind === 'answer' && d.item === item));
    this.overrides.push({ at, kind: 'answer', item, option, by });
    this.ctxCache = null;
    this.changed(0);
  }

  clearStudyFact(item: string): void {
    const before = this.overrides.length;
    this.overrides = this.overrides.filter((d) => !(d.kind === 'answer' && d.item === item));
    if (this.overrides.length !== before) {
      this.ctxCache = null;
      this.changed(0);
    }
  }

  /**
   * A shell board at time t: keyframes in time order, each merged over the previous one
   * (objects by key, arrays of objects with an `id` by id), so a keyframe can carry only
   * what changed and decision-gated keyframes compose with the rest.
   */
  boardAt<T = unknown>(name: string, t = this.t): T | null {
    const c = this.ctx(t);
    const frames = (this.situation.boards?.[name] ?? [])
      .map((b, k) => ({ b, k, at: this.refIn(b.at, c) }))
      .filter((x) => x.at <= t + 1e-6)
      .sort((a, b) => a.at - b.at || a.k - b.k);
    if (!frames.length) return null;
    let out: unknown = undefined;
    for (const f of frames) out = mergeBoard(out, f.b.data);
    if (name === 'evac' && out && typeof out === 'object' && this.situation.routes) {
      out = syncEvacBoard(out as Record<string, unknown>, this.resolve(t), c, t, (ref) => this.refIn(ref, c, Infinity), this.committedAt(t));
    }
    return out as T;
  }

  /** Autoplay through the remaining phases, then on to the end of the clock. */
  play(): void {
    if (this.playing) return;
    const ph = this.situation.phases;
    if (this.t >= this.situation.clock.end - 0.01) this.setPhase(0, 0);
    this.playing = true;
    this.emit('change');
    const step = () => {
      if (!this.playing || this.disposed) return;
      const i = this.phaseIndexAt(this.t);
      const nextStart = i + 1 < ph.length ? this.phaseStart(i + 1) : Infinity;
      const target = Number.isFinite(nextStart) ? nextStart : this.situation.clock.end;
      if (this.t >= this.situation.clock.end - 0.01) return this.stop();
      const travel = Math.max(1800, Math.min(6500, (target - this.t) * 90));
      if (Number.isFinite(nextStart)) this.setPhase(i + 1, travel);
      else {
        this.fadeMs = 400;
        this.engine.setSceneTime(target, travel);
      }
      this.playTimer = window.setTimeout(step, travel + 2600);
    };
    step();
  }

  stop(): void {
    if (!this.playing && !this.playTimer) return;
    this.playing = false;
    clearTimeout(this.playTimer);
    this.playTimer = 0;
    this.emit('change');
  }

  isPlaying() {
    return this.playing;
  }

  /**
   * Make `routeId` the primary egress. Before the plan is committed this edits the proposal;
   * afterwards it stages a draft that needs approval. Returns which one happened.
   */
  setActiveRoute(routeId: string): 'primary' | 'draft' | 'unchanged' {
    const r = this.resolve(this.t);
    if (!this.situation.routes?.defs.some((d) => d.id === routeId)) throw new Error(`setActiveRoute: unknown route "${routeId}"`);
    if (r.primary === routeId && !r.draft) return 'unchanged';
    if (!this.committedAt(this.t)) {
      this.decide({ at: this.t, kind: 'primary', route: routeId, by: 'operator' });
      return 'primary';
    }
    if (r.primary === routeId) {
      this.decide({ at: this.t, kind: 'reject', by: 'operator' });
      return 'unchanged';
    }
    this.decide({ at: this.t, kind: 'draft', route: routeId, by: 'operator' });
    return 'draft';
  }

  approveDraft(): boolean {
    if (!this.resolve(this.t).draft) return false;
    this.decide({ at: this.t, kind: 'approve', by: 'operator' });
    return true;
  }

  rejectDraft(): boolean {
    if (!this.resolve(this.t).draft) return false;
    this.decide({ at: this.t, kind: 'reject', by: 'operator' });
    return true;
  }

  /**
   * Authorize the staged plan while its gate is open. The plan is committed from now; with
   * `advance` (or a duration, the older signature) the clock also moves to the first phase
   * the authorization unlocks.
   */
  authorize(opts: number | { advance?: boolean; durationMs?: number } = {}): boolean {
    const o = typeof opts === 'number' ? { advance: true, durationMs: opts } : opts;
    if (this.committedAt(this.t) || !this.getState().gate?.open) return false;
    this.decide({ at: this.t, kind: 'authorize', by: 'operator' });
    if (o.advance) {
      const ph = this.situation.phases;
      const i = ph.findIndex((_, k) => this.phaseStart(k) >= this.t && k > this.phaseIndexAt(this.t));
      if (i >= 0) this.setPhase(i, o.durationMs ?? 1400);
    }
    return true;
  }

  on(ev: PlayerEvent, fn: (s: PlayerState) => void): () => void {
    let set = this.listeners.get(ev);
    if (!set) this.listeners.set(ev, (set = new Set()));
    set.add(fn);
    return () => set!.delete(fn);
  }

  onTruncate(fn: (t: number) => void): () => void {
    this.truncateListeners.add(fn);
    return () => this.truncateListeners.delete(fn);
  }

  /** Removes everything this player put on the engine. */
  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.stop();
    for (const off of this.offs) off();
    for (const id of this.applied.keys()) this.engine.setOverlayLayer(id, null);
    this.applied.clear();
    this.engine.setUnits([]);
    if (this.feedByDirector) this.engine.closeDronePip();
    this.listeners.clear();
    this.truncateListeners.clear();
  }

  // ------------------------------------------------------------------ decisions and references

  /** Decisions in force at t: the exercise script (operator-role entries only under autopilot), then operator overrides. */
  private ctx(t: number): Ctx {
    if (this.ctxCache && this.ctxCache.t === t) return this.ctxCache;
    const script = this.situation.script ?? [];
    const evs = [
      ...script.filter((d) => d.atRef === undefined).map((d, o) => ({ d, o, source: 'script' as const })),
      ...this.overrides.map((d, i) => ({ d, o: 1e6 + i, source: 'operator' as const })),
    ]
      .filter((e) => e.d.at <= t + 1e-6)
      .sort((a, b) => {
        const dt = a.d.at - b.d.at;
        if (Math.abs(dt) >= 1e-6) return dt;
        return (a.d.kind === 'answer' ? 1 : 0) - (b.d.kind === 'answer' ? 1 : 0) || a.o - b.o;
      });
    const c: Ctx = { t, applied: [], cache: new Map() };
    for (const e of evs) {
      const d = e.d;
      const actor: Actor = d.by ?? (d.kind === 'draft' && e.source === 'script' ? 'talon' : 'operator');
      if (e.source === 'script' && actor === 'operator' && !this._autopilot) continue;
      if (d.when !== undefined) {
        c.cache.clear();
        if (this.refIn(d.when, c, Infinity) > d.at + 1e-6) continue;
      }
      if (d.kind === 'draft' && d.unlessPrimary && this.routeState(c).primary === d.unlessPrimary) continue;
      // A question is answered once and a plan authorized once: the earliest decision wins.
      if (d.kind === 'answer' && c.applied.some((a) => a.kind === 'answer' && a.item === d.item)) continue;
      if (d.kind === 'authorize' && c.applied.some((a) => a.kind === 'authorize')) continue;
      c.applied.push({ ...d, source: e.source, actor } as AppliedDecision);
    }
    // Relative script decisions (e.g. a second authority ruling minutes after a re-raise).
    for (const d of script) {
      if (d.atRef === undefined) continue;
      c.cache.clear();
      const at = this.refIn(d.atRef, c, Infinity);
      const actor: Actor = d.by ?? 'operator';
      if (!(at <= t + 1e-6) || (actor === 'operator' && !this._autopilot)) continue;
      if (d.kind === 'answer' && c.applied.some((a) => a.kind === 'answer' && a.item === d.item)) continue;
      c.applied.push({ ...d, at, source: 'script', actor } as AppliedDecision);
      c.applied.sort((a, b) => {
        const dt = a.at - b.at;
        if (Math.abs(dt) >= 1e-6) return dt;
        return (a.kind === 'answer' ? 1 : 0) - (b.kind === 'answer' ? 1 : 0);
      });
    }
    c.cache.clear();
    const acc = this.initRouteState();
    for (const d of c.applied) {
      d.snapshot = this.stepRouteState(acc, d, c);
    }
    c.cache.clear();
    this.ctxCache = c;
    return c;
  }

  private refIn(r: TimeRef | undefined, c: Ctx, fallback = -Infinity): number {
    if (r === undefined) return fallback;
    if (typeof r === 'number') return r;
    if (Array.isArray(r)) {
      let m = Infinity;
      for (const x of r) m = Math.min(m, this.refIn(x, c, Infinity));
      return m;
    }
    const hit = c.cache.get(r);
    if (hit !== undefined) return hit;
    const m = /^(.*?)([+-]\d+(?:\.\d+)?)?$/.exec(r)!;
    const base = m[1];
    let v: number;
    if (base.startsWith('@')) {
      const [kind, item, option] = base.slice(1).split(':');
      const d = c.applied.find((a) => a.kind === kind && (a.kind !== 'answer' || ((!item || a.item === item) && (!option || a.option === option))));
      v = d ? d.at : Infinity;
    } else {
      const i = this.situation.phases.findIndex((p) => p.id === base);
      if (i < 0) throw new Error(`scenarioPlayer: unknown phase "${base}"`);
      v = this.phaseStartIn(i, c);
    }
    if (m[2]) v += Number(m[2]);
    c.cache.set(r, v);
    return v;
  }

  private phaseStartIn(i: number, c: Ctx): number {
    const key = `#${i}`;
    const hit = c.cache.get(key);
    if (hit !== undefined) return hit;
    const p = this.situation.phases[i];
    let v = p.t;
    if (i > 0) v = Math.max(v, this.phaseStartIn(i - 1, c));
    if (p.after !== undefined) v = Math.max(v, this.refIn(p.after, c, -Infinity));
    c.cache.set(key, v);
    return v;
  }

  private withinIn(from: TimeRef | undefined, until: TimeRef | undefined, t: number, c: Ctx) {
    return t >= this.refIn(from, c) - 1e-6 && t < this.refIn(until, c, Infinity) - 1e-6;
  }

  private gated(p: { when?: TimeRef; unless?: TimeRef }, c: Ctx, t: number) {
    return (p.when === undefined || this.refIn(p.when, c, Infinity) <= t + 1e-6) && (p.unless === undefined || this.refIn(p.unless, c, Infinity) > t + 1e-6);
  }

  private committedTime(c: Ctx) {
    const r = this.situation.routes?.committedAt;
    return r === undefined ? Infinity : this.refIn(r, c, Infinity);
  }

  private committedAt(t: number) {
    return t >= this.committedTime(this.ctx(t)) - 1e-6;
  }

  private telemetryAt(t: number): Record<string, TelemetryValue> {
    const c = this.ctx(t);
    const out: Record<string, TelemetryValue> = {};
    (this.situation.telemetry ?? [])
      .map((k, i) => ({ k, i, at: this.refIn(k.at, c) }))
      .filter((x) => x.at <= t + 1e-6)
      .sort((a, b) => a.at - b.at || a.i - b.i)
      .forEach((x) => Object.assign(out, x.k.values));
    return out;
  }

  private initRouteState(): {
    primary: string | null;
    authorizedRoute: string | null;
    planVersion: number;
    draft: PlayerState['draft'];
    draftExpires: number;
    revisionOutcome: PlayerState['revisionOutcome'];
  } {
    return {
      primary: this.situation.routes?.primary ?? null,
      authorizedRoute: null,
      planVersion: 0,
      draft: null,
      draftExpires: Infinity,
      revisionOutcome: 'none',
    };
  }

  private stepRouteState(
    acc: ReturnType<ScenarioPlayer['initRouteState']>,
    d: AppliedDecision,
    c: Ctx,
  ): DecisionSnapshot {
    if (acc.draft && d.at >= acc.draftExpires - 1e-6) {
      acc.draft = null;
      acc.draftExpires = Infinity;
      acc.revisionOutcome = 'expired';
    }
    const prePrimary = acc.primary;
    const prePlanVersion = acc.planVersion;
    if (d.kind === 'primary') {
      acc.primary = d.route;
      acc.draft = null;
      acc.draftExpires = Infinity;
    } else if (d.kind === 'authorize') {
      if (acc.planVersion === 0) {
        acc.authorizedRoute = acc.primary;
        acc.planVersion = 1;
      }
    } else if (d.kind === 'draft') {
      const exp = d.expires !== undefined ? this.refIn(d.expires, c, Infinity) : Infinity;
      if (d.route !== acc.primary && (!d.unlessPrimary || acc.primary !== d.unlessPrimary)) {
        acc.draft = { route: d.route, by: d.actor, note: d.note, at: d.at, expiresAt: Number.isFinite(exp) ? exp : null };
        acc.draftExpires = exp;
        acc.revisionOutcome = 'pending';
      }
    } else if (d.kind === 'approve') {
      if (acc.draft) {
        acc.primary = acc.draft.route;
        acc.authorizedRoute = acc.primary;
        acc.planVersion = Math.max(2, acc.planVersion + 1);
        acc.revisionOutcome = 'approved';
      }
      acc.draft = null;
      acc.draftExpires = Infinity;
    } else if (d.kind === 'reject') {
      if (acc.draft) acc.revisionOutcome = 'rejected';
      acc.draft = null;
      acc.draftExpires = Infinity;
    }
    return {
      primary: acc.primary,
      authorizedRoute: acc.authorizedRoute,
      planVersion: acc.planVersion,
      draftRoute: acc.draft?.route ?? null,
      prePrimary,
      prePlanVersion,
    };
  }

  private routeState(c: Ctx) {
    const acc = this.initRouteState();
    for (const d of c.applied) {
      this.stepRouteState(acc, d, c);
    }
    if (acc.draft && c.t >= acc.draftExpires - 1e-6) {
      acc.draft = null;
      acc.revisionOutcome = 'expired';
    }
    return {
      primary: acc.primary,
      authorizedRoute: acc.authorizedRoute,
      planVersion: acc.planVersion,
      draft: acc.draft,
      revisionOutcome: acc.revisionOutcome,
    };
  }

  // ------------------------------------------------------------------ resolution

  private resolve(t: number): Resolved {
    if (this.resolved && this.resolved.t === t && this.resolved.ver === this.ver) return this.resolved.r;
    const c = this.ctx(t);
    const { primary, authorizedRoute, planVersion, draft, revisionOutcome } = this.routeState(c);
    const committed = this.committedAt(t);
    const start = this.situation.clock.start;
    const defs = new Map((this.situation.routes?.defs ?? []).map((d) => [d.id, d]));
    const layers: Resolved['layers'] = new Map();
    for (const L of this.situation.layers) {
      const win = this._hindsight && L.hindsight ? L.hindsight : L;
      if (!this.withinIn(win.from, win.until, t, c)) continue;
      const since = Math.max(start, this.refIn(win.from, c));
      let updated = since;
      let spec = L.spec;
      const sig: string[] = [];
      (L.patches ?? [])
        .map((p, k) => ({ p, k, at: this.refIn(p.at, c) }))
        .filter((x) => x.at <= t + 1e-6 && this.gated(x.p, c, t))
        .sort((a, b) => a.at - b.at || a.k - b.k)
        .forEach((x) => {
          spec = { ...spec, ...x.p.spec } as OverlaySpec;
          sig.push(String(x.k));
          updated = Math.max(updated, x.at);
        });
      let state: LayerState = spec.state ?? 'committed';
      let stAt = -Infinity;
      for (const k of L.states ?? []) {
        const at = this.refIn(k.at, c);
        if (at <= t + 1e-6 && at >= stAt) {
          state = k.state;
          stAt = at;
          updated = Math.max(updated, at);
        }
      }
      const pk = sig.join('+');
      let role = '';
      if (L.route && defs.has(L.route)) {
        role = L.route === primary ? 'primary' : 'alternate';
        spec = { ...spec, ...(defs.get(L.route)![role as 'primary' | 'alternate']) } as OverlaySpec;
        if (draft && draft.route === L.route && spec.type === 'line') {
          // The proposal renders beside the committed plan: same geometry, draft styling.
          const d = defs.get(L.route)!;
          layers.set(`${DRAFT_PREFIX}${L.id}`, {
            spec: { ...spec, ...d.primary, interactive: false, state: 'draft' } as OverlaySpec,
            sig: `d|${pk}`,
            state: 'draft',
            group: 'planDraft',
            name: `Draft: ${d.name} as primary`,
            provenance: { basis: 'authored', source: draft.by === 'operator' ? 'Operator request' : 'TALON proposal' },
            since,
            updated,
          });
          const anchor = d.anchor ?? (spec.points[Math.floor(spec.points.length / 2)] as Vec2);
          layers.set(`${DRAFT_PREFIX}marker`, {
            spec: { type: 'marker', position: anchor, icon: 'route', state: 'draft', title: `DRAFT · ${d.name.toUpperCase()} AS PRIMARY`, detail: draft.note ?? 'Awaiting operator approval' },
            sig: `dm|${draft.route}|${draft.note ?? ''}`,
            state: 'draft',
            group: 'planDraft',
            since,
            updated,
          });
        }
      }
      layers.set(L.id, { spec: { ...spec, state } as OverlaySpec, sig: `${pk}|${role}`, state, group: L.group, name: L.name, provenance: L.provenance, since, updated });
    }
    const routeLabels = layers.get('route-labels');
    if (routeLabels && routeLabels.spec.type === 'labels') {
      const cutSpec = layers.get('cut-marker')?.spec as { title?: string } | undefined;
      const cutProj = !!cutSpec;
      const cutElapsed = !!cutSpec && /ELAPSED|ROAD CUT/i.test(cutSpec.title ?? '');
      const relabeled = labelRoutes(routeLabels.spec.items, primary, draft, committed, planVersion, cutProj, cutElapsed);
      layers.set('route-labels', { ...routeLabels, spec: { ...routeLabels.spec, items: relabeled.items }, sig: `${routeLabels.sig}${relabeled.sig}` });
    }
    const list: UnitSpec[] = [];
    const sigs: string[] = [];
    const meta: UnitState[] = [];
    for (const U of this.situation.units) {
      if (!this.withinIn(U.from, U.until, t, c)) continue;
      let spec = U.spec;
      const sig: string[] = [];
      (U.patches ?? [])
        .map((p, k) => ({ p, k, at: this.refIn(p.at, c) }))
        .filter((x) => x.at <= t + 1e-6 && this.gated(x.p, c, t))
        .sort((a, b) => a.at - b.at || a.k - b.k)
        .forEach(({ p, k, at }) => {
          let ps = p.spec;
          if (p.rel && ps.track) ps = { ...ps, track: ps.track.map((q) => ({ t: Math.round((q.t + at) * 1000) / 1000, p: q.p })) };
          spec = { ...spec, ...ps };
          sig.push(`${k}@${at.toFixed(3)}`);
        });
      list.push(spec);
      sigs.push(`${spec.id}:${sig.join('+')}`);
      const info: Record<string, string | number> = {};
      (U.info ?? [])
        .map((x, i) => ({ x, i, at: this.refIn(x.at, c) }))
        .filter((y) => y.at <= t + 1e-6)
        .sort((a, b) => a.at - b.at || a.i - b.i)
        .forEach((y) => Object.assign(info, y.x.data));
      const end = spec.track?.length ? spec.track[spec.track.length - 1].t : undefined;
      meta.push({ id: spec.id, kind: spec.kind, name: spec.name, type: spec.type, status: spec.status, detail: spec.detail, altitudeFt: spec.altitudeFt, arrives: end !== undefined && end > t ? end : undefined, provenance: U.provenance, info });
    }
    const r: Resolved = { layers, units: { list, sig: sigs.join(','), meta }, primary: this.situation.routes ? primary : null, authorizedRoute: this.situation.routes ? authorizedRoute : null, planVersion, draft, revisionOutcome };
    this.resolved = { t, ver: this.ver, r };
    return r;
  }

  // ------------------------------------------------------------------ application

  private onTime(t: number) {
    if (this.disposed) return;
    this.t = t;
    this.apply(this.fadeMs);
    const i = this.phaseIndexAt(t);
    if (i !== this.lastPhase) {
      this.lastPhase = i;
      this.emit('phase');
    }
    this.emit('change');
  }

  /** Diffs the resolved state against what is on the engine. */
  private apply(fadeMs: number) {
    const r = this.resolve(this.t);
    const E = this.engine;
    for (const id of this.applied.keys()) {
      if (!r.layers.has(id)) {
        E.setOverlayLayer(id, null, { fadeMs });
        this.applied.delete(id);
      }
    }
    for (const [id, l] of r.layers) {
      const cur = this.applied.get(id);
      if (!cur || cur.sig !== l.sig) {
        E.setOverlayLayer(id, l.spec, { fadeMs: cur ? Math.min(fadeMs, 300) : fadeMs });
        this.applied.set(id, { sig: l.sig, state: l.state });
      } else if (cur.state !== l.state) {
        E.setLayerState(id, l.state);
        cur.state = l.state;
      }
    }
    if (r.units.sig !== this.unitSig) {
      this.unitSig = r.units.sig;
      E.setUnits(r.units.list);
    }
    this.updateTimeLabel();
  }

  private changed(fadeMs: number) {
    this.ctxCache = null;
    this.ver++;
    this.fadeMs = fadeMs;
    this.apply(fadeMs);
    const i = this.phaseIndexAt(this.t);
    if (i !== this.lastPhase) {
      this.lastPhase = i;
      this.emit('phase');
    }
    this.emit('change');
  }

  private decide(d: Decision) {
    // A new decision branches the timeline: later operator decisions and conflicting same-time overrides no longer apply.
    const conflictsAtSameTime = (o: Decision) => {
      if (Math.abs(o.at - d.at) > 1e-6) return false;
      if (d.kind === 'answer') return o.kind === 'answer' && o.item === d.item;
      if (d.kind === 'primary') return o.kind === 'primary';
      if (d.kind === 'authorize') return o.kind === 'authorize';
      if (d.kind === 'draft') return o.kind === 'draft' || o.kind === 'approve' || o.kind === 'reject';
      if (d.kind === 'approve' || d.kind === 'reject') return o.kind === 'approve' || o.kind === 'reject';
      return false;
    };
    this.overrides = this.overrides.filter((o) => o.at <= d.at + 1e-6 && !conflictsAtSameTime(o));
    this.overrides.push(d);
    this.truncateListeners.forEach((fn) => fn(d.at));
    this.changed(450);
  }

  private direct(i: number, durationMs: number) {
    const p = this.situation.phases[i];
    if (p.camera) this.engine.flyTo({ ...p.camera, durationMs: Math.max(0, durationMs) });
    if (p.feed) {
      try {
        this.engine.openDronePip(p.feed.drone);
        this.engine.setPipSensor(p.feed.sensor ?? 'eo');
        this.feedByDirector = true;
      } catch {
        /* drone not present at this time */
      }
    } else if (this.feedByDirector) {
      this.engine.closeDronePip();
      this.feedByDirector = false;
    }
  }

  private updateTimeLabel() {
    this.engine.setTimeLabel(this.wallClock(this.t, true));
  }

  /** Fixed incident wall clock ("Jan 14 · 03:47 PST"): decoupled from UI theme or visual lighting. */
  wallClock(t: number, upper = false): string {
    const e = this.situation.meta.epoch;
    if (!e) return formatT(t);
    const iso = typeof e === 'string' ? e : (e.night ?? e.day);
    const off = /([+-])(\d\d):?(\d\d)$/.exec(iso);
    const offMin = off ? (off[1] === '-' ? -1 : 1) * (Number(off[2]) * 60 + Number(off[3])) : 0;
    const d = new Date(Date.parse(iso) + (t + offMin) * 60000);
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()];
    const s = `${mon} ${d.getUTCDate()} · ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} ${this.situation.meta.tz ?? ''}`.trim();
    return upper ? s.toUpperCase() : s;
  }

  private emit(ev: PlayerEvent) {
    const set = this.listeners.get(ev);
    if (!set?.size) return;
    const s = this.getState();
    set.forEach((fn) => fn(s));
  }
}

function labelRoutes(
  items: LabelsOverlaySpec['items'],
  primary: string | null,
  draft: PlayerState['draft'],
  committed: boolean,
  planVersion: number,
  cutProj: boolean,
  cutElapsed: boolean,
) {
  const verTag = committed ? ` (v${Math.max(1, planVersion)})` : '';
  const tag = (routeId: 'route-a' | 'route-b') => {
    const isPrim = primary === routeId;
    if (draft?.route === routeId) return `STAGED DRAFT · ${routeId === 'route-b' ? 'NORTH REROUTE' : 'SOUTH ROUTE'}`;
    if (!committed) return isPrim ? 'PROPOSED PRIMARY · OPEN' : 'PROPOSED ALTERNATE · OPEN';
    if (routeId === 'route-a' && cutElapsed) {
      return isPrim ? `PRIMARY${verTag} · CUT ELAPSED (UNCONFIRMED)` : planVersion >= 2 && primary === 'route-b' ? `LOWER${verTag} · UPPER CUT ELAPSED` : 'ALTERNATE · UPPER CUT ELAPSED';
    }
    if (routeId === 'route-a' && cutProj) {
      return isPrim ? `AUTHORIZED PRIMARY${verTag} · CUT PROJECTED` : planVersion >= 2 && primary === 'route-b' ? `LOWER${verTag} · UPPER CUT PROJECTED` : 'ALTERNATE · CUT PROJECTED';
    }
    if (planVersion >= 2 && primary === 'route-b') {
      return routeId === 'route-b' ? `AUTHORIZED NORTH${verTag} · OPEN` : `LOWER CANYON${verTag} · OPEN`;
    }
    return isPrim ? `AUTHORIZED PRIMARY${verTag}` : 'AVAILABLE ALTERNATE · OPEN';
  };
  const next = items.map((it) => {
    if (/ROUTE A/i.test(it.text)) return { ...it, text: `ROUTE A → PCH WEST · ${tag('route-a')}` };
    if (/ROUTE B/i.test(it.text)) return { ...it, text: `ROUTE B → MULHOLLAND · ${tag('route-b')}` };
    return it;
  });
  return { items: next, sig: `|rl:${primary ?? ''}:${draft?.route ?? ''}:${committed ? 1 : 0}:${planVersion}:${cutProj ? 1 : 0}:${cutElapsed ? 1 : 0}` };
}

function syncEvacBoard(
  board: Record<string, unknown>,
  r: Resolved,
  _c: Ctx,
  t: number,
  refIn: (ref: TimeRef) => number,
  committed: boolean,
): Record<string, unknown> {
  const routes = Array.isArray(board.routes) ? (board.routes as Array<Record<string, unknown>>).map((row) => ({ ...row })) : [];
  const prim = r.primary ?? 'route-a';
  const ver = committed ? `v${Math.max(1, r.planVersion)}` : null;
  const cutSpec = r.layers.get('cut-marker')?.spec as { title?: string } | undefined;
  const hasCutProj = !!cutSpec || r.layers.has('route-a-cut');
  const cutTimeElapsed = !!cutSpec && /ELAPSED|ROAD CUT/i.test(cutSpec.title ?? '');
  const projMatch = /T\+\d+:\d+/.exec(cutSpec?.title ?? '');
  const projTime = projMatch?.[0] ?? 'T+1:55';
  for (const row of routes) {
    const id = String(row.id ?? '');
    if (id !== 'route-a' && id !== 'route-b') continue;
    const isPrim = prim === id;
    const isDraft = r.draft?.route === id;
    if (!committed) {
      row.status = isPrim ? 'Proposed primary · road open' : 'Proposed alternate · road open';
      row.level = isPrim ? 'info' : 'muted';
    } else if (id === 'route-a') {
      if (isDraft) {
        row.status = 'Staged draft · south route';
        row.level = 'warn';
      } else if (cutTimeElapsed) {
        row.status = isPrim
          ? `Authorized (${ver}) · cut forecast elapsed (unconfirmed)`
          : r.planVersion >= 2 && prim === 'route-b'
            ? `Lower canyon (${ver}) · upper cut elapsed (unconfirmed)`
            : `Alternate · upper cut elapsed (unconfirmed)`;
        row.level = 'bad';
      } else if (hasCutProj) {
        row.status = isPrim
          ? `Authorized primary (${ver}) · cut projected ${projTime} (model)`
          : r.planVersion >= 2 && prim === 'route-b'
            ? `Lower canyon (${ver}) · upper cut projected ${projTime} (model)`
            : `Available alternate · upper cut projected ${projTime} (model)`;
        row.level = 'warn';
      } else if (r.planVersion >= 2 && prim === 'route-b') {
        row.status = `Lower canyon (${ver}) · open below hairpin`;
        row.level = 'ok';
      } else {
        row.status = isPrim ? `Authorized primary (${ver}) · road open` : 'Available alternate · road open';
        row.level = isPrim ? 'ok' : 'muted';
      }
    } else if (id === 'route-b') {
      if (isDraft) {
        row.status = 'Staged draft · upper canyon north · open';
        row.level = 'warn';
      } else if (r.planVersion >= 2 && prim === 'route-b') {
        row.status = `Authorized primary · upper canyon (${ver}) · road open`;
        row.level = 'ok';
      } else {
        row.status = isPrim ? `Authorized primary (${ver}) · road open` : 'Available alternate · road open';
        row.level = isPrim ? 'ok' : 'muted';
      }
    }
  }
  const routeLabel = prim === 'route-b' ? 'Route B (north split)' : 'Route A (south to PCH)';
  const authAt = refIn('@authorize');
  const orderAt = refIn('@authorize+0.25');
  const approveAt = refIn('@approve');
  const approveOrderAt = refIn('@approve+0.3');
  let status = String(board.status ?? 'proposed');
  let alerts = board.alerts && typeof board.alerts === 'object' ? { ...(board.alerts as Record<string, unknown>) } : undefined;
  if (!committed) {
    status = 'proposed';
    if (alerts) alerts.text = `Drafted · ${routeLabel} · not sent`;
  } else if (t >= authAt - 1e-6 && t < orderAt - 1e-6) {
    status = 'authorized-pending';
    alerts = { text: `P-1 ${ver} (${routeLabel}) authorized · awaiting County OES receipt`, level: 'warn' };
  } else if (Number.isFinite(approveAt) && t >= approveAt - 1e-6 && t < approveOrderAt - 1e-6) {
    status = 'revision-pending';
    alerts = { text: `Revision ${ver} (${routeLabel}) approved · awaiting County OES receipt`, level: 'warn' };
  } else if (alerts && t >= orderAt - 1e-6) {
    const baseTxt = String(alerts.text ?? '');
    if (!Number.isFinite(approveAt) || t < approveAt - 1e-6) {
      alerts.text = `Issued · P-1 ${ver} (${routeLabel}) · ${baseTxt.replace(/^Issued · P-1[^·]*·\s*/i, '')}`;
    } else if (t >= approveOrderAt - 1e-6) {
      alerts.text = `Update issued · P-1 ${ver} (${routeLabel}) · ${baseTxt.replace(/^Update (sent|issued)[^·]*·\s*/i, '')}`;
    }
  }
  return { ...board, status, version: ver, primary: prim, routes, ...(alerts ? { alerts } : {}) };
}

function mergeBoard(a: unknown, b: unknown): unknown {
  if (Array.isArray(b)) {
    if (!Array.isArray(a) || !b.every((x) => x && typeof x === 'object' && 'id' in x)) return b;
    const out = a.map((x) => ({ ...x }));
    for (const y of b as { id: unknown }[]) {
      const i = out.findIndex((x) => x && x.id === y.id);
      if (i >= 0) out[i] = mergeBoard(out[i], y);
      else out.push(y);
    }
    return out;
  }
  if (b && typeof b === 'object') {
    const out: Record<string, unknown> = a && typeof a === 'object' && !Array.isArray(a) ? { ...(a as Record<string, unknown>) } : {};
    for (const [k, v] of Object.entries(b)) out[k] = mergeBoard(out[k], v);
    return out;
  }
  return b;
}

/** "T−0:30", "T+1:38" */
export function formatT(t: number): string {
  const m = Math.round(Math.abs(t));
  return `T${t < -0.5 ? '−' : '+'}${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}

/** Wraps a single-state scenario ({ layers: [id, spec][], units }) as a one-phase situation. */
export function snapshotSituation(sc: { meta?: Record<string, unknown>; layers: [string, OverlaySpec][]; units: UnitSpec[]; presets?: Situation['presets'] }, groups: Record<string, string> = {}): Situation {
  const meta = (sc.meta ?? {}) as Situation['meta'];
  return {
    schema: 'tte.situation/1',
    id: 'snapshot',
    meta: { ...meta, title: meta.title ?? 'Snapshot' },
    clock: { start: 0, end: 0 },
    phases: [{ id: 'S', name: 'Snapshot', t: 0, job: 'Single state: no timeline in this data.' }],
    layers: sc.layers.map(([id, spec]) => ({ id, group: groups[id] ?? id, spec })),
    units: sc.units.map((spec) => ({ spec })),
    presets: sc.presets,
  };
}

export function createScenarioPlayer(engine: Engine, situation: Situation, opts?: { phase?: number; director?: boolean; autopilot?: boolean }) {
  return new ScenarioPlayer(engine, situation, opts);
}
