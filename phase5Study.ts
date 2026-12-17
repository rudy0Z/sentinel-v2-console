/**
 * phase5Study.ts: Phase 5 operational intelligence, authority, 90-second study,
 * and TALON attention policy runtime (Phases 5A, 5B, and 5C).
 * ----------------------------------------------------------------------------
 * Fictional wildfire training exercise & portfolio study — never auto-commits
 * field units, flight dispatch, road closure, or public warning issuance.
 *
 * Designed as pure TypeScript domain state & policy logic with zero DOM access so
 * both the browser shell (`commandConsole.ts`) and headless Node verification
 * execute against identical authority, packet, and attention invariants.
 */

export type StudyVariant =
  | 'pending'
  | 'launched'
  | 'covered'
  | 'unavailable'
  | 'unanswered'
  | 'contrary'
  | 'unknown-send';

export type DispatchLinkMode = 'linked' | 'verified-new' | 'ambiguous' | 'unavailable';

export type StudyCheckpoint =
  | 'opening'
  | 'collision-6m30'
  | 'forecast-a'
  | 'forecast-ab'
  | 'forecast-b'
  | 'forecast-none'
  | 'no-ft02';

export type PermissionState = 'active' | 'expired' | 'location-changed' | 'stale-draft' | 'recipient-changed';

export type AllowedCoordinatorVerb =
  | 'inspect'
  | 'assess'
  | 'request-coverage'
  | 'send-evidence'
  | 'submit-proposal'
  | 'explain-dissent'
  | 'request-handoff'
  | 'acknowledge-stage';

export type RestrictedCommandVerb =
  | 'approve-own-request'
  | 'pilot-multi-aircraft'
  | 'commit-field-units'
  | 'declare-road-closure'
  | 'issue-public-alert';

export interface AssignmentRecord {
  runId: string;
  incidentId: string;
  seatLabel: string;
  organization: string;
  dutyPeriod: string;
  geographicScope: string;
  allowedVerbs: AllowedCoordinatorVerb[];
  restrictedOwners: Record<RestrictedCommandVerb, { owner: string; contact: string; reason: string }>;
  allowedRecipients: string[];
  standingOrders: { id: string; version: string; scope: string; valid: boolean }[];
  lastVerifiedAt: string;
  permissionState: PermissionState;
  permissionReason: string;
}

export interface ObservationRecord {
  id: string;
  incidentId: string;
  subjectId: string;
  source: string;
  originalSource?: string;
  observedAt: number;
  receivedAt: number;
  locationLabel: string;
  precision: string;
  modality: 'caller' | 'thermal-mast' | 'aircraft-ir' | 'aircraft-eo' | 'fixed-camera' | 'raws' | 'spread-model';
  reliability: 'reliable' | 'unverified' | 'degraded' | 'stale' | 'lost';
  summary: string;
  uncertainty: string;
  supersededBy?: string;
}

export interface CoverageRecord {
  id: string;
  incidentId: string;
  objective: string;
  area: string;
  needed: boolean;
  farSlopeFactSupported: boolean;
  farSlopeStatus: 'unobserved' | 'pending-flight' | 'covered-by-aircraft' | 'covered-by-camera' | 'unavailable' | 'unknown';
  priorAssignment: string;
  displacedWork: string;
  candidateAsset: string | null;
  candidateTradeoff: string;
  owner: string;
  latestViewSource: string | null;
  latestViewAt: number | null;
  usableImage: boolean;
  nextCheckAt: number | null;
  nextCheckTrigger: string | null;
  unavailableReason: string | null;
  fallbackContact: string;
}

export interface MissionRecord {
  missionId: string;
  incidentId: string;
  assetId: string;
  standingRule: string | null;
  validConditions: boolean;
  executor: string;
  divertedAt: number;
  arrivedAt: number | null;
  usableImageAt: number | null;
  status: 'retasked' | 'enroute' | 'on-scene' | 'awaiting-image' | 'usable-frame' | 'lost-link' | 'declined' | 'standby';
  displacedWork: string;
  replacementStatus: string;
  lastReliableEvidence: string;
  contact: string;
}

export interface DispatchRelationship {
  incidentId: string;
  mode: DispatchLinkMode;
  linkedIncidentId: string | null;
  linkedTitle: string;
  candidates: { id: string; label: string; distanceNote: string }[];
  recipient: string;
  lastSyncAt: number | null;
  statusLabel: string;
  unresolvedReason: string | null;
  manualContact: string;
}

export type PacketStatus =
  | 'draft'
  | 'submitting'
  | 'submitted'
  | 'outcome-unknown'
  | 'received'
  | 'accepted'
  | 'declined'
  | 'withdrawn'
  | 'superseded';

export interface VersionedPacket {
  packetId: string;
  attemptToken: string;
  kind: 'coverage-request' | 'evidence-update' | 'proposal-submission' | 'handoff';
  version: number;
  incidentId: string;
  subjectId: string;
  recipient: string;
  objective: string;
  locationLabel: string;
  attachments: string[];
  evidenceSummary: string;
  observedEvidenceAt: number | null;
  status: PacketStatus;
  createdAt: number;
  sentAt: number | null;
  receiptAt: number | null;
  partnerDecisionAt: number | null;
  partnerDecisionNote: string | null;
  effectiveAt: number | null;
  supersedesPacketId?: string;
  linkedCorrectionId?: string;
  excludedPrivateNoteCount: number;
}

export interface StudyDecisionRecord {
  id: string;
  runId: string;
  incidentId: string;
  subjectId: string;
  title: string;
  verb: string;
  owner: string;
  actor: 'operator' | 'partner' | 'standing' | 'expired';
  choice: string;
  recommendation: string | null;
  reason: string | null;
  at: number;
  wallElapsedSec: number;
  observedAt: number | null;
  receivedAt: number | null;
  effectiveAt: number | null;
  packetId?: string;
  packetVersion?: number;
}

export interface EffectivePlanState {
  effectiveRoute: 'route-a' | 'route-b' | null;
  effectiveVersion: number;
  effectiveAt: number | null;
  effectiveAuthority: string | null;
  submittedRoute: 'route-a' | 'route-b' | null;
  submittedVersion: number | null;
  submittedPacketId: string | null;
  publicWordingRoute: 'route-a' | 'route-b' | null;
  publicWordingVersion: number | null;
  publicChannels: { channel: string; status: 'not-issued' | 'issued' | 'mismatch'; issuedAt: number | null }[];
  deliveryKnown: boolean;
}

export interface SavedReviewContext {
  sitId: string;
  plotId: string;
  playheadT: number;
  camera: { target: [number, number]; range: number; pitch: number; bearing: number } | null;
  inspectorOpen: boolean;
  drawerOpen: string | null;
  scrollTop: number;
  privateNote: string;
  caretStart: number;
  caretEnd: number;
  inputFocused: boolean;
  liveAlertArrivedAtWallMs: number;
}

export interface HandoffRecord {
  status: 'idle' | 'requested' | 'declined' | 'accepted';
  requestedTo: string;
  requestedAt: number | null;
  respondedAt: number | null;
  currentOwner: string;
  reason: string | null;
  outstandingIds: string[];
  privateDraftsWithheld: boolean;
}

export type AttentionLevel = 'silent' | 'in-place' | 'ask' | 'interrupt';

export interface AttentionEventInput {
  eventId: string;
  subjectId: string;
  obligationId: string | null;
  source: string;
  freshness: 'fresh' | 'aging' | 'stale' | 'unknown';
  dependency: string;
  currentAssignment: string;
  effectOfDelay: string;
  owner: 'operator' | 'aviation' | 'dispatch' | 'command' | 'supervisor' | 'external';
  supportedAction: string | null;
  mandatoryCritical: boolean;
  duplicateOfEventId?: string | null;
  supersededByActivePlan?: boolean;
  materialChange: boolean;
  lookupLatencyMs?: number;
  inReviewMode?: boolean;
  isHistoricalReplay?: boolean;
  stageAckRequired?: boolean;
  alreadyAcknowledged?: boolean;
  duringVoiceTx?: boolean;
  soundEnabled?: boolean;
  reducedMotion?: boolean;
  optionalBudgetUsed?: number;
  optionalBudgetMax?: number;
  priorityClass: 1 | 2 | 3 | 4; // 1=mandatory critical, 2=invalid/imminent, 3=operator owned, 4=info
  dueAt: number | null;
  raisedAt: number;
}

export interface AttentionDecision {
  eventId: string;
  subjectId: string;
  obligationId: string | null;
  level: AttentionLevel;
  mandatory: boolean;
  budgetConsumed: boolean;
  suppressedOptionalCue: boolean;
  suppressionReason: string | null;
  emitAudio: boolean;
  animateSweep: boolean;
  reason: string;
}

export interface ObligationItem {
  id: string;
  title: string;
  subjectId: string;
  owner: 'operator' | 'supervisor' | 'external';
  kind: 'decision' | 'stage-ack' | 'live-alert' | 'external-wait';
  urgencyClass: 1 | 2 | 3 | 4;
  dueAt: number | null;
  raisedAt: number;
  status: 'open' | 'blocked' | 'resolved' | 'expired';
  reason: string;
  packetId?: string;
}

export type SpecialistKey = 'recon' | 'spread' | 'egress' | 'dispatch' | 'notify';

export interface ActivityItem {
  specialist: SpecialistKey;
  label: string;
  status: 'quiet' | 'working' | 'waiting-human' | 'blocked' | 'done';
  task: string;
  evidence: string;
  owner: string;
  dependency: string;
  elapsedLabel: string;
  policyReason: string;
}

export interface ForecastAssessment {
  stage: 'before-correction' | 'revised-89' | 'checkpoint-90' | 'elapsed-115';
  oldEstimateMin: number;
  newEstimateMin: number;
  deltaMin: number;
  observationSource: string;
  observedAt: number;
  roadStatus: 'unconfirmed';
  headline: string;
  detail: string;
  proposeSplit: boolean;
  attachToPendingB: boolean;
  suppressDuplicateProposal: boolean;
  suppressionReason: string | null;
  publicMismatchWarning: string | null;
  pendingOwner: string | null;
  elapsedAlertActive: boolean;
}

export interface StudySessionState {
  runId: string;
  sitId: string;
  variant: StudyVariant;
  dispatchMode: DispatchLinkMode;
  checkpoint: StudyCheckpoint;
  inReviewContext: boolean;
  talonOffline: boolean;
  wallBootMs: number;
  studyT: number; // simulated scene minutes
  assignment: AssignmentRecord;
  observations: ObservationRecord[];
  coverage: CoverageRecord;
  missions: MissionRecord[];
  dispatch: DispatchRelationship;
  packets: VersionedPacket[];
  decisions: StudyDecisionRecord[];
  effectivePlan: EffectivePlanState;
  savedReview: SavedReviewContext;
  handoff: HandoffRecord;
  obligations: ObligationItem[];
  attentionLog: AttentionDecision[];
  activity: ActivityItem[];
  optionalBudgetUsed: number;
  optionalBudgetMax: number;
  omittedCues: { eventId: string; reason: string; at: number }[];
  t89Acknowledged: boolean;
  t115Acknowledged: boolean;
  hiddenLayerDoesNotClear: boolean;
  liveEnteredAtT: number | null;
  sinceLeftDeltas: string[];
  focusedObligationId: string | null;
  collisionPermitFixed: boolean;
  collisionDraftNote: string;
  lastActionFeedback: { ok: boolean; blocked: boolean; verb: string; reason: string; recoveryAction?: string; at: number } | null;
}

