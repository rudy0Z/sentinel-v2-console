/**
 * talon.ts: TALON copilot runtime (between the situation player and the shell)
 * ----------------------------------------------------------------------------
 * TALON is the operator's copilot. In this prototype its content is authored in the
 * situation file (`situation.talon`): what it notices, does, asks and proposes, with times
 * that can hang off the operator's decisions ("@answer:escalate:hold+10"). Like the map,
 * the copilot is a function of (situation, scene time, decisions): scrubbing back shows
 * exactly what TALON had said and asked at that moment, which is what keeps the
 * after-action review honest.
 *
 * TALON never executes on its own initiative. Authority has two tiers only:
 *   standing   Done inside a pre-authorized standing order or run card, which the item
 *              must cite (`standing`). Items that claim it without a citation are dropped.
 *   operator   Waits for the operator. Nothing happens until they decide.
 *
 * A refusal is preserved. When the operator declines TALON's recommendation, the dissent
 * record keeps both positions verbatim (TALON's reasons, the operator's option and words).
 * A later re-raise cites only evidence that is new since the refusal, and it is routed to
 * a second authority (`reraise.to`), never back to the operator who declined.
 *
 * Attention is a ladder, so TALON can stay quiet: `log` is recorded only, `feed` shows in
 * the thread, `ask` waits in the inbox, `interrupt` is for changes to life safety and is
 * rate-limited (INTERRUPT_BUDGET, ISA-18.2 style): over budget, it is demoted to an ask or
 * a feed entry and the demotion is logged. The runtime has no DOM; `command()` is a small
 * scripted intent matcher, not a language model.
 *
 * `hold` and the player's autopilot are exercise (harness) mechanics, not product surfaces.
 */
import type { AppliedDecision, DecisionSnapshot, ScenarioPlayer, Situation, TimeRef, UnitState } from './scenarioPlayer.js';
import type { Vec2 } from './terrainEngine.js';

export type TalonLevel = 'log' | 'feed' | 'ask' | 'interrupt';
export type Authority = 'standing' | 'operator';

/** At most `max` interrupts in any `windowMin` scene minutes. */
export const INTERRUPT_BUDGET = { max: 2, windowMin: 10 } as const;
export type Mood = 'calm' | 'focused' | 'alert' | 'sheepish';

export interface TalonEvidence {
  label: string;
  /** Overlay layers to emphasise while this evidence is shown. */
  layers?: string[];
  point?: Vec2;
  unit?: string;
}

/** Effects run only when the operator picks the option. `route` edits the unauthorized proposal. */
export type TalonEffect = { kind: 'authorize' } | { kind: 'route'; route: string } | { kind: 'approve' } | { kind: 'reject' };

export interface TalonOption {
  id: string;
  label: string;
  recommended?: boolean;
  effect?: TalonEffect;
  /** Shell hint: this option switches between two plan variants instead of closing the item. */
  toggle?: boolean;
  detail?: string;
}

export interface TalonCompare {
  cols: { id: string; label: string; sub?: string; route?: string; recommended?: boolean }[];
  rows: { label: string; values: string[]; best?: number }[];
}

export interface TalonGate {
  label: string;
  needs: string;
  expires: TimeRef;
  kind?: string;
  target?: string;
  reach?: string;
  check?: string;
  /** What could invalidate this plan — the operator deserves the plan's own blind spots. */
  fragility?: string;
  onExpire?: string;
  /** Parts executed directly under the fire side's own authority (badge on the gate). */
  owns?: string;
  /** Parts that are requisitions: an external authority (Sheriff / OES) executes them. */
  reqs?: string;
}

export interface TalonItem {
  id: string;
  agent: string;
  at: TimeRef;
  /** Asks: when the question stops being open (answered elsewhere, superseded, lapsed). */
  until?: TimeRef;
  level: TalonLevel;
  /** F4 (2026-11-05): an authored override whose decline is a NAMED disagreement with TALON's position - the verbatim dissent ritual applies. */
  dissent?: boolean;
  kind: 'note' | 'action' | 'ask' | 'proposal' | 'correction' | 'status' | 'ack';
  title: string;
  body?: string;
  authority?: Authority;
  /** Required with authority 'standing': the standing order or run card this acts under. */
  standing?: string;
  /** A re-raise of a declined item: only new evidence, routed to a second authority. */
  reraise?: { of: string; to: string; newEvidence: string[] };
  confidence?: 'high' | 'moderate' | 'low';
  basis?: string;
  evidence?: TalonEvidence[];
  why?: string[];
  options?: TalonOption[];
  compare?: TalonCompare;
  gate?: TalonGate;
  /** Live playback pauses here while the item is unanswered (and autopilot is off). */
  hold?: TimeRef;
  /** Interrupt tier. 'life-safety' interrupts bypass the budget cap and are never demoted (ISA-18.2 P0). */
  priority?: 'life-safety' | 'command';
  /** A receiving authority acknowledges this action or escalation `after` scene-minutes later (default 0.3 ≈ 18 s). */
  ack?: { by: string; after?: number };
  /** The item exists only if this happened by its time. */
  when?: TimeRef;
  /** The item is suppressed if this happened by its time. */
  unless?: TimeRef;
  /** Optional primary-route guards for revision proposals. */
  whenPrimary?: string;
  unlessPrimary?: string;
  /** Minutes the agent shows as working after the item. */
  busy?: number;
  issuance?: 'local' | 'ack' | 'public';
  milestone?: string;
  mood?: Mood;
  dock?: string[];
  feed?: { drone: string; sensor?: 'eo' | 'ir' };
  focus?: { target: Vec2; range?: number; pitch?: number; bearing?: number };
  metric?: Record<string, number>;
}

export interface TalonScript {
  agents: { id: string; name: string; role: string }[];
  items: TalonItem[];
  review?: { detect?: string; confirm?: string; plan?: string; order?: string; correction?: string; baseline?: { minutes: number; label: string; source: string } };
}

export interface TalonEntry {
  id: string;
  t: number;
  /** Real-time order for entries at the same scene time. */
  seq: number;
  agent: string | null;
  who: 'talon' | 'operator' | 'autopilot' | 'crew' | 'system';
  level: TalonLevel;
  kind: TalonItem['kind'] | 'answer' | 'expired' | 'message' | 'reply' | 'demoted' | 'ack';
  title: string;
  body?: string;
  bullets?: string[];
  authority?: Authority;
  standing?: string;
  itemId?: string;
  evidence?: TalonEvidence[];
  to?: string;
  /** Who took a decision: the operator, an exercise autopilot, or a second authority. */
  decider?: string;
}

export interface DissentRecord {
  itemId: string;
  t: number;
  question: string;
  talon: { position: string; reasons: string[] };
  operator: { position: string; words: string | null };
  /** A re-raise that followed, if any, and who it went to. */
  reraised: { itemId: string; t: number; to: string; ruling: string | null } | null;
}

export interface OpenItem {
  item: TalonItem;
  raisedAt: number;
  closesAt: number;
  expiresAt: number | null;
}

/**
 * Post-decision issued state (F1): a statutory answer does not vanish from the board —
 * it re-renders as a compact `ORDER ISSUED · REQ → <by>` banner until the receiving
 * authority acknowledges (ADR-3, closed loop). Derived, never stored: scrubbing back
 * past the answer un-issues it exactly, so rendering stays a pure function of (state, t).
 */