/** Strict authority validation evaluated before any activation (click, Enter, key shortcut, voice). */
export function evaluateActionEligibility(
  session: StudySessionState,
  verb: AllowedCoordinatorVerb,
  opts: { targetIncidentId?: string; expectedRecipient?: string; draftVersion?: number; expectedPrimary?: string | null } = {},
): { allowed: boolean; reason: string; recoveryLabel?: string; recoveryAct?: string } {
  if (session.inReviewContext) return { allowed: false, reason: 'Historical Review is read-only. Switch to Live to act.', recoveryLabel: 'View live', recoveryAct: 'study-view-live' };
  if (!session.assignment.allowedVerbs.includes(verb)) {
    return { allowed: false, reason: `${session.assignment.seatLabel} cannot execute "${verb}".`, recoveryLabel: 'Inspect assignment', recoveryAct: 'study-inspect-assignment' };
  }
  const ps = session.assignment.permissionState;
  if (ps === 'expired') {
    return {
      allowed: false,
      reason: 'Assignment grant expired before activation. Draft preserved; manual contact remains open.',
      recoveryLabel: 'Request reassessment / Manual contact',
      recoveryAct: 'study-manual-contact',
    };
  }
  if (ps === 'location-changed') {
    return {
      allowed: false,
      reason: 'Observation coordinates shifted outside authorized dispatch polygon. Re-verify incident before send; draft saved.',
      recoveryLabel: 'Verify incident',
      recoveryAct: 'study-verify-dispatch',
    };
  }
  if (ps === 'recipient-changed' || (opts.expectedRecipient && session.dispatch.recipient !== opts.expectedRecipient && verb === 'send-evidence')) {
    return {
      allowed: false,
      reason: 'Designated dispatch recipient changed while draft was open. Review recipient before sending.',
      recoveryLabel: 'Review recipient',
      recoveryAct: 'study-verify-dispatch',
    };
  }
  if (ps === 'stale-draft') {
    return {
      allowed: false,
      reason: 'Underlying evidence updated while draft was open. Review new observation before sending.',
      recoveryLabel: 'Refresh draft evidence',
      recoveryAct: 'study-refresh-draft',
    };
  }
  if (opts.targetIncidentId && opts.targetIncidentId !== session.dispatch.linkedIncidentId && session.dispatch.mode === 'ambiguous' && verb === 'send-evidence') {
    return {
      allowed: false,
      reason: 'Ambiguous CAD candidates (C-214 vs C-219). Urgent manual contact stays open; verify link before automated update.',
      recoveryLabel: 'Verify incident link',
      recoveryAct: 'study-verify-dispatch',
    };
  }
  if (opts.expectedPrimary !== undefined && opts.expectedPrimary !== session.effectivePlan.effectiveRoute) {
    return {
      allowed: false,
      reason: 'Effective plan changed since this proposal was focused. Re-review the active plan before submitting.',
      recoveryLabel: 'Review active plan',
      recoveryAct: 'study-refresh-draft',
    };
  }
  return { allowed: true, reason: 'Permitted under current Coordinator assignment.' };
}

export class StudySession {
  readonly state: StudySessionState;
  private onChange?: () => void;

  constructor(
    opts: {
      runId: string;
      variant?: StudyVariant;
      dispatchMode?: DispatchLinkMode;
      checkpoint?: StudyCheckpoint;
      wallNow?: number;
      onChange?: () => void;
    },
  ) {
    const wallNow = opts.wallNow ?? Date.now();
    this.onChange = opts.onChange;
    const variant: StudyVariant = opts.variant ?? 'pending';
    const checkpoint: StudyCheckpoint = opts.checkpoint ?? 'opening';
    const dispatchMode: DispatchLinkMode = opts.dispatchMode ?? 'linked';

    this.state = {
      runId: opts.runId,
      sitId: 'study-90s',
      variant,
      dispatchMode,
      checkpoint,
      inReviewContext: checkpoint === 'opening',
      talonOffline: false,
      wallBootMs: wallNow,
      studyT: checkpoint === 'collision-6m30' ? 6.5 : checkpoint.startsWith('forecast-') || checkpoint === 'no-ft02' ? 89 : 0,
      assignment: {
        runId: opts.runId,
        incidentId: 'study-90s',
        seatLabel: 'Autonomous Response Coordinator · Canyon Watch',
        organization: 'Encinal / Trancas Watch Desk (Fictional California Exercise)',
        dutyPeriod: '03:00–07:00 PST · Operational Period 1',
        geographicScope: 'Trancas Ridge & Encinal Canyon sector',
        allowedVerbs: [
          'inspect',
          'assess',
          'request-coverage',
          'send-evidence',
          'submit-proposal',
          'explain-dissent',
          'request-handoff',
          'acknowledge-stage',
        ],
        restrictedOwners: {
          'approve-own-request': { owner: 'Incident Command / Duty Supervisor', contact: 'CMD-1 · 151.220 MHz', reason: 'Coordinator prepares proposals; IC approves activation.' },
          'pilot-multi-aircraft': { owner: 'Aviation Desk · Remote Pilot in Command', contact: 'A/G-1 · 168.550 MHz', reason: 'Part 107 / COA flight execution stays with Aviation Desk.' },
          'commit-field-units': { owner: 'County Fire Dispatch / Field IC', contact: 'County CAD · 151.220 MHz', reason: 'Unit dispatch belongs to County Fire Dispatch.' },
          'declare-road-closure': { owner: 'LASD / Law Enforcement Traffic Control', contact: 'LASD-TAC · 482.812 MHz', reason: 'PC 409.5 road closure belongs to law enforcement.' },
          'issue-public-alert': { owner: 'Sheriff / County OES Alerting Authority', contact: 'OES IPAWS Desk', reason: 'Public WEA/evacuation issuance requires OES command.' },
        },
        allowedRecipients: ['Aviation Desk', 'County Fire Dispatch', 'Incident Command', 'Regional Duty Supervisor'],
        standingOrders: [
          { id: 'SO-2', version: 'v2.1', scope: 'Pre-cleared TRANCAS-2 IR verification launch/diversion', valid: true },
          { id: 'SO-4', version: 'v1.4', scope: 'Share verified telemetry with already-assigned units', valid: true },
        ],
        lastVerifiedAt: '03:45:00 PST',
        permissionState: 'active',
        permissionReason: 'Permissions verified at 03:45:00 PST.',
      },
      observations: buildInitialObservations(checkpoint, variant),
      coverage: buildInitialCoverage(checkpoint, variant),
      missions: buildInitialMissions(checkpoint, variant),
      dispatch: buildInitialDispatch(dispatchMode),
      packets: buildInitialPackets(checkpoint),
      decisions: [],
      effectivePlan: buildEffectivePlan(checkpoint),
      savedReview: {
        sitId: 'falsepos',
        plotId: 'AU-2214',
        playheadT: 6.0,
        camera: { target: [540, 290], range: 1750, pitch: 54, bearing: 195 },
        inspectorOpen: true,
        drawerOpen: 'recon',
        scrollTop: 0,
        privateNote: 'AU-2214 north perimeter boundary check — private scratchpad (do not transmit)',
        caretStart: 69,
        caretEnd: 69,
        inputFocused: false,
        liveAlertArrivedAtWallMs: wallNow,
      },
      handoff: {
        status: 'idle',
        requestedTo: 'Relief Coordinator · M. Torres',
        requestedAt: null,
        respondedAt: null,
        currentOwner: 'You · Autonomous Response Coordinator',
        reason: null,
        outstandingIds: [],
        privateDraftsWithheld: true,
      },
      obligations: [],
      attentionLog: [],
      activity: buildInitialActivity(),
      optionalBudgetUsed: 0,
      optionalBudgetMax: 2,
      omittedCues: [],
      t89Acknowledged: false,
      t115Acknowledged: false,
      hiddenLayerDoesNotClear: false,
      liveEnteredAtT: null,
      sinceLeftDeltas: [],
      focusedObligationId: null,
      collisionPermitFixed: false,
      collisionDraftNote: '',
      lastActionFeedback: null,
      // Method shim used by evaluateActionEligibility
    } as StudySessionState;

    // Initialize checkpoint-appropriate study state cleanly
    this.syncAtTime(this.state.studyT);
  }

  inReviewModeReadOnly(): boolean {
    return this.state.inReviewContext;
  }

  /** Advance/sync deterministic study state to simulated scene time `t` without synthetic forced freezes. */
  syncAtTime(t: number, opts: { duringVoiceTx?: boolean; soundEnabled?: boolean; reducedMotion?: boolean; hiddenLayers?: boolean } = {}): void {
    this.state.studyT = t;
    this.state.hiddenLayerDoesNotClear = !!opts.hiddenLayers;

    // Update MSN-FT01 progression strictly by real observation/arrival milestones
    const m1 = this.state.missions.find((m) => m.missionId === 'MSN-FT01');
    if (m1) {
      if (this.state.variant === 'unavailable' && t >= 1.1) {
        m1.status = 'lost-link';
        m1.lastReliableEvidence = 'S-7 thermal mast (T+0:00) · FT-01 link dropped at T+1:06';
      } else if (t >= 1.30) {
        m1.status = 'usable-frame';
        m1.arrivedAt = 1.06;
        m1.usableImageAt = 1.30;
        m1.lastReliableEvidence = 'FT-01 IR frame (T+01:18 · extent unknown)';
      } else if (t >= 1.06) {
        m1.status = 'on-scene';
        m1.arrivedAt = 1.06;
        m1.lastReliableEvidence = 'FT-01 on scene · awaiting usable image';
      } else if (t >= 0.05) {
        m1.status = 'enroute';
      }
    }

    // Variant C (Already covered): fixed camera CAM-TRANCAS-W supplies usable far-slope frame at T+01:05
    if (this.state.variant === 'covered' && t >= 1.08) {
      this.state.coverage.farSlopeStatus = 'covered-by-camera';
      this.state.coverage.latestViewSource = 'CAM-TRANCAS-W (linked fixed PTZ)';
      this.state.coverage.latestViewAt = 1.08;
      this.state.coverage.usableImage = true;
      this.state.coverage.needed = false;
      this.addObservationOnce({
        id: 'obs-cam-trancas-w',
        incidentId: 'study-90s',
        subjectId: 'cov-farslope',
        source: 'CAM-TRANCAS-W (AlertCA)',
        observedAt: 1.08,
        receivedAt: 1.10,
        locationLabel: 'Trancas far slope (ridge saddle)',
        precision: '±25 m',
        modality: 'fixed-camera',
        reliability: 'reliable',
        summary: 'Fixed camera shows far-slope canyon unobstructed; no spot fire down-canyon yet.',
        uncertainty: 'Ridge thermal shadow under light inversion.',
      });
    }

    // Variant F (Contrary evidence): AU-2214-N permit/field mismatch arrives at T+01:15
    if (this.state.variant === 'contrary' && t >= 1.25) {
      this.addObservationOnce({
        id: 'obs-contrary-au2214',
        incidentId: 'study-90s',
        subjectId: 'contrary-evidence',
        source: 'LA County Permit Registry + Patrol',
        observedAt: 1.25,
        receivedAt: 1.26,
        locationLabel: '330 m north of S-7 point (AU-2214)',
        precision: '±15 m',
        modality: 'caller',
        reliability: 'unverified',
        summary: 'Contrary report notes slash pile 330 m north, unlit 07:00. S-7/FT-01 ridge heat differs by 330 m.',
        uncertainty: 'Location discrepancy unresolved — keep heat IR separate from permit.',
      });
    }

    // Variant D (Unavailable): aviation declines at T+00:55 if requested or on checkpoint
    if (this.state.variant === 'unavailable' && t >= 0.92) {
      this.state.coverage.farSlopeStatus = 'unavailable';
      this.state.coverage.unavailableReason = 'Aviation Desk reports FT-02 grounded (maintenance interlock); no aircraft available.';
      const m2 = this.state.missions.find((m) => m.missionId === 'MSN-FT02');
      if (m2) m2.status = 'declined';
    }

    // Corroborating heat observation at T+78 s (1.30 min)
    if (t >= 1.30 && this.state.variant !== 'unavailable') {
      this.addObservationOnce({
        id: 'obs-ft01-heat',
        incidentId: 'study-90s',
        subjectId: 'disp-evidence',
        source: 'FT-01 LWIR',
        observedAt: 1.30,
        receivedAt: 1.31,
        locationLabel: 'Trancas Ridge (WGS84 ±18 m)',
        precision: '±18 m IR footprint',
        modality: 'aircraft-ir',
        reliability: 'reliable',
        summary: 'FT-01 IR confirms concentrated ridge heat matching S-7; extent and rate of spread remain unknown.',
        uncertainty: 'No far-slope or perimeter orbit completed yet.',
      });
    }

    // Recompute obligations, attention decisions, and 5 specialist activity positions
    this.recomputeAttention(t, opts);
  }

  private addObservationOnce(obs: ObservationRecord): void {
    if (!this.state.observations.some((o) => o.id === obs.id)) {
      this.state.observations.push(obs);
    }
  }

  enterLiveFromReview(wallNow = Date.now(), liveT?: number): void {
    const prevLive = liveT ?? this.state.studyT;
    this.state.inReviewContext = false;
    this.state.liveEnteredAtT = prevLive;
    const elapsedSec = Math.max(0, Math.round((wallNow - this.state.savedReview.liveAlertArrivedAtWallMs) / 1000));
    this.state.sinceLeftDeltas = [];
    if (prevLive >= 0.05) this.state.sinceLeftDeltas.push('T+0:03 · MSN-FT01 diverted under SO-2 (Sectors 1–6 paused)');
    if (prevLive >= 1.06) this.state.sinceLeftDeltas.push('T+1:04 · FT-01 arrived on scene (awaiting usable IR)');
    if (prevLive >= 1.30) this.state.sinceLeftDeltas.push('T+1:18 · S-7 + FT-01 corroborating heat · Extent unknown');
    if (this.state.variant === 'unanswered' || prevLive >= 1.50) {
      this.state.sinceLeftDeltas.push(`Late entry (${elapsedSec}s wall / ${fmtStudyMinSec(prevLive)} scene): alert aged unanswered`);
    }
    this.syncAtTime(this.state.studyT);
    this.onChange?.();
  }

  saveReviewDraft(note: string, caretStart: number, caretEnd: number, focused: boolean, playheadT: number): void {
    this.state.savedReview.privateNote = note;
    this.state.savedReview.caretStart = caretStart;
    this.state.savedReview.caretEnd = caretEnd;
    this.state.savedReview.inputFocused = focused;
    this.state.savedReview.playheadT = playheadT;
  }

  returnToReview(): SavedReviewContext {
    this.state.inReviewContext = true;
    this.recomputeAttention(this.state.studyT);
    this.onChange?.();
    return { ...this.state.savedReview };
  }

  /** Idempotent second-view request (A04, A05). Never launches FT-02 automatically. */
  requestFarSlopeView(opts: { simulateOutcomeUnknown?: boolean } = {}): { ok: boolean; packet?: VersionedPacket; reason: string } {
    const check = evaluateActionEligibility(this.state, 'request-coverage');
    if (!check.allowed) {
      this.state.lastActionFeedback = { ok: false, blocked: true, verb: 'request-coverage', reason: check.reason, recoveryAction: check.recoveryLabel, at: this.state.studyT };
      this.onChange?.();
      return { ok: false, reason: check.reason };
    }
    if (this.state.coverage.farSlopeStatus === 'covered-by-camera' || this.state.coverage.farSlopeStatus === 'covered-by-aircraft') {
      const reason = `Suppressed: ${this.state.coverage.latestViewSource ?? 'current source'} already satisfies far-slope view.`;
      this.state.lastActionFeedback = { ok: false, blocked: false, verb: 'request-coverage', reason, at: this.state.studyT };
      this.onChange?.();
      return { ok: false, reason };
    }
    if (this.state.coverage.farSlopeStatus === 'unavailable') {
      const reason = this.state.coverage.unavailableReason ?? 'Aircraft unavailable.';
      this.state.lastActionFeedback = { ok: false, blocked: true, verb: 'request-coverage', reason, recoveryAction: 'Contact Aviation Desk', at: this.state.studyT };
      this.onChange?.();
      return { ok: false, reason };
    }

    // Idempotency: return existing open/pending/unknown packet instead of creating a duplicate
    const existing = this.state.packets.find((p) => p.kind === 'coverage-request' && p.status !== 'withdrawn' && p.status !== 'declined');
    if (existing) {
      const reason = existing.status === 'outcome-unknown'
        ? `Existing packet ${existing.packetId} has send status unknown — reconcile or use manual contact rather than resending a duplicate.`
        : `Already requested (${existing.packetId} · ${existing.status}) — no duplicate request created.`;
      this.state.lastActionFeedback = { ok: false, blocked: false, verb: 'request-coverage', reason, at: this.state.studyT };
      this.onChange?.();
      return { ok: false, packet: existing, reason };
    }

    const unknownSend = opts.simulateOutcomeUnknown || this.state.variant === 'unknown-send';
    const pkt: VersionedPacket = {
      packetId: 'PKT-COV-01',
      attemptToken: `${this.state.runId}-cov-1`,
      kind: 'coverage-request',
      version: 1,
      incidentId: 'study-90s',
      subjectId: 'cov-farslope',
      recipient: 'Aviation Desk',
      objective: 'Second aerial view of Trancas far slope',
      locationLabel: 'Trancas Ridge far slope (34.0412, -118.8741)',
      attachments: ['obs-s7-0', 'msn-ft01-status'],
      evidenceSummary: 'FT-01 checking head; far slope outside current gimbal FOV. Candidate FT-02 at D-2.',
      observedEvidenceAt: this.state.studyT,
      status: unknownSend ? 'outcome-unknown' : 'received',
      createdAt: this.state.studyT,
      sentAt: this.state.studyT,
      receiptAt: unknownSend ? null : Number((this.state.studyT + 0.05).toFixed(2)),
      partnerDecisionAt: null,
      partnerDecisionNote: unknownSend ? 'Local send started; no partner confirmation returned.' : 'Aviation Desk received PKT-COV-01 — flight decision pending (canyon sweep stays paused).',
      effectiveAt: null,
      excludedPrivateNoteCount: 1,
    };
    this.state.packets.push(pkt);
    if (!unknownSend) {
      this.state.coverage.farSlopeStatus = 'pending-flight';
    }
    this.state.decisions.push({
      id: `dec-cov-${Date.now().toString(36)}`,
      runId: this.state.runId,
      incidentId: 'study-90s',
      subjectId: 'cov-farslope',
      title: 'Far-slope coverage objective',
      verb: 'request-coverage',
      owner: 'Aviation Desk',
      actor: 'operator',
      choice: unknownSend ? 'Request far-slope view (outcome unknown)' : 'Request far-slope view (PKT-COV-01)',
      recommendation: 'Request far-slope view',
      reason: unknownSend ? 'Connection lost after send — reconciliation required.' : null,
      at: this.state.studyT,
      wallElapsedSec: 0,
      observedAt: this.state.studyT,
      receivedAt: pkt.receiptAt,
      effectiveAt: null,
      packetId: pkt.packetId,
      packetVersion: 1,
    });
    this.state.lastActionFeedback = {
      ok: true,
      blocked: false,
      verb: 'request-coverage',
      reason: unknownSend
        ? 'Send status unknown on PKT-COV-01. Reconcile before retrying; no aircraft launched.'
        : 'PKT-COV-01 received by Aviation Desk · flight decision pending.',
      at: this.state.studyT,
    };
    this.recomputeAttention(this.state.studyT);
    this.onChange?.();
    return { ok: true, packet: pkt, reason: this.state.lastActionFeedback.reason };
  }

  keepCurrentWatch(nextTrigger = 'First usable FT-01 frame or T+03:00'): { ok: boolean } {
    this.state.coverage.nextCheckAt = Number((this.state.studyT + 1.0).toFixed(2));
    this.state.coverage.nextCheckTrigger = nextTrigger;
    this.state.decisions.push({
      id: `dec-watch-${Date.now().toString(36)}`,
      runId: this.state.runId,
      incidentId: 'study-90s',
      subjectId: 'cov-farslope',
      title: 'Far-slope coverage objective',
      verb: 'request-coverage',
      owner: 'You · Canyon Watch',
      actor: 'operator',
      choice: 'Keep current watch',
      recommendation: 'Request far-slope view',
      reason: `Deliberate wait · next check on ${nextTrigger}`,
      at: this.state.studyT,
      wallElapsedSec: 0,
      observedAt: this.state.studyT,
      receivedAt: this.state.studyT,
      effectiveAt: null,
    });
    this.state.lastActionFeedback = { ok: true, blocked: false, verb: 'request-coverage', reason: `Continuing current FT-01 watch · next check ${nextTrigger}.`, at: this.state.studyT };
    this.recomputeAttention(this.state.studyT);
    this.onChange?.();
    return { ok: true };
  }

  /** Reconcile an unknown send state (Outcome G) or partner acceptance (Outcome B). */
  reconcileUnknownPacket(packetId: string, resolvedStatus: 'received' | 'declined' = 'received'): void {
    const p = this.state.packets.find((x) => x.packetId === packetId);
    if (!p) return;
    p.status = resolvedStatus;
    p.receiptAt = this.state.studyT;
    p.partnerDecisionNote = resolvedStatus === 'received'
      ? `Reconciled: ${p.recipient} confirmed receipt of original ${p.packetId} (zero duplicate requests).`
      : `Reconciled: ${p.recipient} declined ${p.packetId}.`;
    if (p.kind === 'coverage-request' && resolvedStatus === 'received') {
      this.state.coverage.farSlopeStatus = 'pending-flight';
    }
    this.recomputeAttention(this.state.studyT);
    this.onChange?.();
  }