export interface IssuedState {
  itemId: string;
  /** The requisition's receiving authority, e.g. "LASD · Sheriff / County OES". */
  by: string;
  /** Scene minute the order was issued (the operator's answer). */
  at: number;
  /** Scene minute the acknowledgement resolves, or null when the script carries none. */
  ackAt: number | null;
  /** Whether the scheduled acknowledgement has occurred by the queried scene time. */
  ackOccurred: boolean;
  /** Scene minute public alert issuance fires (separate from local auth and receipt), if scripted. */
  issuedAt: number | null;
  /** Whether the scheduled public issuance has occurred by the queried scene time. */
  issuedOccurred: boolean;
  /** Active route and plan version carried by this authorization/revision. */
  route: string | null;
  version: number;
  /** True when the situation defines evacuation routes (e.g. Route A / Route B). */
  hasRoutes: boolean;
  /** One-line banner label (the executing item's title when the script has one). */
  label: string;
}

export interface AgentState {
  id: string;
  name: string;
  role: string;
  status: 'idle' | 'working' | 'needs' | 'done';
  line: string;
  since: number;
}

export interface TalonState {
  t: number;
  agents: AgentState[];
  open: OpenItem[];
  feed: TalonEntry[];
  log: TalonEntry[];
  mood: Mood;
  /** Evidence TALON is pointing at on the map right now. */
  attention: { item: TalonItem; evidence: TalonEvidence } | null;
  dock: { widget: string; reason: string }[];
  feedSuggestion: { drone: string; sensor: 'eo' | 'ir'; reason: string } | null;
  /** Things TALON handled under standing orders since something last needed the operator. */
  handled: number;
  dissents: DissentRecord[];
  /** Interrupts granted in the current budget window, and the window's limit. */
  budget: { used: number; max: number; windowMin: number };
}

export interface ReviewRow {
  item: TalonItem;
  titleAtRaised: string;
  raisedAt: number;
  closedAt: number | null;
  choice: string | null;
  recommended: string | null;
  routeAtDecision: string | null;
  versionAtDecision: number;
  authority: Authority;
  note: string | null;
  by: 'operator' | 'autopilot' | 'authority' | 'expired' | 'open';
  latency: number | null;
}

export interface Review {
  milestones: { t: number; label: string; itemId: string }[];
  decisions: ReviewRow[];
  measures: { label: string; value: string; note?: string }[];
  standing: number;
  dissents: DissentRecord[];
  demoted: number;
}

export interface CommandFacts {
  acres?: number;
  threatened?: number;
  destroyed?: number;
  phase: string;
  wall: string;
  units: UnitState[];
  boards: Record<string, unknown>;
  lastSeen: number;
}

export interface CommandResult {
  reply: string;
  bullets?: string[];
  evidence?: TalonEvidence[];
  focus?: { target: Vec2; range?: number };
  open?: 'review' | 'help';
  itemId?: string;
  /** Target item title bound to an explanation turn. */
  targetLabel?: string;
  /** A field unit acknowledges (the shell simulates radio-to-text). */
  to?: string;
  agent?: string;
}

const LEVEL_RANK: Record<TalonLevel, number> = { log: 0, feed: 1, ask: 2, interrupt: 3 };