  /** Scripted partner aviation event (Outcome B): requires an eligible submitted request first! */
  applyAviationLaunchEvent(): { ok: boolean; reason: string } {
    const req = this.state.packets.find((p) => p.kind === 'coverage-request' && (p.status === 'received' || p.status === 'submitted'));
    if (!req) {
      return { ok: false, reason: 'Cannot launch FT-02 without an eligible submitted coverage request (no phantom launch).' };
    }
    req.status = 'accepted';
    req.partnerDecisionAt = this.state.studyT;
    req.partnerDecisionNote = 'Aviation Desk accepted PKT-COV-01 · Pilot M. Cole launched FT-02 from Dock D-2.';
    this.state.coverage.farSlopeStatus = 'pending-flight';
    let m2 = this.state.missions.find((m) => m.missionId === 'MSN-FT02');
    if (!m2) {
      m2 = {
        missionId: 'MSN-FT02',
        incidentId: 'study-90s',
        assetId: 'FT-02',
        standingRule: null,
        validConditions: true,
        executor: 'Aviation Desk · Pilot M. Cole',
        divertedAt: this.state.studyT,
        arrivedAt: null,
        usableImageAt: null,
        status: 'enroute',
        displacedWork: 'Uses district standby aircraft at D-2',
        replacementStatus: 'None — standby slot occupied',
        lastReliableEvidence: 'Telemetry: airborne from Dock D-2 · awaiting far-slope image',
        contact: 'Aviation Desk · A/G-1 168.550 MHz',
      };
      this.state.missions.push(m2);
    } else {
      m2.status = 'enroute';
      m2.divertedAt = this.state.studyT;
      m2.lastReliableEvidence = 'FT-02 airborne · en route to far slope · no image yet';
    }
    this.state.decisions.push({
      id: `dec-av-${Date.now().toString(36)}`,
      runId: this.state.runId,
      incidentId: 'study-90s',
      subjectId: 'cov-farslope',
      title: 'Aviation flight decision',
      verb: 'partner-accept',
      owner: 'Aviation Desk',
      actor: 'partner',
      choice: 'FT-02 airborne from D-2 (awaiting far-slope image)',
      recommendation: null,
      reason: 'Evidenced partner flight decision tied to PKT-COV-01.',
      at: this.state.studyT,
      wallElapsedSec: 0,
      observedAt: this.state.studyT,
      receivedAt: this.state.studyT,
      effectiveAt: this.state.studyT,
      packetId: req.packetId,
      packetVersion: req.version,
    });
    this.recomputeAttention(this.state.studyT);
    this.onChange?.();
    return { ok: true, reason: 'Aviation accepted PKT-COV-01; FT-02 airborne.' };
  }

  /** Send evidence update to County Fire Dispatch (A07, A08, A09, A13 manual fallback). */
  sendDispatchEvidenceUpdate(opts: { manualChannel?: boolean; noteText?: string } = {}): { ok: boolean; packet?: VersionedPacket; reason: string } {
    const recipient = this.state.dispatch.recipient;
    const targetId = this.state.dispatch.linkedIncidentId ?? 'NEW-RPT';
    if (!opts.manualChannel) {
      const check = evaluateActionEligibility(this.state, 'send-evidence', {
        targetIncidentId: targetId,
        expectedRecipient: recipient,
      });
      if (!check.allowed) {
        this.state.lastActionFeedback = { ok: false, blocked: true, verb: 'send-evidence', reason: check.reason, recoveryAction: check.recoveryLabel, at: this.state.studyT };
        this.onChange?.();
        return { ok: false, reason: check.reason };
      }
    }

    // A08 duplicate suppression when latest observation was already received on this incident
    const latestObsId = this.state.variant === 'contrary' && this.state.observations.some((o) => o.id === 'obs-contrary-au2214')
      ? 'obs-contrary-au2214'
      : (this.state.studyT >= 1.30 ? 'obs-ft01-heat' : 'obs-s7-0');
    const priorForSame = this.state.packets.find((p) => p.kind === 'evidence-update' && p.status === 'received' && p.attachments.includes(latestObsId));
    if (priorForSame) {
      const reason = `FT-01 observation already received on ${priorForSame.packetId} — duplicate suppressed.`;
      this.state.lastActionFeedback = { ok: false, blocked: false, verb: 'send-evidence', reason, at: this.state.studyT };
      this.onChange?.();
      return { ok: false, packet: priorForSame, reason };
    }

    const prevCount = this.state.packets.filter((p) => p.kind === 'evidence-update').length;
    const ver = prevCount + 1;
    const prevPkt = this.state.packets.filter((p) => p.kind === 'evidence-update').slice(-1)[0];
    const pkt: VersionedPacket = {
      packetId: `PKT-DISP-0${ver}`,
      attemptToken: `${this.state.runId}-disp-v${ver}`,
      kind: 'evidence-update',
      version: ver,
      incidentId: targetId,
      subjectId: 'disp-evidence',
      recipient: opts.manualChannel ? `${recipient} (Manual contact)` : `${recipient} · ${targetId}`,
      objective: ver === 1 ? 'Share Trancas heat IR & location evidence' : 'Linked correction / delta evidence update',
      locationLabel: 'Trancas Ridge (34.0412, -118.8741 · ±18 m)',
      attachments: [latestObsId, 'raws-wind-0345'],
      evidenceSummary: latestObsId === 'obs-contrary-au2214'
        ? 'Corrected delta: AU-2214 plot lies 330 m N of S-7/FT-01 heat; discrepancy unresolved.'
        : 'S-7 + FT-01 IR heat observed at Trancas Ridge; ENE 14 G24 wind (03:45 PST). Extent unknown; private notes excluded.',
      observedEvidenceAt: this.state.studyT,
      status: 'received',
      createdAt: this.state.studyT,
      sentAt: this.state.studyT,
      receiptAt: Number((this.state.studyT + 0.05).toFixed(2)),
      partnerDecisionAt: null,
      partnerDecisionNote: opts.manualChannel
        ? `Manual contact logged (${this.state.dispatch.manualContact}): ${opts.noteText ?? 'Verbal observation relay.'}`
        : `${recipient} confirmed receipt of ${targetId} v${ver}.`,
      effectiveAt: null,
      supersedesPacketId: prevPkt?.packetId,
      linkedCorrectionId: prevPkt?.packetId,
      excludedPrivateNoteCount: 1, // Saved AU-2214 private note strictly excluded
    };
    this.state.packets.push(pkt);
    this.state.decisions.push({
      id: `dec-disp-${Date.now().toString(36)}`,
      runId: this.state.runId,
      incidentId: 'study-90s',
      subjectId: 'disp-evidence',
      title: 'Dispatch intelligence update',
      verb: opts.manualChannel ? 'manual-contact' : 'send-evidence',
      owner: recipient,
      actor: 'operator',
      choice: `${pkt.packetId} (v${ver}) → ${pkt.recipient}`,
      recommendation: 'Send evidence update',
      reason: prevPkt ? `Linked to ${prevPkt.packetId}; shares only new observation.` : 'Private AU-2214 draft excluded.',
      at: this.state.studyT,
      wallElapsedSec: 0,
      observedAt: this.state.studyT,
      receivedAt: pkt.receiptAt,
      effectiveAt: null,
      packetId: pkt.packetId,
      packetVersion: ver,
    });
    this.state.lastActionFeedback = { ok: true, blocked: false, verb: 'send-evidence', reason: `${pkt.packetId} received by ${pkt.recipient}.`, at: this.state.studyT };
    this.recomputeAttention(this.state.studyT);
    this.onChange?.();
    return { ok: true, packet: pkt, reason: this.state.lastActionFeedback.reason };
  }

  /** Verify ambiguous dispatch candidate (A07) and refresh permission check if corrected. */
  selectDispatchCandidate(candidateId: string, label: string): void {
    this.state.dispatch.mode = 'linked';
    this.state.dispatch.linkedIncidentId = candidateId;
    this.state.dispatch.linkedTitle = label;
    this.state.dispatch.unresolvedReason = null;
    this.state.dispatch.statusLabel = `Verified CAD match · ${candidateId}`;
    this.state.assignment.permissionState = 'active';
    this.state.assignment.permissionReason = `Incident link verified for ${candidateId}.`;
    this.recomputeAttention(this.state.studyT);
    this.onChange?.();
  }

  /** Submit P-1 proposal or B v2 revision to Command (never auto-authorizes/issues public alert). */
  submitProposalForCommand(route: 'route-a' | 'route-b', label: string): { ok: boolean; packet?: VersionedPacket; reason: string } {
    const check = evaluateActionEligibility(this.state, 'submit-proposal', {
      expectedPrimary: this.state.effectivePlan.effectiveRoute,
    });
    if (!check.allowed) {
      this.state.lastActionFeedback = { ok: false, blocked: true, verb: 'submit-proposal', reason: check.reason, recoveryAction: check.recoveryLabel, at: this.state.studyT };
      this.onChange?.();
      return { ok: false, reason: check.reason };
    }
    const existingPending = this.state.packets.find((p) => p.kind === 'proposal-submission' && (p.status === 'received' || p.status === 'submitted'));
    if (existingPending && this.state.checkpoint === 'forecast-ab') {
      // A10: attach -14 min evidence update to existing pending B request instead of duplicating submission!
      existingPending.evidenceSummary += ' | Attached T+89 FT-02 IR (-14 min cut estimate).';
      existingPending.observedEvidenceAt = this.state.studyT;
      this.state.lastActionFeedback = { ok: true, blocked: false, verb: 'submit-proposal', reason: `Attached −14 min evidence update to pending ${existingPending.packetId} (no duplicate submission).`, at: this.state.studyT };
      this.recomputeAttention(this.state.studyT);
      this.onChange?.();
      return { ok: true, packet: existingPending, reason: this.state.lastActionFeedback.reason };
    }
    if (this.state.checkpoint === 'forecast-b' && this.state.effectivePlan.effectiveRoute === 'route-b' && route === 'route-b') {
      const reason = 'Suppressed duplicate B split submission: Route B is already effective for upper canyon.';
      this.state.lastActionFeedback = { ok: false, blocked: false, verb: 'submit-proposal', reason, at: this.state.studyT };
      this.onChange?.();
      return { ok: false, reason };
    }
    const ver = (this.state.effectivePlan.effectiveVersion || 0) + 1;
    const pkt: VersionedPacket = {
      packetId: `PKT-PLAN-${route === 'route-b' ? 'B' : 'A'}-v${ver}`,
      attemptToken: `${this.state.runId}-plan-v${ver}`,
      kind: 'proposal-submission',
      version: ver,
      incidentId: 'study-90s',
      subjectId: 'plan-p1',
      recipient: 'Incident Command · Review',
      objective: label,
      locationLabel: route === 'route-b' ? 'Zone 1 split north (Mulholland) / Lower A' : 'Zone 1 Route A south / Zone 2 warning',
      attachments: ['enc-3-diff', 'hairpin-road-unconfirmed'],
      evidenceSummary: `Submitted ${route.toUpperCase()} v${ver}. No field assignment or public alert fired by submission alone.`,
      observedEvidenceAt: this.state.studyT,
      status: 'received',
      createdAt: this.state.studyT,
      sentAt: this.state.studyT,
      receiptAt: Number((this.state.studyT + 0.05).toFixed(2)),
      partnerDecisionAt: null,
      partnerDecisionNote: 'Received by Incident Command — decision pending.',
      effectiveAt: null,
      excludedPrivateNoteCount: 1,
    };
    this.state.packets.push(pkt);
    this.state.effectivePlan.submittedRoute = route;
    this.state.effectivePlan.submittedVersion = ver;
    this.state.effectivePlan.submittedPacketId = pkt.packetId;
    this.state.decisions.push({
      id: `dec-plan-${Date.now().toString(36)}`,
      runId: this.state.runId,
      incidentId: 'study-90s',
      subjectId: 'plan-p1',
      title: `Proposal ${label}`,
      verb: 'submit-proposal',
      owner: 'Incident Command',
      actor: 'operator',
      choice: `Submitted ${pkt.packetId} for command review`,
      recommendation: route === 'route-a' ? 'Route A' : 'Route B',
      reason: 'Submission only — previous effective plan remains unchanged until command activation.',
      at: this.state.studyT,
      wallElapsedSec: 0,
      observedAt: this.state.studyT,
      receivedAt: pkt.receiptAt,
      effectiveAt: null,
      packetId: pkt.packetId,
      packetVersion: ver,
    });
    this.state.lastActionFeedback = { ok: true, blocked: false, verb: 'submit-proposal', reason: `${pkt.packetId} received by Command · effective plan unchanged.`, at: this.state.studyT };
    this.recomputeAttention(this.state.studyT);
    this.onChange?.();
    return { ok: true, packet: pkt, reason: this.state.lastActionFeedback.reason };
  }

  /** Simulate a late receipt arriving for an older packet (v1) after v2 exists — binds strictly to v1! */
  applyLateReceiptToPacket(packetId: string, receiptTime: number): boolean {
    const pkt = this.state.packets.find((p) => p.packetId === packetId);
    if (!pkt) return false;
    pkt.receiptAt = receiptTime;
    if (pkt.status === 'submitted' || pkt.status === 'outcome-unknown') pkt.status = 'received';
    pkt.partnerDecisionNote = `Late receipt logged at ${fmtStudyMinSec(receiptTime)} against original ${pkt.packetId} (v${pkt.version}).`;
    this.onChange?.();
    return true;
  }

  /** Command partner declines/edits/activates a submitted plan packet without touching unrelated versions. */
  applyCommandDisposition(packetId: string, decision: 'declined' | 'approved', effectiveAt?: number, reason?: string): boolean {
    const pkt = this.state.packets.find((p) => p.packetId === packetId && p.kind === 'proposal-submission');
    if (!pkt) return false;
    pkt.partnerDecisionAt = this.state.studyT;
    if (decision === 'declined') {
      pkt.status = 'declined';
      pkt.partnerDecisionNote = reason ?? 'Command declined revision — earlier effective plan remains in force.';
    } else {
      pkt.status = 'accepted';
      pkt.effectiveAt = effectiveAt ?? this.state.studyT;
      pkt.partnerDecisionNote = reason ?? `Command activated ${pkt.packetId} at ${fmtStudyMinSec(pkt.effectiveAt)}.`;
      if (pkt.effectiveAt <= this.state.studyT + 1e-6) {
        this.state.effectivePlan.effectiveRoute = pkt.packetId.includes('-B-') ? 'route-b' : 'route-a';
        this.state.effectivePlan.effectiveVersion = pkt.version;
        this.state.effectivePlan.effectiveAt = pkt.effectiveAt;
        this.state.effectivePlan.effectiveAuthority = 'Incident Command';
      }
    }
    this.recomputeAttention(this.state.studyT);
    this.onChange?.();
    return true;
  }

  acknowledgeForecastStage(stage: 't89' | 't115'): void {
    if (stage === 't89') this.state.t89Acknowledged = true;
    else this.state.t115Acknowledged = true;
    this.state.decisions.push({
      id: `dec-ack-${stage}-${Date.now().toString(36)}`,
      runId: this.state.runId,
      incidentId: 'study-90s',
      subjectId: stage === 't89' ? 'forecast-89' : 'cut-115',
      title: stage === 't89' ? 'T+89 forecast −14 min change' : 'T+115 projected threshold elapsed',
      verb: 'acknowledge-stage',
      owner: 'You · Coordinator',
      actor: 'operator',
      choice: stage === 't89' ? 'Acknowledged T+89 estimate shift (awareness only)' : 'Acknowledged T+115 elapsed threshold (ground check pending)',
      recommendation: null,
      reason: 'Stage-specific acknowledgement — does not confirm road closure or silence subsequent stage.',
      at: this.state.studyT,
      wallElapsedSec: 0,
      observedAt: this.state.studyT,
      receivedAt: this.state.studyT,
      effectiveAt: null,
    });
    this.recomputeAttention(this.state.studyT);
    this.onChange?.();
  }

  requestHandoff(to = 'Relief Coordinator · M. Torres'): void {
    this.state.handoff.status = 'requested';
    this.state.handoff.requestedTo = to;
    this.state.handoff.requestedAt = this.state.studyT;
    this.state.handoff.outstandingIds = this.state.obligations.filter((o) => o.status === 'open' || o.status === 'blocked').map((o) => o.id);
    this.state.handoff.reason = 'Transfer requested — outgoing coordinator retains responsibility until relief accepts.';
    this.onChange?.();
  }

  resolveHandoff(accepted: boolean, reason?: string): void {
    this.state.handoff.respondedAt = this.state.studyT;
    if (accepted) {
      this.state.handoff.status = 'accepted';
      this.state.handoff.currentOwner = this.state.handoff.requestedTo;
      this.state.handoff.reason = reason ?? `Ownership accepted by ${this.state.handoff.requestedTo}.`;
    } else {
      this.state.handoff.status = 'declined';
      this.state.handoff.currentOwner = 'You · Autonomous Response Coordinator';
      this.state.handoff.reason = reason ?? 'Transfer declined — previous coordinator remains responsible.';
    }
    this.onChange?.();
  }

  forecastAssessment(): ForecastAssessment {
    const t = this.state.studyT;
    const cp = this.state.checkpoint;
    const eff = this.state.effectivePlan;
    const noFt02 = cp === 'no-ft02';
    if (noFt02) {
      return {
        stage: 'before-correction',
        oldEstimateMin: 129,
        newEstimateMin: 129,
        deltaMin: 0,
        observationSource: 'Unavailable (FT-02 not launched in this run)',
        observedAt: t,
        roadStatus: 'unconfirmed',
        headline: 'Baseline projection T+2:09 only (no FT-02 spot observation)',
        detail: 'FT-02 never flew here, so no phantom −14 min spot-fire revision or FT-02 battery handoff exists.',
        proposeSplit: false,
        attachToPendingB: false,
        suppressDuplicateProposal: false,
        suppressionReason: 'No FT-02 IR evidence exists in this run.',
        publicMismatchWarning: null,
        pendingOwner: null,
        elapsedAlertActive: false,
      };
    }

    const is115 = t >= 115 - 1e-6;
    const is90 = t >= 90 - 1e-6;
    const is89 = t >= 89 - 1e-6;
    const stage: ForecastAssessment['stage'] = is115 ? 'elapsed-115' : is90 ? 'checkpoint-90' : is89 ? 'revised-89' : 'before-correction';

    let headline = 'Baseline road impact projected at 2 h 09 min (unconfirmed)';
    let detail = 'Upper-canyon egress depends on Encinal Canyon Rd above the hairpin.';
    let proposeSplit = false;
    let attachToPendingB = false;
    let suppressDuplicateProposal = false;
    let suppressionReason: string | null = null;
    let publicMismatchWarning: string | null = null;
    let pendingOwner: string | null = null;

    if (is89) {
      headline = is115
        ? 'Projected cut time elapsed (1 h 55 min) · field status unknown'
        : 'Road impact projected 14 min earlier (2 h 09 min → 1 h 55 min)';
      if (eff.effectiveRoute === 'route-a' && eff.submittedRoute === 'route-b') {
        detail = 'Route A (v1) still active — upper canyon remains exposed. Route B awaits command review; attaching −14 min FT-02 evidence to existing request PKT-PLAN-B.';
        attachToPendingB = true;
        pendingOwner = 'Incident Command';
      } else if (eff.effectiveRoute === 'route-a') {
        detail = 'Upper-canyon Route A (v1) still effective and uses the threatened segment. Review proposed north split (v2) when open.';
        proposeSplit = is90;
        pendingOwner = 'You · Proposal submission';
      } else if (eff.effectiveRoute === 'route-b') {
        detail = 'Upper canyon already routed north via effective Route B. Lower canyon still uses Route A below the hairpin; road status remains unconfirmed.';
        suppressDuplicateProposal = true;
        suppressionReason = 'Upper canyon already routed north under effective Route B — redundant split proposal suppressed.';
        if (eff.publicWordingRoute === 'route-a') {
          publicMismatchWarning = 'Active WEA wording (v1) still directs upper canyon to Route A while command plan B (v2) is effective. Owner: Sheriff / County OES.';
        }
      } else {
        detail = 'Projection changed (−14 min to 1 h 55 min). No active evacuation plan confirmed; exposing evidence and pending request owner without inventing v2.';
        pendingOwner = eff.submittedPacketId ? 'Incident Command (awaiting initial P-1)' : 'No active assignment confirmed';
      }
    }

    return {
      stage,
      oldEstimateMin: 129,
      newEstimateMin: is89 ? 115 : 129,
      deltaMin: is89 ? -14 : 0,
      observationSource: 'FT-02 IR spot-fire pass',
      observedAt: 89,
      roadStatus: 'unconfirmed',
      headline,
      detail,
      proposeSplit,
      attachToPendingB,
      suppressDuplicateProposal,
      suppressionReason,
      publicMismatchWarning,
      pendingOwner,
      elapsedAlertActive: is115,
    };
  }