/** "T−0:30", "T+1:38" */
export function fmtT(t: number): string {
  const m = Math.round(Math.abs(t));
  return `T${t < -0.5 ? '−' : '+'}${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}

/** Minutes as "9:41" (countdowns, latencies). */
export function fmtDur(min: number): string {
  const s = Math.max(0, Math.round(min * 60));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export class Talon {
  readonly script: TalonScript;
  private player: ScenarioPlayer;
  private thread: TalonEntry[] = [];
  private seq = 0;

  constructor(player: ScenarioPlayer) {
    this.player = player;
    const raw = (player.situation as Situation & { talon?: TalonScript }).talon;
    this.script = raw && Array.isArray(raw.items) ? raw : { agents: [], items: [] };
    player.onTruncate((t) => this.truncateThread(t));
  }

  get situation() {
    return this.player.situation;
  }

  recommendedRoute(it: TalonItem): string | null {
    return it.compare?.cols.find((c) => c.recommended && c.route)?.route ?? null;
  }

  item(id: string) {
    const found = this.script.items.find((i) => i.id === id);
    if (found) return found;
    if (id.startsWith('op_draft_')) return this.dynamicDraftItem(id);
    return null;
  }

  private dynamicDraftItem(id: string): TalonItem | null {
    const defs = this.player.situation.routes?.defs ?? [];
    if (!defs.length) return null;
    const m = /^op_draft_(-?\d+)_(.+)$/.exec(id);
    const rsNow = this.player.routeSummary(this.player.getTime());
    const atMin = m ? Number(m[1]) / 100 : (rsNow.draft?.at ?? this.player.getTime());
    const route = m ? m[2] : rsNow.draft?.route;
    if (!route || !defs.some((d) => d.id === route)) return null;
    const rsAt = this.player.routeSummary(atMin);
    const decs = this.player.getDecisions(atMin + 0.01);
    const draftDec = [...decs].reverse().find((d) => d.kind === 'draft' && d.route === route && (!m || Math.abs(d.at - atMin) <= 0.02))
      ?? [...decs].reverse().find((d) => d.kind === 'draft' && d.route === route);
    const prePrimary = draftDec?.snapshot?.prePrimary ?? rsAt.primary;
    const prePlanVersion = draftDec?.snapshot?.prePlanVersion ?? rsAt.planVersion;
    const other = (prePrimary && prePrimary !== route) ? prePrimary : (defs.find((d) => d.id !== route)?.id ?? route);
    const shortOf = (r: string) => defs.find((d) => d.id === r)?.name ?? r;
    const descOf = (r: string) => (r === 'route-b' ? 'Route B (north split)' : r === 'route-a' ? 'Route A (south via PCH)' : shortOf(r));
    const nextVer = Math.max(2, prePlanVersion + 1);
    const keepVer = Math.max(1, prePlanVersion);
    const expiresVal = draftDec?.expires ?? rsAt.draft?.expiresAt ?? Infinity;
    return {
      id,
      agent: 'egress',
      at: atMin,
      level: 'ask',
      kind: 'proposal',
      authority: 'operator',
      milestone: `Draft: ${descOf(route)}`,
      title: `Approve revision v${nextVer}: switch primary to ${descOf(route)}?`,
      body: `Staged draft changes committed primary egress from ${descOf(other)} to ${descOf(route)}. Approving updates active route guidance and sends a revised request.`,
      gate: {
        kind: 'revision',
        target: 'Draft',
        label: `UPDATE ORDER · ${shortOf(route).toUpperCase()} (V${nextVer})`,
        needs: 'Your approval',
        expires: expiresVal,
        onExpire: `The committed ${shortOf(other)} plan remains active.`,
        reqs: 'WEA update → Sheriff / County OES',
      },
      options: [
        { id: 'approve', label: `Approve revision · ${shortOf(route)} (v${nextVer})`, recommended: true, effect: { kind: 'approve' } },
        { id: 'reject', label: `Reject · keep ${shortOf(other)} (v${keepVer})`, effect: { kind: 'reject' } },
      ],
      why: [`Staged draft switches primary egress from ${descOf(other)} to ${descOf(route)}`, `Approving bumps active plan to v${nextVer} and issues a revised Sheriff / County OES request`],
      evidence: [{ label: `${shortOf(route)} draft`, layers: [`draft:${route}`, 'draft:marker', 'route-labels'] }],
      dock: ['evac'],
    };
  }

  agentName(id: string | null) {
    return (id && this.script.agents.find((a) => a.id === id)?.name) || 'TALON';
  }

  /** When an item happens at time t (null if it does not exist at t). */
  private live(it: TalonItem, t: number): { at: number; until: number; expires: number | null } | null {
    const P = this.player;
    if (it.authority === 'standing' && !it.standing) return null; // never act without a citation
    const at = P.resolveRef(it.at, t);
    if (!(at <= t + 1e-6)) return null;
    if (it.when !== undefined && !(P.resolveRef(it.when, t) <= at + 1e-6)) return null;
    if (it.unless !== undefined && P.resolveRef(it.unless, t) <= at + 1e-6) return null;
    const rsAt = P.routeSummary(at);
    if (it.whenPrimary && rsAt.primary !== it.whenPrimary) return null;
    if (it.unlessPrimary && rsAt.primary === it.unlessPrimary) return null;
    const expires = it.gate ? P.resolveRef(it.gate.expires, t) : null;
    let until = it.until !== undefined ? P.resolveRef(it.until, t) : Infinity;
    if (expires !== null) until = Math.min(until, expires);
    return { at, until, expires };
  }

  private choiceLabel(it: TalonItem, opt: TalonOption | undefined, at: number, snap?: DecisionSnapshot | null): string {
    const raw = opt?.label ?? '';
    const s = snap ?? this.player.routeSummary(at);
    const route = s.authorizedRoute ?? s.primary;
    const version = s.planVersion;
    const effect = opt?.effect?.kind;
    const defs = this.player.situation.routes?.defs ?? [];
    const routeName = (r: string | null) => defs.find((d) => d.id === r)?.name ?? (r === 'route-b' ? 'Route B' : r === 'route-a' ? 'Route A' : r ?? '');
    if (effect === 'authorize') {
      const v = Math.max(1, version);
      const text = raw ? this.text(raw, at, { route, version: v }) : '';
      const rName = routeName(route);
      return !rName || text.includes(rName) ? text : `${text} · ${rName} (v${v})`;
    }
    if (effect === 'approve') {
      const v = Math.max(2, version);
      const text = raw ? this.text(raw, at, { route, version: v }) : '';
      const rName = routeName(route);
      const ver = `v${v}`;
      return (!rName || text.includes(rName)) && text.includes(ver) ? text : `${text} · ${rName} (${ver})`;
    }
    return raw ? this.text(raw, at, { route: s.primary, version }) : '';
  }

  /** Fill `{@ref}` scene times and live `{primary}`, `{primary_desc}`, `{plan_ver}`, `{p2_status}` tokens. */
  text(s: string | undefined, t = this.player.getTime(), routeOverride?: { route?: string | null; version?: number }): string {
    if (!s) return '';
    const rs = this.player.routeSummary(t);
    const activeRoute = routeOverride && routeOverride.route !== undefined ? routeOverride.route : rs.primary;
    const activeVersion = routeOverride && routeOverride.version !== undefined ? routeOverride.version : rs.planVersion;
    const defs = this.player.situation.routes?.defs ?? [];
    const routeShort = (id: string | null) => defs.find((d) => d.id === id)?.name ?? (id === 'route-b' ? 'Route B' : 'Route A');
    const routeDesc = (id: string | null) => (id === 'route-b' ? 'Route B (split · upper canyon north via Mulholland / lower south via PCH)' : id === 'route-a' ? 'Route A (south via Encinal Cyn Rd to PCH)' : routeShort(id));
    const ver = `v${Math.max(1, activeVersion)}`;
    const p2Committed = this.player.answerOf('attack', t)?.option === 'commit';
    return s
      .replace(/\{primary\}/g, routeShort(activeRoute))
      .replace(/\{primary_desc\}/g, routeDesc(activeRoute))
      .replace(/\{primary_short_instr\}/g, activeRoute === 'route-b' ? 'Upper canyon go NORTH to Mulholland Hwy (Route B); lower canyon take Encinal south to PCH (Route A).' : 'Take Encinal Cyn Rd south to PCH, then west (Route A).')
      .replace(/\{primary_control\}/g, activeRoute === 'route-b' ? 'Route B split egress, north guide + hairpin control' : 'egress Route A, traffic control at the hairpin')
      .replace(/\{plan_ver\}/g, ver)
      .replace(/\{p2_status\}/g, p2Committed ? 'and the line is holding' : 'while suppression attack remains uncommitted')
      .replace(/\{(@[^}]+)\}/g, (_, ref) => {
        const v = this.player.resolveRef(ref, t);
        return Number.isFinite(v) ? fmtT(v) : '–';
      });
  }

  /** Who decides an item: the operator, or the second authority a re-raise is routed to. */
  decider(it: TalonItem) {
    return it.reraise?.to ?? 'operator';
  }

  private deciderOf(d: AppliedDecision, it: TalonItem): TalonEntry['who'] {
    if (d.actor === 'supervisor') return 'system';
    return d.source === 'script' ? 'autopilot' : 'operator';
  }

  /** Items live at t with the interrupt budget applied (excess interrupts demoted, in time order). */
  private arbitrate(t: number) {
    const out: { it: TalonItem; L: NonNullable<ReturnType<Talon['live']>>; level: TalonLevel; demoted: boolean }[] = [];
    for (const it of this.script.items) {
      const L = this.live(it, t);
      if (L) out.push({ it, L, level: it.level, demoted: false });
    }
    out.sort((a, b) => a.L.at - b.L.at);
    const granted: number[] = [];
    for (const x of out) {
      if (x.level !== 'interrupt') continue;
      // Life-safety interrupts are a separate tier: never demoted, never capped (ADR-1).
      if (x.it.priority === 'life-safety') { granted.push(x.L.at); continue; }
      const inWin = granted.filter((g) => g > x.L.at - INTERRUPT_BUDGET.windowMin + 1e-6).length;
      if (inWin >= INTERRUPT_BUDGET.max) {
        x.level = x.it.options?.length ? 'ask' : 'feed';
        x.demoted = true;
      } else granted.push(x.L.at);
    }
    return { live: out, granted };
  }

  state(t = this.player.getTime()): TalonState {
    const P = this.player;
    const log: TalonEntry[] = [];
    const open: OpenItem[] = [];
    const lastByAgent = new Map<string, { at: number; it: TalonItem; busyUntil: number }>();
    let interrupt: { at: number; it: TalonItem } | null = null;
    let lastOpenAt = -Infinity;
    const { live, granted } = this.arbitrate(t);
    for (const { it, L, level, demoted } of live) {
      const decider = this.decider(it);
      log.push({ id: it.id, t: L.at, seq: 0, agent: it.agent, who: 'talon', level, kind: it.kind, title: this.text(it.title, L.at), body: this.text(it.body, L.at), authority: it.authority, standing: it.standing, itemId: it.id, evidence: it.evidence, to: it.reraise?.to });
      if (demoted)
        log.push({ id: `dem:${it.id}`, t: L.at, seq: 1, agent: null, who: 'system', level: 'log', kind: 'demoted', title: `Interrupt held to an ${level}: budget is ${INTERRUPT_BUDGET.max} per ${INTERRUPT_BUDGET.windowMin} min`, itemId: it.id });
      // Closed loop: a receiving authority acknowledges actions and escalations (ADR-3).
      if (it.ack && it.kind !== 'ack') {
        const ackT = L.at + (it.ack.after ?? 0.3);
        const ans = (it.kind === 'ask' || it.kind === 'proposal') ? P.answerOf(it.id, t) : null;
        if (t >= ackT && !(ans && ans.at < ackT - 1e-6))
          log.push({ id: `ack:${it.id}`, t: ackT, seq: 2, agent: it.agent, who: 'system', level: 'feed', kind: 'ack', title: 'Acknowledged · standing by on Command-1', itemId: it.id, decider: it.ack.by });
      }
      const prev = lastByAgent.get(it.agent);
      if (!prev || L.at >= prev.at) lastByAgent.set(it.agent, { at: L.at, it, busyUntil: L.at + (it.busy ?? 0) });
      if (level === 'interrupt' && (!interrupt || L.at >= interrupt.at)) interrupt = { at: L.at, it };
      if (it.kind === 'ask' || it.kind === 'proposal') {
        lastOpenAt = Math.max(lastOpenAt, L.at);
        const ans = P.answerOf(it.id, t);
        if (ans && ans.at >= L.at - 1e-6) {
          const opt = it.options?.find((o) => o.id === ans.option);
          const snap = ans.snapshot ?? P.routeSummary(ans.at);
          log.push({ id: `ans:${it.id}`, t: ans.at, seq: 2, agent: it.agent, who: this.deciderOf(ans, it), level: 'feed', kind: 'answer', title: (opt ? this.choiceLabel(it, opt, ans.at, ans.snapshot) : null) || ans.option, body: ans.note ? `“${ans.note}”` : this.text(it.title, ans.at, { route: snap.authorizedRoute ?? snap.primary, version: snap.planVersion }), itemId: it.id, decider: ans.actor === 'supervisor' ? decider : ans.source === 'script' ? 'Exercise autopilot' : 'Operator' });
        }
        if (!ans && t < L.until - 1e-6) open.push({ item: { ...it, level }, raisedAt: L.at, closesAt: L.until, expiresAt: L.expires });
        else if (!ans && L.expires !== null && L.until >= L.expires - 1e-6 && t >= L.expires - 1e-6)
          log.push({ id: `exp:${it.id}`, t: L.expires, seq: 2, agent: it.agent, who: 'system', level: 'feed', kind: 'expired', title: `Lapsed: ${this.text(it.title, L.expires)}`, body: it.gate?.onExpire ?? 'Nothing was sent.', itemId: it.id });
        else if (!ans && L.expires === null && t >= L.until - 1e-6)
          // F2 (2026-11-05): an ungated ask that closes its window was vanishing with no
          // receipt - the operator could not tell "handled" from "dropped". One log line.
          log.push({ id: `exp:${it.id}`, t: L.until, seq: 2, agent: it.agent, who: 'system', level: 'feed', kind: 'expired', title: `Closed without a decision: ${this.text(it.title, L.until)}`, body: 'The ask reached the end of its window. Nothing was sent; nothing is pending.', itemId: it.id });
      }
    }
    for (const e of this.thread) if (e.t <= t + 1e-6) log.push(e);
    const rsNow = P.routeSummary(t);
    if (rsNow.draft && rsNow.draft.by === 'operator' && !open.some((o) => !o.item.reraise && o.item.options?.some((opt) => opt.effect?.kind === 'approve'))) {
      const draftId = `op_draft_${Math.round((rsNow.draft.at ?? t) * 100)}_${rsNow.draft.route}`;
      const dyn = !P.answerOf(draftId, t) ? this.dynamicDraftItem(draftId) : null;
      if (dyn) {
        const raised = Number.isFinite(Number(dyn.at)) ? Number(dyn.at) : t;
        open.push({ item: dyn, raisedAt: raised, closesAt: rsNow.draft.expiresAt ?? Infinity, expiresAt: rsNow.draft.expiresAt ?? null });
      }
    }
    log.sort((a, b) => a.t - b.t || a.seq - b.seq);
    const rank = (o: OpenItem) => LEVEL_RANK[o.item.level] * 10 + (o.item.kind === 'proposal' ? 5 : 0) - (o.item.reraise ? 30 : 0);
    open.sort((a, b) => rank(b) - rank(a) || b.raisedAt - a.raisedAt);

    const agents: AgentState[] = this.script.agents.map((a) => {
      const last = lastByAgent.get(a.id);
      const needs = open.find((o) => o.item.agent === a.id && !o.item.reraise);
      if (needs) return { ...a, status: 'needs', line: this.text(needs.item.title, t), since: needs.raisedAt };
      if (last && t < last.busyUntil) return { ...a, status: 'working', line: this.text(last.it.title, t), since: last.at };
      if (last) return { ...a, status: 'done', line: this.text(last.it.title, t), since: last.at };
      return { ...a, status: 'idle', line: 'Standing by', since: -Infinity };
    });

    const recent = (x: { at: number } | null, win: number) => !!x && t - x.at < win;
    let mood: Mood = 'calm';
    if (open.some((o) => !o.item.reraise)) mood = 'focused';
    if (interrupt && recent(interrupt, 3)) mood = interrupt.it.mood ?? 'alert';

    const mine = open.filter((o) => !o.item.reraise);
    const top = mine[0]?.item ?? null;
    const recentInt = interrupt && recent(interrupt, 4) ? interrupt.it : null;
    let attention: TalonState['attention'] = null;
    for (const src of [top, recentInt]) {
      const ev = src?.evidence?.find((e) => e.point || e.unit);
      if (src && ev) {
        attention = { item: src, evidence: ev };
        break;
      }
    }
    const phase = P.getState().phase;
    const dock: TalonState['dock'] = [];
    const push = (ws: string[] | undefined, reason: string) => {
      for (const w of ws ?? []) if (!dock.some((d) => d.widget === w)) dock.push({ widget: w, reason });
    };
    if (top) push(top.dock, this.text(top.title, t));
    if (recentInt) push(recentInt.dock, this.text(recentInt.title, t));
    push(phase.dock, 'Current situation');
    const fs = top?.feed ? { f: top.feed, r: this.text(top.title, t) } : recentInt?.feed ? { f: recentInt.feed, r: this.text(recentInt.title, t) } : phase.feed ? { f: phase.feed, r: 'Current situation' } : null;
    const feed = log.filter((e) => LEVEL_RANK[e.level] >= 1);
    const handled = log.filter((e) => e.t > lastOpenAt && e.who === 'talon' && (e.kind === 'action' || e.kind === 'status' || e.kind === 'note')).length;
    return {
      t,
      agents,
      open,
      feed,
      log,
      mood,
      attention,
      dock,
      feedSuggestion: fs ? { drone: fs.f.drone, sensor: fs.f.sensor ?? 'eo', reason: fs.r } : null,
      handled,
      dissents: this.dissents(t),
      budget: { used: granted.filter((g) => g > t - INTERRUPT_BUDGET.windowMin).length, max: INTERRUPT_BUDGET.max, windowMin: INTERRUPT_BUDGET.windowMin },
    };
  }

  /** Every declined recommendation, both positions verbatim, with any re-raise that followed. */
  dissents(t = this.player.getTime()): DissentRecord[] {
    const P = this.player;
    const out: DissentRecord[] = [];
    for (const it of this.script.items) {
      if ((it.kind !== 'ask' && it.kind !== 'proposal') || it.reraise) continue;
      const ans = P.answerOf(it.id, t);
      if (!ans || ans.actor === 'supervisor') continue;
      const rec = it.options?.find((o) => o.recommended);
      const opt = it.options?.find((o) => o.id === ans.option);
      const recRoute = this.recommendedRoute(it);
      const snap = ans.snapshot ?? P.routeSummary(ans.at);
      const chosenRoute = snap.authorizedRoute ?? snap.primary;
      const routeDiverged = !!recRoute && !!opt?.effect && (opt.effect.kind === 'authorize' || opt.effect.kind === 'approve') && !!chosenRoute && chosenRoute !== recRoute;
      if (!rec || !opt || opt.toggle || (opt.recommended && !routeDiverged)) continue;
      let reraised: DissentRecord['reraised'] = null;
      for (const r of this.script.items) {
        if (r.reraise?.of !== it.id) continue;
        const L = this.live(r, t);
        if (!L) continue;
        const ra = P.answerOf(r.id, t);
        const rOpt = ra ? r.options?.find((o) => o.id === ra.option) : undefined;
        reraised = { itemId: r.id, t: L.at, to: r.reraise.to, ruling: ra ? (rOpt ? this.text(rOpt.label, ra.at) : ra.option) : null };
      }
      const baseVer = ans.snapshot ? ans.snapshot.prePlanVersion : P.routeSummary(ans.at).planVersion;
      const recVer = rec.effect?.kind === 'approve' ? Math.max(2, baseVer + 1) : Math.max(1, baseVer);
      const talonPos = recRoute ? this.text(rec.label, ans.at, { route: recRoute, version: recVer }) : this.text(rec.label, ans.at);
      const opPos = this.choiceLabel(it, opt, ans.at, ans.snapshot);
      out.push({ itemId: it.id, t: ans.at, question: this.text(it.title, ans.at), talon: { position: talonPos, reasons: (it.why ?? []).map((w) => this.text(w, ans.at)) }, operator: { position: opPos, words: ans.note ?? null }, reraised });
    }
    return out;
  }

  /** The operator answers an open item. Effects run here and only here. */
  answer(itemId: string, optionId: string, note?: string): { ok: boolean; effect?: TalonEffect['kind']; reason?: string } {
    const P = this.player;
    const it = this.item(itemId);
    const opt = it?.options?.find((o) => o.id === optionId);
    if (!it || !opt) return { ok: false, reason: 'unknown option' };
    if (it.reraise) return { ok: false, reason: `This re-raise is routed to the ${it.reraise.to}.` };
    const t = P.getTime();
    const open = this.state(t).open.some((o) => o.item.id === itemId);
    if (!open) {
      const L = this.live(it, t);
      if (L && !P.answerOf(itemId, t) && t >= L.until - 1e-6) {
        return { ok: false, reason: 'Decision window expired — late response was not recorded.' };
      }
      return { ok: false, reason: 'This item is no longer open.' };
    }
    const e = opt.effect;
    if (e?.kind === 'route') {
      // Switching plan variants edits the unauthorized proposal; the item stays open.
      P.setActiveRoute(e.route);
      return { ok: true, effect: 'route' };
    }
    if (e?.kind === 'authorize' && !P.authorize()) return { ok: false, reason: 'The plan cannot be authorized right now (gate closed).' };
    if (e?.kind === 'approve' && !P.approveDraft()) return { ok: false, reason: 'There is no draft to approve.' };
    if (e?.kind === 'reject' && it.kind === 'proposal' && P.getState().draft) P.rejectDraft();
    P.answer(itemId, optionId, note?.trim() || undefined);
    return { ok: true, effect: e?.kind };
  }

  /** First unanswered hold in (t0, t1]. Exercise mechanic: the harness pauses its clock there. */
  holdBetween(t0: number, t1: number): { item: TalonItem; t: number } | null {
    const P = this.player;
    let best: { item: TalonItem; t: number } | null = null;
    for (const it of this.script.items) {
      if (it.hold === undefined || it.reraise) continue;
      const h = P.resolveRef(it.hold, t1);
      if (!(h > t0 + 1e-6 && h <= t1 + 1e-6)) continue;
      const L = this.live(it, h);
      if (!L || h >= L.until - 1e-6 || P.answerOf(it.id, h)) continue;
      if (!best || h < best.t) best = { item: it, t: h };
    }
    return best;
  }

  /**
   * The issued banner for one answered item (F1), a pure function of (script, decisions, t).
   * An item qualifies when it carries `ack` itself or its chosen option produced a statutory
   * effect (authorize / approve). The acknowledgement time is data, not invention: it comes
   * from the item's own `ack`, or from the script item that executes the decision (e.g. the
   * evacuation-order note hanging off `@authorize`), or — when the script carries no
   * scripted receipt — from the gate's own `reqs` line, with `ackAt` null (no receipt is
   * claimed that the data does not log).
   */
  issuedState(itemId: string, t = this.player.getTime()): IssuedState | null {
    const P = this.player;
    const it = this.item(itemId);
    if (!it || it.reraise || (it.kind !== 'ask' && it.kind !== 'proposal')) return null;
    const ans = P.answerOf(itemId, t);
    if (!ans) return null;
    const snap = ans.snapshot ?? P.routeSummary(ans.at);
    const hasRoutes = Boolean(P.situation.routes?.defs?.length);
    const route = hasRoutes ? (snap.authorizedRoute ?? snap.primary) : null;
    const version = hasRoutes ? snap.planVersion : 0;
    const label = this.text(it.title, ans.at, { route, version });
    if (it.ack) {
      const ackAt = ans.at + (it.ack.after ?? 0.3);
      return {
        itemId,
        by: it.ack.by,
        at: ans.at,
        ackAt,
        ackOccurred: t >= ackAt - 1e-6,
        issuedAt: null,
        issuedOccurred: false,
        route,
        version,
        hasRoutes,
        label,
      };
    }
    const opt = it.options?.find((o) => o.id === ans.option);
    const effect = opt?.effect?.kind;
    if (effect !== 'authorize' && effect !== 'approve') return null;
    const trigger = effect === 'authorize' ? '@authorize' : '@approve';
    let ackEntry: { by: string; at: number } | null = null;
    let issuedAt: number | null = null;
    for (const x of this.script.items) {
      if (x.id === itemId) continue;
      const ref = Array.isArray(x.at) ? x.at.filter((y) => typeof y === 'string').join(' ') : typeof x.at === 'string' ? x.at : '';
      if (!ref.includes(trigger) && !ref.includes(`@answer:${itemId}`)) continue;
      const at = P.resolveRef(x.at, t);
      if (!Number.isFinite(at) || at < ans.at - 1e-6) continue;
      if (x.when !== undefined && !(P.resolveRef(x.when, t) <= at + 1e-6)) continue;
      if (x.unless !== undefined && P.resolveRef(x.unless, t) <= at + 1e-6) continue;
      if (x.issuance === 'local') continue;
      if ((x.issuance === 'ack' || x.kind === 'ack') && !ackEntry) {
        ackEntry = { by: x.ack?.by ?? 'Sheriff / County OES', at: x.kind === 'ack' ? at : at + (x.ack?.after ?? 0.3) };
      } else if (!x.issuance && x.ack && !ackEntry) {
        ackEntry = { by: x.ack.by, at: at + (x.ack.after ?? 0.3) };
      }
      if (x.issuance === 'public' && issuedAt === null) issuedAt = at;
    }
    const ackAt = ackEntry ? ackEntry.at : null;
    const ackOccurred = ackAt !== null && t >= ackAt - 1e-6;
    const issuedOccurred = issuedAt !== null && t >= issuedAt - 1e-6;
    if (ackEntry) return { itemId, by: ackEntry.by, at: ans.at, ackAt, ackOccurred, issuedAt, issuedOccurred, route, version, hasRoutes, label };
    const reqs = it.gate?.reqs?.split('→').pop()?.trim();
    return reqs ? { itemId, by: reqs, at: ans.at, ackAt: null, ackOccurred: false, issuedAt, issuedOccurred, route, version, hasRoutes, label } : null;
  }

  /** Moments worth marking on a timeline (decision-aware). */
  markers(t = this.player.getTime(), horizon = this.situation.clock.end): { t: number; label: string; kind: 'milestone' | 'ask' | 'interrupt' | 'answer' | 'dissent'; itemId: string; future: boolean }[] {
    const P = this.player;
    const out: ReturnType<Talon['markers']> = [];
    const { live } = this.arbitrate(horizon);
    for (const { it, L, level } of live) {
      if (!it.milestone && level !== 'interrupt') continue;
      out.push({ t: L.at, label: it.milestone ?? this.text(it.title, L.at), kind: level === 'interrupt' ? 'interrupt' : it.kind === 'ask' || it.kind === 'proposal' ? 'ask' : 'milestone', itemId: it.id, future: L.at > t + 1e-6 });
    }
    const dis = new Set(this.dissents(horizon).map((d) => d.itemId));
    for (const d of P.getDecisions(horizon)) {
      if (d.kind !== 'answer') continue;
      const it = this.item(d.item);
      const opt = it?.options?.find((o) => o.id === d.option);
      if (!it || opt?.toggle) continue;
      const optLabel = opt ? this.choiceLabel(it, opt, d.at, d.snapshot) : d.option;
      out.push({ t: d.at, label: `${d.actor === 'supervisor' ? it.reraise?.to ?? 'Authority' : d.source === 'script' ? 'Autopilot' : 'You'}: ${optLabel}`, kind: dis.has(it.id) ? 'dissent' : 'answer', itemId: it.id, future: d.at > t + 1e-6 });
    }
    return out.sort((a, b) => a.t - b.t);
  }

  // ------------------------------------------------------------------ review

  review(tEnd = this.situation.clock.end): Review {
    const P = this.player;
    const s = this.state(tEnd);
    const at = (id?: string) => {
      if (!id) return null;
      const it = this.item(id);
      const L = it && this.live(it, tEnd);
      return L ? L.at : null;
    };
    const decisions: ReviewRow[] = [];
    for (const it of this.script.items) {
      if (it.kind !== 'ask' && it.kind !== 'proposal') continue;
      const L = this.live(it, tEnd);
      if (!L) continue;
      const titleAtRaised = this.text(it.title, L.at);
      const ans = P.answerOf(it.id, tEnd);
      const recOpt = it.options?.find((o) => o.recommended);
      const recRoute = this.recommendedRoute(it);
      const rsRaised = P.routeSummary(L.at);
      const recVer = recOpt?.effect?.kind === 'approve' ? Math.max(2, rsRaised.planVersion + 1) : Math.max(1, rsRaised.planVersion);
      const rec = recOpt
        ? (recRoute ? this.text(recOpt.label, L.at, { route: recRoute, version: recVer }) : this.text(recOpt.label, L.at))
        : null;
      const pickedOpt = ans ? it.options?.find((o) => o.id === ans.option) : undefined;
      const choice = ans ? (pickedOpt ? this.choiceLabel(it, pickedOpt, ans.at, ans.snapshot) : ans.option) : null;
      const snap = ans ? (ans.snapshot ?? P.routeSummary(ans.at)) : null;
      const routeAtDecision = snap ? (snap.authorizedRoute ?? snap.primary) : null;
      const versionAtDecision = snap ? snap.planVersion : 0;
      const lapsed = !ans && L.expires !== null && tEnd >= L.expires;
      const by: ReviewRow['by'] = ans ? (ans.actor === 'supervisor' ? 'authority' : ans.source === 'script' ? 'autopilot' : 'operator') : lapsed ? 'expired' : tEnd < L.until ? 'open' : 'expired';
      decisions.push({
        item: it,
        titleAtRaised,
        raisedAt: L.at,
        closedAt: ans ? ans.at : Number.isFinite(L.until) ? L.until : null,
        choice,
        recommended: rec,
        routeAtDecision,
        versionAtDecision,
        authority: it.authority ?? 'operator',
        note: ans?.note ?? null,
        by,
        latency: ans ? ans.at - L.at : null,
      });
    }
    for (const d of P.getDecisions(tEnd)) {
      if (d.kind !== 'answer' || !d.item.startsWith('op_draft_')) continue;
      const it = this.item(d.item);
      if (!it) continue;
      const raised = typeof it.at === 'number' ? it.at : d.at;
      const titleAtRaised = this.text(it.title, raised);
      const recOpt = it.options?.find((o) => o.recommended);
      const rec = recOpt ? this.text(recOpt.label, raised) : null;
      const pickedOpt = it.options?.find((o) => o.id === d.option);
      const choice = pickedOpt ? this.choiceLabel(it, pickedOpt, d.at, d.snapshot) : d.option;
      const snap = d.snapshot ?? P.routeSummary(d.at);
      decisions.push({
        item: it,
        titleAtRaised,
        raisedAt: raised,
        closedAt: d.at,
        choice,
        recommended: rec,
        routeAtDecision: snap.authorizedRoute ?? snap.primary,
        versionAtDecision: snap.planVersion,
        authority: it.authority ?? 'operator',
        note: d.note ?? null,
        by: 'operator',
        latency: Math.max(0, d.at - raised),
      });
    }
    decisions.sort((a, b) => a.raisedAt - b.raisedAt);
    const R = this.script.review ?? {};
    const t0 = at(R.detect);
    const measures: Review['measures'] = [];
    const span = (id: string | undefined, label: string) => {
      const x = at(id);
      if (t0 !== null && x !== null) measures.push({ label, value: fmtDur(x - t0) });
    };
    span(R.confirm, 'Detection → confirmed');
    span(R.plan, 'Detection → plan proposed');
    const order = at(R.order);
    if (t0 !== null && order !== null) {
      const b = R.baseline;
      measures.push({ label: 'Detection → evacuation order', value: fmtDur(order - t0), note: b ? `${b.label}: ${b.minutes} min · ${b.source}` : undefined });
    } else if (R.order) measures.push({ label: 'Detection → evacuation order', value: 'not issued' });
    const corr = R.correction ? this.item(R.correction) : null;
    const ct = at(R.correction);
    if (corr && ct !== null) measures.push({ label: 'Projection error caught', value: `${corr.metric?.errorMin ?? '?'} min`, note: `by drone at ${fmtT(ct)}` });
    const answered = decisions.filter((d) => d.latency !== null && d.by === 'operator');
    if (answered.length) measures.push({ label: 'Median time to decide', value: fmtDur(median(answered.map((d) => d.latency!))), note: `${answered.length} operator decisions` });
    return {
      milestones: s.log.filter((e) => e.itemId && e.who === 'talon' && this.item(e.itemId)?.milestone).map((e) => ({ t: e.t, label: this.item(e.itemId!)!.milestone!, itemId: e.itemId! })),
      decisions,
      measures,
      standing: s.log.filter((e) => e.authority === 'standing' && e.who === 'talon').length,
      dissents: s.dissents,
      demoted: s.log.filter((e) => e.kind === 'demoted').length,
    };
  }

  // ------------------------------------------------------------------ typed commands

  /**
   * Adds the operator's message and TALON's reply to the thread (both at scene time t).
   * `scripted: false` pushes the operator's message only — the live-model adapter
   * (talonAgent.ts) answers instead of the intent matcher.
   */
  command(text: string, facts: CommandFacts, t = this.player.getTime(), opts?: { scripted?: boolean; itemId?: string }): CommandResult {
    const raw = text.trim();
    if (!raw) return { reply: '' };
    const to = /^@(\S+)/.exec(raw)?.[1] ?? null;
    const targetItem = opts?.itemId ? this.item(opts.itemId) : null;
    const targetTitle = targetItem ? this.text(targetItem.title, t) : undefined;
    this.thread.push({
      id: `msg:${++this.seq}`,
      t,
      seq: this.seq,
      agent: targetItem?.agent ?? null,
      who: 'operator',
      level: 'feed',
      kind: 'message',
      title: raw,
      to: to ?? undefined,
      itemId: targetItem?.id,
    });
    if (opts?.scripted === false) return { reply: '', itemId: targetItem?.id, targetLabel: targetTitle };
    const res = this.interpret(raw, facts, t, opts?.itemId);
    if (res.reply) {
      this.thread.push({
        id: `rep:${++this.seq}`,
        t,
        seq: this.seq,
        agent: res.agent ?? targetItem?.agent ?? null,
        who: 'talon',
        level: 'feed',
        kind: 'reply',
        title: res.reply,
        bullets: res.bullets,
        evidence: res.evidence,
        itemId: res.itemId ?? targetItem?.id,
      });
    }
    return res;
  }

  /** Record a structured operator acknowledgement into the session ledger. */
  recordAck(title: string, body: string, t = this.player.getTime(), actor = 'A. Rao · Operator') {
    this.thread.push({
      id: `hack:${++this.seq}`,
      t,
      seq: this.seq,
      agent: 'egress',
      who: 'operator',
      level: 'feed',
      kind: 'ack',
      title,
      body,
      decider: actor,
    });
  }

  /** A field unit acknowledges (the shell simulates radio-to-text). */
  crewReply(unit: string, text: string, t = this.player.getTime()) {
    this.thread.push({ id: `crew:${++this.seq}`, t, seq: this.seq, agent: null, who: 'crew', level: 'feed', kind: 'message', title: text, to: unit });
  }

  /**
   * Phase 4 (live model): a proposal item may be injected at the current scene time.
   * Governance holds for model items exactly as for authored ones: standing claims
   * without a citation are dropped, effects are stripped (the operator's pick is
   * recorded but nothing runs), and an interrupt is demoted to an ask — the model
   * does not get to spend the operator's interrupt budget.
   */
  injectItem(item: TalonItem): { ok: boolean; reason?: string } {
    if (!item || typeof item.id !== 'string' || !item.title) return { ok: false, reason: 'malformed item' };
    if (this.script.items.some((i) => i.id === item.id)) return { ok: false, reason: 'duplicate id' };
    if (item.authority === 'standing' && !item.standing) return { ok: false, reason: 'a standing action must cite its order' };
    const clean: TalonItem = {
      ...item,
      at: this.player.getTime(),
      agent: item.agent ?? 'recon',
      level: item.level === 'interrupt' ? 'ask' : (item.level ?? 'feed'),
      kind: item.kind === 'proposal' || item.kind === 'ask' ? item.kind : 'note',
      options: item.options?.map((o) => ({ ...o, effect: undefined })),
    };
    this.script.items.push(clean);
    return { ok: true };
  }

  /** Phase 4: a live model's reply enters the thread like any other TALON turn. */
  agentReply(reply: string, evidence?: TalonEvidence[], t = this.player.getTime(), meta?: { itemId?: string; agent?: string }) {
    this.thread.push({ id: `ai:${++this.seq}`, t, seq: this.seq, agent: meta?.agent ?? null, who: 'talon', level: 'feed', kind: 'reply', title: reply, evidence, itemId: meta?.itemId });
  }

  /** Drop session messages after t (the timeline was rewound and history branched). */
  truncateThread(t: number) {
    this.thread = this.thread.filter((e) => e.t <= t + 1e-6);
  }

  private interpret(raw: string, f: CommandFacts, t: number, focusItemId?: string): CommandResult {
    const s = this.state(t);
    let q = raw.toLowerCase();
    let agent: string | undefined;
    const at = /^@(\S+)\s*(.*)$/.exec(raw);
    if (at) {
      const target = at[1].toLowerCase().replace(/[^a-z0-9]/g, '');
      const unit = f.units.find((u) => u.id.toLowerCase().replace(/[^a-z0-9]/g, '') === target);
      if (unit) {
        const msg = at[2].trim();
        if (!msg) return { reply: `What should I send to ${unit.id}? Type it after the name, e.g. "@${unit.id} hold at the hairpin".` };
        return { reply: `Sent to ${unit.id}${unit.detail ? ` (${unit.detail})` : ''} by radio-to-text. I'll show their reply here.`, to: unit.id };
      }
      const ag = this.script.agents.find((a) => a.id === target || a.name.toLowerCase() === target);
      if (ag) {
        agent = ag.id;
        q = at[2].toLowerCase() || ag.id;
      } else return { reply: `No unit or TALON agent called "${at[1]}". Units here: ${f.units.map((u) => u.id).join(', ')}.` };
    }
    const has = (...w: string[]) => w.some((x) => q.includes(x));
    const explicit = focusItemId ? (s.open.find((o) => o.item.id === focusItemId)?.item ?? this.item(focusItemId)) : null;
    const top = explicit ?? s.open[0]?.item;
    if (has('help', 'what can you', 'commands')) return { reply: 'Things I can do from the composer:', bullets: ['status · a short sitrep', 'what changed · the delta since you last looked', 'why · my reasoning for the open question', 'show route b / zone 1 / hairpin / E-31 · find it on the map', '@E-31 <message> · send a message to a unit', 'review · open the after-action review'], open: 'help', agent };
    if (/^(approve|authori[sz]e|reject|confirm|dismiss|yes|no|ok)\b/.test(q)) return { reply: "I don't take decisions from typed text. Use the buttons on the card, or press 1, 2 or 3, so the decision is on the record with what you saw.", agent };
    if (has('review', 'replay', 'after action', 'after-action')) return { reply: 'Opening the after-action review.', open: 'review', agent };
    if (has('why', 'reason', 'explain', 'how come', 'basis')) {
      const it = top ?? [...s.log].reverse().find((e) => e.itemId && this.item(e.itemId)?.why)?.itemId;
      const item = typeof it === 'string' ? this.item(it) : (it as TalonItem | undefined);
      if (!item?.why) return { reply: 'Nothing is waiting on you right now, so there is nothing to justify. Ask "status" for the picture.', agent };
      const title = this.text(item.title, t);
      const raised = this.player.resolveRef(item.at, t);
      const stamp = Number.isFinite(raised) ? fmtT(raised) : fmtT(t);
      return { reply: `Why · ${title} (${stamp})`, bullets: item.why.map((w) => this.text(w, t)), evidence: item.evidence, agent: item.agent, itemId: item.id, targetLabel: title };
    }
    if (has('what changed', 'changed', 'since', 'delta', 'new', 'missed')) {
      const since = Math.min(f.lastSeen, t);
      const ch = s.log.filter((e) => e.t > since + 1e-6 && e.who !== 'operator' && LEVEL_RANK[e.level] >= 0 && e.kind !== 'reply');
      if (!ch.length) return { reply: `Nothing new since ${fmtT(since)}.`, agent };
      return { reply: `Since ${fmtT(since)}, ${ch.length} thing${ch.length > 1 ? 's' : ''} happened:`, bullets: ch.slice(-6).map((e) => `${fmtT(e.t)} · ${e.title}`), agent };
    }
    const target = /^(show|where(?: is)?|find|zoom(?: to)?|go to|locate)\s+(.+)$/.exec(q.replace(/[?.!]+$/, ''));
    if (target) return this.locate(target[2].replace(/^the\s+/, ''), f, agent);
    if (has('status', 'sitrep', 'summary', 'situation', "what's happening", 'whats happening', 'update', 'brief')) return this.sitrep(s, f, t, agent);
    if (has('fire', 'spread', 'projection', 'acre', 'head')) {
      if (f.acres === undefined) return { reply: 'No projection: the incident has not been sized, so I am not drawing one.', agent: 'spread' };
      return { reply: `${Math.round(f.acres)} ac reached. ${f.threatened ?? 0} homes inside the 60-minute projection, ${f.destroyed ?? 0} inside the perimeter.`, agent: 'spread' };
    }
    if (has('unit', 'fleet', 'drone', 'engine', 'resource', 'crew')) {
      return { reply: `${f.units.length} units on the board:`, bullets: f.units.map((u) => `${u.id} · ${u.status ?? 'active'}${u.detail ? ` · ${u.detail}` : ''}${u.arrives ? ` · ETA ${fmtDur(u.arrives - t)}` : ''}`), agent: 'dispatch' };
    }
    if (has('route', 'egress', 'evac', 'zone', 'road')) {
      const b = f.boards.evac as { zones?: { name: string; kind: string; households?: number; cleared?: number | null }[]; routes?: { name: string; status: string }[] } | undefined;
      if (!b) return { reply: 'No evacuation plan exists yet.', agent: 'egress' };
      return { reply: 'Egress:', bullets: [...(b.zones ?? []).map((z) => `${z.name} · ${z.kind}${z.households ? ` · ${z.households} homes` : ''}${typeof z.cleared === 'number' ? ` · ${z.cleared}% cleared` : ''}`), ...(b.routes ?? []).map((r) => `${r.name} · ${r.status}`)], agent: 'egress' };
    }
    return { reply: `I can't answer that in this prototype; my replies are scripted. Try "status", "what changed", "why", "show route B" or "@E-31 <message>".`, agent };
  }

  private sitrep(s: TalonState, f: CommandFacts, t: number, agent?: string): CommandResult {
    const bullets: string[] = [`${f.phase} · ${f.wall}`];
    if (f.acres !== undefined) bullets.push(`Fire ${Math.round(f.acres)} ac · ${f.threatened ?? 0} homes in the 60-min projection`);
    const b = f.boards.evac as { zones?: { name: string; cleared?: number | null }[] } | undefined;
    const z1 = b?.zones?.find((z) => typeof z.cleared === 'number');
    if (z1) bullets.push(`${z1.name} ${z1.cleared}% cleared`);
    const moving = f.units.filter((u) => u.arrives);
    bullets.push(`${f.units.length} units · ${moving.length} moving`);
    if (s.open.length) bullets.push(`${s.open.length} waiting on you: ${this.text(s.open[0].item.title, t)}`);
    else bullets.push(`Nothing needs you. ${s.handled} thing${s.handled === 1 ? '' : 's'} handled under standing orders since you last decided.`);
    return { reply: 'Sitrep:', bullets, agent };
  }

  private locate(name: string, f: CommandFacts, agent?: string): CommandResult {
    const key = name.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
    const compact = key.replace(/ /g, '');
    const unit = f.units.find((u) => u.id.toLowerCase().replace(/[^a-z0-9]/g, '') === compact);
    if (unit) return { reply: `${unit.id}${unit.name ? ` (${unit.name})` : ''} · ${unit.status ?? 'active'}${unit.detail ? ` · ${unit.detail}` : ''}.`, evidence: [{ label: unit.id, unit: unit.id }], agent: agent ?? 'dispatch' };
    const aliases: [RegExp, string[]][] = [
      [/route ?a|encinal south|pch/, ['route-a']],
      [/route ?b|north|mulholland/, ['route-b', 'draft:route-b']],
      [/zone ?1|mandatory|order/, ['evac-order']],
      [/zone ?2|warning/, ['evac-warning']],
      [/zone ?3|safe|staging|assembly/, ['staging', 'evac-safe']],
      [/hairpin|choke|switchback/, ['choke-1-marker', 'choke-1']],
      [/spot/, ['spot']],
      [/cut/, ['cut-marker']],
      [/detection|report|heat/, ['detection']],
      [/fire|head|perimeter|projection/, ['fire-rev', 'fire', 'hand-line']],
      [/ignition|origin/, ['ignition']],
      [/dock/, ['docks']],
      [/wind/, ['wind']],
      [/dozer line|line/, ['dozer-line', 'hand-line']],
    ];
    const present = new Set(this.player.getState().layers.map((l) => l.id));
    for (const [re, ids] of aliases) {
      if (!re.test(key)) continue;
      const id = ids.find((x) => present.has(x));
      if (!id) return { reply: `"${name}" isn't on the map at this time.`, agent };
      const p = layerPoint(this.situation, id);
      return { reply: `Here: ${this.situation.layers.find((l) => l.id === id)?.name ?? id}.`, evidence: [{ label: name, layers: [id], point: p ?? undefined }], focus: p ? { target: p } : undefined, agent };
    }
    return { reply: `I couldn't find "${name}". Try a unit id (E-31), a route, a zone, the hairpin, the fire or the cut.`, agent };
  }
}