  private recomputeAttention(t: number, opts: { duringVoiceTx?: boolean; soundEnabled?: boolean; reducedMotion?: boolean; lookupLatencyMs?: number } = {}): void {
    const obligations: ObligationItem[] = [];
    const decisions: AttentionDecision[] = [];
    let optionalUsed = 0;
    const omitted: { eventId: string; reason: string; at: number }[] = [];

    const addEvent = (ev: AttentionEventInput, oblTitle?: string, oblKind: ObligationItem['kind'] = 'decision', oblOwner: ObligationItem['owner'] = 'operator', oblPacketId?: string) => {
      const resolvedDecision = this.state.decisions.some((d) => d.subjectId === ev.subjectId && (d.verb === 'request-coverage' || d.verb === 'send-evidence' || d.verb === 'acknowledge-stage'));
      const obsOpen = !!ev.obligationId && !resolvedDecision && !ev.alreadyAcknowledged;

      const dec = evaluateAttentionPolicy({
        ...ev,
        optionalBudgetUsed: optionalUsed,
        optionalBudgetMax: this.state.optionalBudgetMax,
        duringVoiceTx: opts.duringVoiceTx,
        soundEnabled: opts.soundEnabled,
        reducedMotion: opts.reducedMotion,
        lookupLatencyMs: opts.lookupLatencyMs,
      });
      if (dec.budgetConsumed) optionalUsed++;
      if (dec.suppressedOptionalCue && dec.suppressionReason) omitted.push({ eventId: ev.eventId, reason: dec.suppressionReason, at: t });
      decisions.push(dec);

      if (ev.obligationId && (obsOpen || ev.owner === 'external' || ev.owner === 'supervisor')) {
        if (!obligations.some((o) => o.id === ev.obligationId)) {
          obligations.push({
            id: ev.obligationId,
            title: oblTitle ?? ev.subjectId,
            subjectId: ev.subjectId,
            owner: oblOwner,
            kind: oblKind,
            urgencyClass: ev.priorityClass,
            dueAt: ev.dueAt,
            raisedAt: ev.raisedAt,
            status: resolvedDecision || ev.alreadyAcknowledged ? 'resolved' : 'open',
            reason: dec.reason,
            packetId: oblPacketId,
          });
        }
      }
    };

    if (this.state.checkpoint === 'opening') {
      // 1. Live report alert (persistent in Review & Live until inspected/responded)
      if (t >= 0) {
        addEvent({
          eventId: 'evt-trancas-detect',
          subjectId: 'trancas-detect',
          obligationId: this.state.inReviewContext ? 'obl-live-report' : null,
          source: '911 Caller + S-7 LWIR',
          freshness: 'fresh',
          dependency: 'Unverified heat on Trancas ridge while reviewing AU-2214',
          currentAssignment: this.state.inReviewContext ? 'Reviewing S-04 AU-2214' : 'Canyon Watch live',
          effectOfDelay: 'Far-slope coverage & dispatch update unassessed',
          owner: 'operator',
          supportedAction: 'View live & supervise FT-01',
          mandatoryCritical: true,
          materialChange: true,
          inReviewMode: this.state.inReviewContext,
          priorityClass: 1,
          dueAt: null,
          raisedAt: 0,
        }, 'LIVE · Trancas ridge · Heat reported (S-7 + FT-01 checking)', 'live-alert', 'operator');
      }

      // 2. Coverage choice (far-slope missing view)
      if (t >= 0.3 && this.state.coverage.farSlopeStatus !== 'covered-by-camera' && this.state.coverage.farSlopeStatus !== 'covered-by-aircraft') {
        const covPkt = this.state.packets.find((p) => p.kind === 'coverage-request');
        const isPendingHuman = covPkt && covPkt.status === 'received';
        const isUnknownSend = covPkt && covPkt.status === 'outcome-unknown';
        addEvent({
          eventId: 'evt-cov-farslope',
          subjectId: 'cov-farslope',
          obligationId: 'obl-cov-farslope',
          source: 'Recon · FT-01 FOV',
          freshness: 'fresh',
          dependency: 'Far slope unobserved outside FT-01 view',
          currentAssignment: 'FT-01 on head; FT-02 D-2 standby',
          effectOfDelay: 'Delay leaves far-slope perimeter unobserved',
          owner: isPendingHuman ? 'aviation' : 'operator',
          supportedAction: isUnknownSend ? 'Reconcile PKT-COV-01' : isPendingHuman ? null : 'Request far-slope view',
          mandatoryCritical: false,
          materialChange: !isPendingHuman,
          priorityClass: isUnknownSend ? 2 : 3,
          dueAt: null,
          raisedAt: 0.33,
        },
        isUnknownSend ? 'PKT-COV-01 send status unknown — reconcile' : isPendingHuman ? 'Far-slope view requested · Aviation deciding' : 'Far-slope coverage unobserved — request FT-02?',
        isUnknownSend ? 'decision' : isPendingHuman ? 'external-wait' : 'decision',
        isPendingHuman ? 'external' : 'operator',
        covPkt?.packetId);
      }

      // 3. Corroborating heat dispatch evidence update at 78 s (1.30 min)
      if (t >= 1.30) {
        const dispPkt = this.state.packets.find((p) => p.kind === 'evidence-update' && p.status === 'received' && p.attachments.includes(this.state.variant === 'contrary' ? 'obs-contrary-au2214' : 'obs-ft01-heat'));
        if (!dispPkt) {
          addEvent({
            eventId: 'evt-disp-78s',
            subjectId: 'disp-evidence',
            obligationId: 'obl-disp-evidence',
            source: 'FT-01 IR + S-7',
            freshness: 'fresh',
            dependency: `Dispatch incident ${this.state.dispatch.linkedIncidentId ?? 'unlinked'} needs IR update`,
            currentAssignment: 'Canyon Watch · Coordinator',
            effectOfDelay: 'County Fire Dispatch lacks corroborating IR point & wind',
            owner: 'operator',
            supportedAction: this.state.dispatch.mode === 'ambiguous' ? 'Verify incident C-214 / C-219' : 'Send evidence update',
            mandatoryCritical: false,
            materialChange: true,
            priorityClass: 3,
            dueAt: null,
            raisedAt: 1.30,
          }, this.state.variant === 'contrary' ? 'Contrary AU-2214 report — send linked delta?' : 'Send FT-01 heat evidence update to County Fire?', 'decision', 'operator');
        }
      }
    } else if (this.state.checkpoint === 'collision-6m30') {
      addEvent({
        eventId: 'evt-col-conflict',
        subjectId: 'conflict',
        obligationId: 'obl-col-conflict',
        source: 'S-7/FT-01 vs AU-2214 Registry',
        freshness: 'fresh',
        dependency: '330 m location discrepancy unresolved',
        currentAssignment: 'Canyon Watch',
        effectOfDelay: 'Disputed location before P-1 geofence',
        owner: 'operator',
        supportedAction: 'EO verify or Proceed',
        mandatoryCritical: false,
        materialChange: true,
        alreadyAcknowledged: this.state.collisionPermitFixed,
        priorityClass: 2,
        dueAt: 12.0,
        raisedAt: 4.4,
      }, 'Permit discrepancy AU-2214 (05:30 left)', 'decision', 'operator');
      addEvent({
        eventId: 'evt-col-escalate',
        subjectId: 'escalate',
        obligationId: 'obl-col-escalate',
        source: 'Spread + Dispatch',
        freshness: 'fresh',
        dependency: 'Head ROS 18 m/min exceeds E-32',
        currentAssignment: 'Escalation draft open',
        effectOfDelay: 'DZ-3 arrival slips minute for minute',
        owner: 'operator',
        supportedAction: 'Request Type 3 / Hold',
        mandatoryCritical: false,
        materialChange: true,
        priorityClass: 3,
        dueAt: 14.6,
        raisedAt: 4.6,
      }, 'Escalate to Type 3 mutual aid (08:06 left)', 'decision', 'operator');
      addEvent({
        eventId: 'evt-col-p1',
        subjectId: 'plan-p1',
        obligationId: 'obl-col-p1',
        source: 'Egress ENC-3 delta',
        freshness: 'fresh',
        dependency: '37 Zone 1 homes · 345 Zone 2 homes',
        currentAssignment: 'P-1 proposal waiting',
        effectOfDelay: 'High life-safety population consequence',
        owner: 'operator',
        supportedAction: 'Submit P-1 for command review',
        mandatoryCritical: true,
        materialChange: true,
        priorityClass: 1,
        dueAt: 16.0,
        raisedAt: 6.0,
      }, 'P-1 Evacuation Zone 1 order / Zone 2 warn (09:30 left)', 'decision', 'operator');
    } else if (this.state.checkpoint.startsWith('forecast-') && this.state.checkpoint !== 'no-ft02') {
      const fa = this.forecastAssessment();
      if (t >= 89) {
        addEvent({
          eventId: 'evt-forecast-89',
          subjectId: 'forecast-89',
          obligationId: this.state.t89Acknowledged ? null : 'obl-forecast-89',
          source: 'FT-02 IR Spot Watch',
          freshness: 'fresh',
          dependency: fa.detail,
          currentAssignment: effSummaryLabel(this.state.effectivePlan),
          effectOfDelay: 'Road cut projected 14 min earlier (2:09 -> 1:55)',
          owner: 'operator',
          supportedAction: 'Acknowledge T+89 estimate change',
          mandatoryCritical: true,
          materialChange: true,
          alreadyAcknowledged: this.state.t89Acknowledged,
          priorityClass: 1,
          dueAt: null,
          raisedAt: 89,
        }, 'T+89 Forecast: Road impact 14 min earlier (1 h 55 min)', 'stage-ack', 'operator');
      }
      if (t >= 90 && fa.proposeSplit && !this.state.packets.some((p) => p.kind === 'proposal-submission' && p.version >= 2)) {
        addEvent({
          eventId: 'evt-revision-90',
          subjectId: 'draft-v2',
          obligationId: 'obl-revision-90',
          source: 'Egress',
          freshness: 'fresh',
          dependency: 'Upper canyon Route A still effective across cut',
          currentAssignment: 'Route A (v1) effective',
          effectOfDelay: 'Remaining upper-canyon residents exposed',
          owner: 'operator',
          supportedAction: 'Submit split Route B (v2) for command review',
          mandatoryCritical: false,
          materialChange: true,
          priorityClass: 2,
          dueAt: 107,
          raisedAt: 90,
        }, 'Review P-1 B (v2) split revision', 'decision', 'operator');
      }
      if (t >= 90 && fa.publicMismatchWarning) {
        addEvent({
          eventId: 'evt-public-mismatch',
          subjectId: 'public-mismatch',
          obligationId: 'obl-public-mismatch',
          source: 'Notify / OES',
          freshness: 'fresh',
          dependency: 'Public WEA still cites Route A while Command B is active',
          currentAssignment: 'Route B (v2) effective',
          effectOfDelay: 'Public evacuee wording contradicts plan',
          owner: 'operator',
          supportedAction: 'Flag mismatch to County OES',
          mandatoryCritical: true,
          materialChange: true,
          priorityClass: 1,
          dueAt: null,
          raisedAt: 90,
        }, 'Public WEA wording mismatch (cites Route A while B active)', 'stage-ack', 'operator');
      }
      if (t >= 115) {
        addEvent({
          eventId: 'evt-cut-115',
          subjectId: 'cut-115',
          obligationId: this.state.t115Acknowledged ? null : 'obl-cut-115',
          source: 'Spread model threshold (1 h 55 min)',
          freshness: 'fresh',
          dependency: 'Projected cut time elapsed · ground check still pending',
          currentAssignment: effSummaryLabel(this.state.effectivePlan),
          effectOfDelay: 'Cannot verify road passability without field report',
          owner: 'operator',
          supportedAction: 'Acknowledge elapsed projection (ground check pending)',
          mandatoryCritical: true,
          materialChange: true,
          alreadyAcknowledged: this.state.t115Acknowledged,
          priorityClass: 1,
          dueAt: null,
          raisedAt: 115,
        }, 'T+115 Elapsed projection (ground check pending)', 'stage-ack', 'operator');
      }
    }

    // Order obligations cleanly (M04, §3): 1=mandatory critical, 2=invalid/imminent, 3=owned, 4=info; then earliest dueAt, oldest raisedAt, id
    obligations.sort((a, b) => a.urgencyClass - b.urgencyClass || (a.dueAt ?? 9e9) - (b.dueAt ?? 9e9) || a.raisedAt - b.raisedAt || a.id.localeCompare(b.id));

    this.state.obligations = obligations;
    this.state.attentionLog = decisions;
    this.state.optionalBudgetUsed = optionalUsed;
    this.state.omittedCues = omitted;
    this.state.activity = buildActivitySnapshot(this.state, t);
  }

  /** Personal unresolved obligation badge count: counts ONLY open/blocked personal obligations once (M08). */
  personalBadgeCount(): number {
    return this.state.obligations.filter((o) => o.owner === 'operator' && (o.status === 'open' || o.status === 'blocked')).length;
  }

  exportStudyPackage(): Record<string, unknown> {
    const fa = this.forecastAssessment();
    return {
      schema: 'sentinel.phase5.study/1',
      runId: this.state.runId,
      incidentId: this.state.sitId,
      variant: this.state.variant,
      dispatchMode: this.state.dispatch.mode,
      checkpoint: this.state.checkpoint,
      seat: this.state.assignment.seatLabel,
      studyTimeMin: this.state.studyT,
      // Explicitly omit savedReview.privateNote (privacy isolation — A14!)
      privateNotesExcluded: true,
      observations: this.state.observations.map((o) => ({ id: o.id, source: o.source, observedAt: o.observedAt, receivedAt: o.receivedAt, summary: o.summary, uncertainty: o.uncertainty })),
      missions: this.state.missions,
      coverage: this.state.coverage,
      packets: this.state.packets,
      decisions: this.state.decisions,
      effectivePlan: this.state.effectivePlan,
      forecastAssessment: fa,
      acknowledgements: { t89Acknowledged: this.state.t89Acknowledged, t115Acknowledged: this.state.t115Acknowledged },
      handoff: this.state.handoff,
      personalObligationsOpen: this.personalBadgeCount(),
      omittedOptionalCues: this.state.omittedCues,
    };
  }
}

/** Shared pure TALON attention policy evaluator (5C + M01–M08). */
export function evaluateAttentionPolicy(ev: AttentionEventInput): AttentionDecision {
  if (ev.isHistoricalReplay) {
    return {
      eventId: ev.eventId,
      subjectId: ev.subjectId,
      obligationId: ev.obligationId,
      level: 'silent',
      mandatory: false,
      budgetConsumed: false,
      suppressedOptionalCue: false,
      suppressionReason: 'Historical replay/scrub emits zero live notification cues.',
      emitAudio: false,
      animateSweep: false,
      reason: 'Historical scrub — record updated quietly with zero live cues.',
    };
  }
  if (ev.duplicateOfEventId || ev.supersededByActivePlan || (!ev.materialChange && ev.freshness === 'fresh')) {
    return {
      eventId: ev.eventId,
      subjectId: ev.subjectId,
      obligationId: ev.obligationId,
      level: ev.materialChange ? 'in-place' : 'silent',
      mandatory: false,
      budgetConsumed: false,
      suppressedOptionalCue: false,
      suppressionReason: null,
      emitAudio: false,
      animateSweep: false,
      reason: ev.supersededByActivePlan
        ? `Suppressed prompt: ${ev.currentAssignment} already supersedes this change.`
        : 'Duplicate or routine progress without decision impact — updated quietly in place.',
    };
  }

  // M01: only sweep animation for lookups >= 200 ms with active operator consequence; static for external waits
  const sweep = (ev.lookupLatencyMs ?? 0) >= 200 && ev.owner === 'operator' && ev.materialChange && !ev.reducedMotion;

  if (ev.owner !== 'operator') {
    return {
      eventId: ev.eventId,
      subjectId: ev.subjectId,
      obligationId: ev.obligationId,
      level: 'in-place',
      mandatory: false,
      budgetConsumed: false,
      suppressedOptionalCue: false,
      suppressionReason: null,
      emitAudio: false,
      animateSweep: false,
      reason: `External/supervisor owner (${ev.owner}) — track statically in Activity without personal badge count.`,
    };
  }

  if (ev.mandatoryCritical) {
    return {
      eventId: ev.eventId,
      subjectId: ev.subjectId,
      obligationId: ev.obligationId,
      level: 'interrupt',
      mandatory: true,
      budgetConsumed: false, // Mandatory critical bypasses optional 2-per-10-min budget (M04!)
      suppressedOptionalCue: false,
      suppressionReason: null,
      emitAudio: !!ev.soundEnabled && !ev.duringVoiceTx,
      animateSweep: false,
      reason: `Mandatory life-safety / critical condition (${ev.effectOfDelay}) — bypasses optional interrupt cap.`,
    };
  }

  const budgetUsed = ev.optionalBudgetUsed ?? 0;
  const budgetMax = ev.optionalBudgetMax ?? 2;
  const overBudget = budgetUsed >= budgetMax;
  const wantInterrupt = ev.priorityClass <= 2 || !!ev.inReviewMode;

  if (wantInterrupt && !overBudget) {
    return {
      eventId: ev.eventId,
      subjectId: ev.subjectId,
      obligationId: ev.obligationId,
      level: 'interrupt',
      mandatory: false,
      budgetConsumed: true,
      suppressedOptionalCue: false,
      suppressionReason: null,
      emitAudio: !!ev.soundEnabled && !ev.duringVoiceTx,
      animateSweep: sweep,
      reason: `Bounded optional interruption (${ev.dependency}) — consumed 1/${budgetMax} optional cue slot.`,
    };
  }

  return {
    eventId: ev.eventId,
    subjectId: ev.subjectId,
    obligationId: ev.obligationId,
    level: ev.supportedAction ? 'ask' : 'in-place',
    mandatory: false,
    budgetConsumed: false,
    suppressedOptionalCue: wantInterrupt && overBudget,
    suppressionReason: wantInterrupt && overBudget ? `Optional interruption cap reached (${budgetUsed}/${budgetMax}); demoted to quiet ask while obligation stays visible.` : null,
    emitAudio: false,
    animateSweep: sweep,
    reason: wantInterrupt && overBudget
      ? `Demoted by optional budget (${budgetUsed}/${budgetMax}) — item remains visible in queue without cue.`
      : `Operator decision open (${ev.dependency}) — quiet ask without interrupting focused task.`,
  };
}

function buildInitialObservations(checkpoint: StudyCheckpoint, variant: StudyVariant): ObservationRecord[] {
  const obs: ObservationRecord[] = [
    {
      id: 'obs-s7-0',
      incidentId: 'study-90s',
      subjectId: 'trancas-detect',
      source: '911 Caller + S-7 LWIR Mast',
      originalSource: 'ALERTCalifornia S-7 Mast (03:47:00 PST)',
      observedAt: 0,
      receivedAt: 0.02,
      locationLabel: 'Trancas Ridge (1,211 m to nearest structure)',
      precision: '71% flame signature · sector bearing only',
      modality: 'thermal-mast',
      reliability: variant === 'unavailable' ? 'degraded' : 'unverified',
      summary: '911 caller + S-7 mast thermal anomaly. Below auto-confirm confidence; extent unknown.',
      uncertainty: 'No visual/aerial frame yet; 1,211 m from nearest structure.',
    },
  ];
  if (checkpoint.startsWith('forecast-') && checkpoint !== 'no-ft02') {
    obs.push({
      id: 'obs-ft02-89',
      incidentId: 'study-90s',
      subjectId: 'forecast-89',
      source: 'FT-02 IR Spot Watch',
      observedAt: 89,
      receivedAt: 89.05,
      locationLabel: 'South spot fire ahead of main head (760 °C)',
      precision: '±15 m GPS',
      modality: 'aircraft-ir',
      reliability: 'reliable',
      summary: 'FT-02 IR found spot fire ahead of head; spread model cut estimate shifts 2:09 -> 1:55 (-14 min).',
      uncertainty: 'Road closure remains unconfirmed on the ground.',
    });
  }
  return obs;
}

function buildInitialCoverage(checkpoint: StudyCheckpoint, variant: StudyVariant): CoverageRecord {
  return {
    id: 'cov-farslope',
    incidentId: 'study-90s',
    objective: 'Second aerial view of Trancas far slope',
    area: 'Trancas Ridge far slope',
    needed: checkpoint === 'opening' && variant !== 'covered',
    farSlopeFactSupported: variant !== 'contrary' || true,
    farSlopeStatus: variant === 'unavailable' ? 'unavailable' : 'unobserved',
    priorAssignment: 'FT-01 Canyon sweep (Sectors 1–6 paused at T+0:03)',
    displacedWork: 'Canceling standby FT-02 uses D-2 district standby; Sectors 1–6 remain uncovered.',
    candidateAsset: variant === 'unavailable' ? null : 'FT-02 (Dock D-2)',
    candidateTradeoff: 'Uses district standby aircraft; canyon sweep remains paused.',
    owner: 'Aviation Desk',
    latestViewSource: null,
    latestViewAt: null,
    usableImage: false,
    nextCheckAt: null,
    nextCheckTrigger: null,
    unavailableReason: variant === 'unavailable' ? 'FT-02 unavailable (maintenance interlock).' : null,
    fallbackContact: 'Aviation Desk · A/G-1 (168.550 MHz)',
  };
}

function buildInitialMissions(checkpoint: StudyCheckpoint, variant: StudyVariant): MissionRecord[] {
  const list: MissionRecord[] = [
    {
      missionId: 'MSN-FT01',
      incidentId: 'study-90s',
      assetId: 'FT-01',
      standingRule: 'SO-2 v2.1 (TRANCAS-2 pre-cleared)',
      validConditions: variant !== 'unavailable',
      executor: 'Aviation Desk · Pilot on Duty',
      divertedAt: 0.05,
      arrivedAt: checkpoint === 'opening' ? null : 1.06,
      usableImageAt: checkpoint === 'opening' ? null : 1.30,
      status: checkpoint === 'opening' ? 'retasked' : 'usable-frame',
      displacedWork: 'Canyon sweep (Sectors 1–6 paused at T+0:03)',
      replacementStatus: 'Replacement coverage unknown',
      lastReliableEvidence: 'S-7 mast bearing (T+0:00)',
      contact: 'Aviation Desk · A/G-1 (168.550 MHz)',
    },
  ];
  if (checkpoint.startsWith('forecast-') && checkpoint !== 'no-ft02') {
    list.push({
      missionId: 'MSN-FT02',
      incidentId: 'study-90s',
      assetId: 'FT-02',
      standingRule: null,
      validConditions: true,
      executor: 'Aviation Desk · Accepted earlier task',
      divertedAt: 1.5,
      arrivedAt: 4.5,
      usableImageAt: 89,
      status: 'usable-frame',
      displacedWork: 'District standby consumed',
      replacementStatus: 'None assigned',
      lastReliableEvidence: 'FT-02 IR spot fire pass (T+89)',
      contact: 'Aviation Desk · A/G-1 (168.550 MHz)',
    });
  }
  return list;
}

function buildInitialDispatch(mode: DispatchLinkMode): DispatchRelationship {
  if (mode === 'ambiguous') {
    return {
      incidentId: 'study-90s',
      mode,
      linkedIncidentId: null,
      linkedTitle: 'Two plausible CAD candidates — unmerged',
      candidates: [
        { id: 'C-214', label: 'C-214 · Trancas Ridge Brush', distanceNote: 'Match: 80 m from S-7 point · 03:47 PST' },
        { id: 'C-219', label: 'C-219 · Decker Canyon Brush', distanceNote: '1.9 km WNW · 03:44 PST (different sector)' },
      ],
      recipient: 'County Fire Dispatch · CAD Desk',
      lastSyncAt: null,
      statusLabel: 'Ambiguous match (C-214 vs C-219)',
      unresolvedReason: 'Two plausible incidents within 2 km; verify target ID before automated sync. Manual urgent contact remains open.',
      manualContact: 'County Fire Dispatch · CMD-1 / 151.220 MHz',
    };
  }
  if (mode === 'unavailable') {
    return {
      incidentId: 'study-90s',
      mode,
      linkedIncidentId: null,
      linkedTitle: 'County CAD lookup offline',
      candidates: [],
      recipient: 'County Fire Dispatch · Manual Channel',
      lastSyncAt: null,
      statusLabel: 'CAD link unavailable · manual contact active',
      unresolvedReason: 'Automated CAD lookup timed out; last sync N/A. Urgent voice/manual evidence contact remains permitted.',
      manualContact: 'County Fire Dispatch · CMD-1 / 151.220 MHz',
    };
  }
  if (mode === 'verified-new') {
    return {
      incidentId: 'study-90s',
      mode,
      linkedIncidentId: 'NEW-215',
      linkedTitle: 'Verified new report · Trancas Ridge (no prior CAD ID)',
      candidates: [{ id: 'NEW-215', label: 'NEW-215 · Initial report packet', distanceNote: 'Verified S-7 + 911 caller' }],
      recipient: 'County Fire Dispatch · CAD Intake',
      lastSyncAt: 0,
      statusLabel: 'New verified report prepared',
      unresolvedReason: null,
      manualContact: 'County Fire Dispatch · CMD-1 / 151.220 MHz',
    };
  }
  return {
    incidentId: 'study-90s',
    mode: 'linked',
    linkedIncidentId: 'C-214',
    linkedTitle: 'County Fire Dispatch · Incident C-214 (Trancas Ridge Brush)',
    candidates: [{ id: 'C-214', label: 'C-214 · Trancas Ridge Brush', distanceNote: 'Authoritative link · 03:47 PST' }],
    recipient: 'County Fire Dispatch · C-214',
    lastSyncAt: 0,
    statusLabel: 'Linked · C-214 (fictional study reference)',
    unresolvedReason: null,
    manualContact: 'County Fire Dispatch · CMD-1 / 151.220 MHz',
  };
}