/** A representative point for a layer: marker position, line middle, ring centroid, label. */
export function layerPoint(sit: Situation, id: string): Vec2 | null {
  const L = sit.layers.find((l) => l.id === id.replace(/^draft:/, ''));
  if (!L) return null;
  const s = L.spec as unknown as Record<string, unknown>;
  if (s.type === 'marker') return s.position as Vec2;
  if (s.type === 'line') {
    const pts = s.points as Vec2[];
    return pts[Math.floor(pts.length / 2)] ?? null;
  }
  if (s.type === 'polygon') {
    const rings = s.rings as Vec2[][];
    const big = rings.reduce((a, b) => (b.length > a.length ? b : a), rings[0] ?? []);
    if (!big.length) return null;
    return [big.reduce((t, p) => t + p[0], 0) / big.length, big.reduce((t, p) => t + p[1], 0) / big.length];
  }
  if (s.type === 'labels') return ((s.items as { position: Vec2 }[])[0]?.position) ?? null;
  if (s.type === 'field') return ((s.labelToward as Vec2) ?? (s.origin as Vec2)) ?? null;
  if (s.type === 'points') return ((s.points as { position: Vec2 }[])[0]?.position) ?? null;
  return null;
}

function median(xs: number[]) {
  const a = [...xs].sort((x, y) => x - y);
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

export function createTalon(player: ScenarioPlayer) {
  return new Talon(player);
}