function buildEffectivePlan(checkpoint: StudyCheckpoint): EffectivePlanState {
  if (checkpoint === 'forecast-a') {
    return {
      effectiveRoute: 'route-a',
      effectiveVersion: 1,
      effectiveAt: 7.0,
      effectiveAuthority: 'Incident Command',
      submittedRoute: null,
      submittedVersion: null,
      submittedPacketId: null,
      publicWordingRoute: 'route-a',
      publicWordingVersion: 1,
      publicChannels: [{ channel: 'WEA / Reverse-911', status: 'issued', issuedAt: 7.2 }],
      deliveryKnown: false,
    };
  }
  if (checkpoint === 'forecast-ab') {
    return {
      effectiveRoute: 'route-a',
      effectiveVersion: 1,
      effectiveAt: 7.0,
      effectiveAuthority: 'Incident Command',
      submittedRoute: 'route-b',
      submittedVersion: 2,
      submittedPacketId: 'PKT-PLAN-B-v2',
      publicWordingRoute: 'route-a',
      publicWordingVersion: 1,
      publicChannels: [{ channel: 'WEA / Reverse-911', status: 'issued', issuedAt: 7.2 }],
      deliveryKnown: false,
    };
  }
  if (checkpoint === 'forecast-b') {
    return {
      effectiveRoute: 'route-b',
      effectiveVersion: 1,
      effectiveAt: 7.0,
      effectiveAuthority: 'Incident Command',
      submittedRoute: null,
      submittedVersion: null,
      submittedPacketId: null,
      publicWordingRoute: 'route-a', // Intentional A11 older public wording mismatch!
      publicWordingVersion: 1,
      publicChannels: [{ channel: 'WEA / Reverse-911', status: 'mismatch', issuedAt: 7.2 }],
      deliveryKnown: false,
    };
  }
  return {
    effectiveRoute: null,
    effectiveVersion: 0,
    effectiveAt: null,
    effectiveAuthority: null,
    submittedRoute: checkpoint === 'forecast-none' ? 'route-a' : null,
    submittedVersion: checkpoint === 'forecast-none' ? 1 : null,
    submittedPacketId: checkpoint === 'forecast-none' ? 'PKT-PLAN-A-v1' : null,
    publicWordingRoute: null,
    publicWordingVersion: null,
    publicChannels: [{ channel: 'WEA / Reverse-911', status: 'not-issued', issuedAt: null }],
    deliveryKnown: false,
  };
}

function buildInitialPackets(checkpoint: StudyCheckpoint): VersionedPacket[] {
  if (checkpoint === 'forecast-ab') {
    return [
      {
        packetId: 'PKT-PLAN-B-v2',
        attemptToken: 'seed-plan-b-v2',
        kind: 'proposal-submission',
        version: 2,
        incidentId: 'study-90s',
        subjectId: 'plan-p1',
        recipient: 'Incident Command · Review',
        objective: 'Split upper canyon north via Route B',
        locationLabel: 'Zone 1 Upper Canyon',
        attachments: ['enc-3-diff'],
        evidenceSummary: 'Route B split awaiting Command decision while Route A (v1) remains effective.',
        observedEvidenceAt: 85,
        status: 'received',
        createdAt: 85,
        sentAt: 85,
        receiptAt: 85.1,
        partnerDecisionAt: null,
        partnerDecisionNote: 'Received by Incident Command — decision pending.',
        effectiveAt: null,
        excludedPrivateNoteCount: 0,
      },
    ];
  }
  return [];
}

function buildInitialActivity(): ActivityItem[] {
  return [
    { specialist: 'recon', label: 'Recon', status: 'working', task: 'Tracking S-7 & MSN-FT01', evidence: 'S-7 71% IR', owner: 'Aviation Desk (FT-01)', dependency: 'Awaiting FT-01 frame', elapsedLabel: '00:03', policyReason: 'Standing SO-2 watch' },
    { specialist: 'spread', label: 'Spread', status: 'quiet', task: 'Standby · no fire perimeter', evidence: 'ENC-3 baseline', owner: 'Spread model', dependency: 'Requires confirmed perimeter', elapsedLabel: '–', policyReason: 'No invented perimeter from point' },
    { specialist: 'egress', label: 'Egress', status: 'quiet', task: 'ENC-3 prepared', evidence: '0 evac orders', owner: 'Coordinator / Command', dependency: 'Assessment pending', elapsedLabel: '–', policyReason: 'Quiet while watch only' },
    { specialist: 'dispatch', label: 'Dispatch', status: 'quiet', task: 'CAD link check', evidence: 'C-214', owner: 'County Fire Dispatch', dependency: 'Evidence check', elapsedLabel: '–', policyReason: 'Background verification' },
    { specialist: 'notify', label: 'Notify', status: 'quiet', task: 'No packet sent', evidence: 'Draft excluded', owner: 'Coordinator', dependency: 'Coordinator review', elapsedLabel: '–', policyReason: 'Nothing sent without review' },
  ];
}

function buildActivitySnapshot(s: StudySessionState, t: number): ActivityItem[] {
  const m1 = s.missions.find((m) => m.missionId === 'MSN-FT01');
  const covPkt = s.packets.find((p) => p.kind === 'coverage-request');
  const dispPkt = s.packets.filter((p) => p.kind === 'evidence-update').slice(-1)[0];
  const fa = s.checkpoint.startsWith('forecast-') ? null : null;
  void fa;

  return [
    {
      specialist: 'recon',
      label: 'Recon',
      status: m1?.status === 'lost-link' ? 'blocked' : covPkt?.status === 'received' ? 'waiting-human' : m1?.status === 'usable-frame' ? 'done' : 'working',
      task: s.coverage.farSlopeStatus === 'covered-by-camera'
        ? 'CAM-TRANCAS-W far-slope frame ready'
        : covPkt?.status === 'received'
          ? `Aviation reviewing · ${covPkt.packetId}`
          : (m1?.lastReliableEvidence ?? 'FT-01 SO-2 task'),
      evidence: m1?.lastReliableEvidence ?? 'S-7 mast',
      owner: covPkt?.status === 'received' ? 'Aviation Desk' : 'Aviation Desk (FT-01)',
      dependency: s.coverage.farSlopeStatus === 'unavailable' ? (s.coverage.unavailableReason ?? 'Aircraft unavailable') : covPkt?.status === 'received' ? `Sent ${fmtStudyMinSec(covPkt.sentAt ?? t)}` : s.coverage.displacedWork,
      elapsedLabel: fmtStudyMinSec(t),
      policyReason: s.talonOffline ? 'TALON offline — raw mission & source record only' : 'Recon tracks FT-01 without claiming confirmation',
    },
    {
      specialist: 'spread',
      label: 'Spread',
      status: t >= 89 && s.checkpoint !== 'no-ft02' ? 'done' : 'quiet',
      task: t >= 89 && s.checkpoint !== 'no-ft02' ? 'Updated cut estimate: 2:09 → 1:55 (−14 min)' : 'No spread projection during initial verification',
      evidence: t >= 89 && s.checkpoint !== 'no-ft02' ? 'FT-02 IR 760 °C spot' : 'RAWS ENE 14 G24',
      owner: 'Spread capability',
      dependency: t >= 89 ? 'Field road status unknown' : 'Confirmed perimeter required',
      elapsedLabel: fmtStudyMinSec(t),
      policyReason: 'Separates modeled cut time from field closure',
    },
    {
      specialist: 'egress',
      label: 'Egress',
      status: s.effectivePlan.submittedPacketId ? 'waiting-human' : 'quiet',
      task: effSummaryLabel(s.effectivePlan),
      evidence: s.effectivePlan.effectiveRoute ? `In force: ${s.effectivePlan.effectiveRoute.toUpperCase()} v${s.effectivePlan.effectiveVersion}` : 'No effective evacuation plan',
      owner: s.effectivePlan.submittedPacketId ? 'Incident Command' : 'Command / Coordinator',
      dependency: s.effectivePlan.submittedPacketId ? `Pending ${s.effectivePlan.submittedPacketId}` : 'Prepared baseline ENC-3',
      elapsedLabel: fmtStudyMinSec(t),
      policyReason: 'Distinguishes selection, submission & effective version',
    },
    {
      specialist: 'dispatch',
      label: 'Dispatch',
      status: s.dispatch.mode === 'ambiguous' || s.dispatch.mode === 'unavailable' ? 'blocked' : 'done',
      task: s.dispatch.statusLabel,
      evidence: s.dispatch.linkedIncidentId ?? 'Unlinked',
      owner: s.dispatch.recipient,
      dependency: s.dispatch.unresolvedReason ?? 'Authoritative link active',
      elapsedLabel: fmtStudyMinSec(t),
      policyReason: 'Never merges ambiguous incidents automatically',
    },
    {
      specialist: 'notify',
      label: 'Notify',
      status: dispPkt?.status === 'outcome-unknown' ? 'blocked' : dispPkt ? 'done' : 'quiet',
      task: dispPkt ? `${dispPkt.packetId} (v${dispPkt.version}) · ${dispPkt.status}` : 'No dispatch packet sent yet',
      evidence: dispPkt ? dispPkt.evidenceSummary : 'Private review notes never included',
      owner: dispPkt?.recipient ?? s.dispatch.recipient,
      dependency: dispPkt?.partnerDecisionNote ?? 'Ready for reviewed evidence update',
      elapsedLabel: fmtStudyMinSec(t),
      policyReason: 'One immutable packet ID per revision',
    },
  ];
}

function effSummaryLabel(eff: EffectivePlanState): string {
  const act = eff.effectiveRoute ? `${eff.effectiveRoute.toUpperCase()} v${eff.effectiveVersion} active` : 'No active plan';
  const sub = eff.submittedPacketId ? ` · ${eff.submittedPacketId} pending` : '';
  return `${act}${sub}`;
}

export function fmtStudyMinSec(tMin: number): string {
  const s = Math.max(0, Math.round(tMin * 60));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}
