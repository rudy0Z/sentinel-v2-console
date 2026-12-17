/**
 * phase5StudyViews.ts: Clean, semantic UI renderers for the Phase 5 Study
 * reusing existing Sentinel console tokens, `.card`, `.gate`, `.opt`, `.chip`,
 * `.dot`, and `.basis` classes with zero visual redesign.
 */
import { fmtStudyMinSec, evaluateActionEligibility, type StudyCheckpoint, type StudySession } from './phase5Study.js';

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const STUDY_CATALOG: Array<{ id: string; checkpoint: StudyCheckpoint; sid: string; name: string; sub: string; params: string }> = [
  { id: 'study-90s', checkpoint: 'opening', sid: 'P5-90S', name: 'Trancas 90s Study · Primary Opening', sub: 'AU-2214 Review -> LIVE alert -> SO-2 -> FT-02 coverage -> C-214 packet -> Return', params: 'situation=study-90s' },
  { id: 'study-col', checkpoint: 'collision-6m30', sid: 'P5-COL', name: 'T+06:30 Collision · 3 Open Obligations', sub: 'Permit discrepancy (5:30) + Escalation (8:06) + P-1 (9:30) & invalidation test', params: 'situation=study-90s&checkpoint=collision-6m30' },
  { id: 'study-fa', checkpoint: 'forecast-a', sid: 'P5-F1A', name: 'T+89/90 Forecast · Route A Effective', sub: 'FT-02 -14 min (2:09 -> 1:55) warns A & proposes split B v2', params: 'situation=study-90s&checkpoint=forecast-a' },
  { id: 'study-fab', checkpoint: 'forecast-ab', sid: 'P5-FAB', name: 'T+89/90 Forecast · A Active, B Submitted', sub: 'Keeps A exposure + attaches -14 min evidence to pending PKT-PLAN-B-v2', params: 'situation=study-90s&checkpoint=forecast-ab' },
  { id: 'study-fb', checkpoint: 'forecast-b', sid: 'P5-F1B', name: 'T+89/90 Forecast · Route B Effective', sub: 'Suppresses redundant split + checks lower canyon & older WEA wording', params: 'situation=study-90s&checkpoint=forecast-b' },
  { id: 'study-f0', checkpoint: 'forecast-none', sid: 'P5-F0', name: 'T+89/90 Forecast · No Effective Plan', sub: 'Surfaces -14 min evidence & pending owner without inventing v2', params: 'situation=study-90s&checkpoint=forecast-none' },
  { id: 'study-noft02', checkpoint: 'no-ft02', sid: 'P5-NF2', name: 'No FT-02 Launched · Honest Null Check', sub: 'Proves zero phantom FT-02 track, handoff, or dependent forecast', params: 'situation=study-90s&checkpoint=no-ft02' },
];

export function studyMilestoneKey(session: StudySession): string {
  const s = session.state;
  const t = s.studyT;
  const stage = t >= 115 - 1e-6 ? '115m' : t >= 90 - 1e-6 ? '90m' : t >= 89 - 1e-6 ? '89m' : t >= 1.5 - 1e-6 ? '90s' : t >= 1.3 - 1e-6 ? '78s' : t >= 1.06 - 1e-6 ? '64s' : '0s';
  return `${s.checkpoint}:${s.variant}:${s.dispatch.mode}:${s.inReviewContext ? 'rev' : 'live'}:${stage}:${s.missions.map((m) => m.status).join(',')}:${s.coverage.farSlopeStatus}:${s.packets.map((p) => `${p.packetId}=${p.status}:${p.evidenceSummary.length}`).join(',')}:${s.assignment.permissionState}:${s.talonOffline}:${s.t89Acknowledged}:${s.t115Acknowledged}:${s.handoff.status}:${s.effectivePlan.effectiveRoute ?? 'none'}:${s.effectivePlan.effectiveVersion}:${s.effectivePlan.submittedPacketId ?? ''}:${s.lastActionFeedback?.reason ?? ''}`;
}

export function renderStudyReviewCardHtml(session: StudySession): string {
  const s = session.state;
  return `<article class="card study-review-card" aria-live="polite">
    <div class="meta"><i class="dot working"></i><span class="caps">Review · S-04 AU-2214 · Simulated Exercise</span><span class="grow"></span><span class="chip">Playhead ${fmtStudyMinSec(s.savedReview.playheadT)}</span></div>
    <h2>Permitted Burn AU-2214 · Historical Inspection</h2>
    <p class="study-muted">Live incident work on Trancas Ridge (<b>T+<span data-study-clock="live">${fmtStudyMinSec(s.studyT)}</span></b>) runs independently without moving your playhead, map view, or note.</p>
    <label class="study-note-label caps" for="studyPrivateNote">Private review note (not shared or exported)</label>
    <textarea id="studyPrivateNote" class="study-note-input" rows="3" aria-label="Private review note">${esc(s.savedReview.privateNote)}</textarea>
    <div class="row study-actions">
      <button type="button" class="btn sm primary" data-act="study-view-live">View live (<span data-study-clock="live">${fmtStudyMinSec(s.studyT)}</span>)</button>
      <span class="caps study-hint">Live shortcuts blocked in Review</span>
    </div>
  </article>`;
}

export function renderStudyUrgentStripHtml(session: StudySession, activeEditingOrTx: boolean): string {
  const s = session.state;
  if (s.inReviewContext) {
    const m1 = s.missions.find((m) => m.missionId === 'MSN-FT01');
    return `<div class="ustrip-alert" role="alert"><i class="dot critical"></i><div class="ustrip-msg"><b>LIVE · Trancas ridge · Heat reported (<span data-study-clock="live">${fmtStudyMinSec(s.studyT)}</span>)</b><small>911 + S-7 thermal (71%) · ${esc(m1?.lastReliableEvidence ?? 'FT-01 SO-2 checking')}</small></div><button type="button" class="btn sm primary" data-act="study-view-live">View live</button></div>`;
  }
  const fa = s.checkpoint.startsWith('forecast-') && s.checkpoint !== 'no-ft02' ? session.forecastAssessment() : null;
  if (fa && fa.elapsedAlertActive && !s.t115Acknowledged) {
    return `<div class="ustrip-alert" role="alert"><i class="dot critical"></i><div class="ustrip-msg"><b>T+115 Cut Forecast Elapsed · Ground Check Pending</b><small>Field closure unconfirmed · ${activeEditingOrTx ? 'Draft & TX channel untouched' : 'Independent of T+89 ack'}</small></div><button type="button" class="btn sm primary" data-act="study-ack-115">Acknowledge T+115</button></div>`;
  }
  if (fa && (fa.stage === 'revised-89' || fa.stage === 'checkpoint-90') && !s.t89Acknowledged) {
    return `<div class="ustrip-alert" role="alert"><i class="dot critical"></i><div class="ustrip-msg"><b>URGENT · Road impact projected 14 min earlier (1 h 55 min)</b><small>FT-02 IR pass · ${activeEditingOrTx ? 'Draft/TX preserved · no key rebind' : 'Road status unconfirmed'}</small></div><button type="button" class="btn sm primary" data-act="study-ack-89">Acknowledge −14m</button></div>`;
  }
  const badge = session.personalBadgeCount();
  if (badge > 1 || (s.sinceLeftDeltas.length > 0 && activeEditingOrTx)) {
    const top = s.obligations[0];
    return `<div class="ustrip-queue"><div class="ustrip-qhead"><span class="caps">Personal Obligations · ${badge}</span><span class="caps">${esc(s.assignment.seatLabel.split('·')[0].trim())}</span></div>${top ? `<div class="ustrip-gate"><i class="dot needs"></i><div class="ustrip-msg"><b>${esc(top.title)}</b><small>${esc(top.reason)}</small></div></div>` : ''}</div>`;
  }
  return '';
}

export function renderStudyCardsHtml(session: StudySession): string {
  const s = session.state;
  if (s.inReviewContext) return renderStudyReviewCardHtml(session);

  const wallSec = Math.max(0, Math.round((Date.now() - s.wallBootMs) / 1000));
  const wallStr = `${String(Math.floor(wallSec / 60)).padStart(2, '0')}:${String(wallSec % 60).padStart(2, '0')}`;
  const effLabel = s.effectivePlan.effectiveRoute
    ? `${s.effectivePlan.effectiveRoute.toUpperCase()} v${s.effectivePlan.effectiveVersion} EFFECTIVE`
    : s.effectivePlan.submittedPacketId
      ? `${s.effectivePlan.submittedPacketId} PENDING CMD`
      : 'No active evac order';

  const offlineBanner = s.talonOffline
    ? `<div class="study-banner warn"><i class="dot needs"></i><div><b>TALON reasoning offline (manual mode)</b><small>Raw sources, assignment permissions, and manual dispatch/aviation contacts remain active.</small></div></div>`
    : '';

  const feedbackBanner = s.lastActionFeedback
    ? `<div class="study-banner ${s.lastActionFeedback.blocked ? 'critical' : 'ok'}" role="status"><i class="dot ${s.lastActionFeedback.blocked ? 'critical' : 'done'}"></i><div><b>${esc(s.lastActionFeedback.reason)}</b>${s.lastActionFeedback.recoveryAction ? ` <span class="caps">Fallback: ${esc(s.lastActionFeedback.recoveryAction)}</span>` : ''}</div></div>`
    : '';

  const sinceBanner = s.sinceLeftDeltas.length
    ? `<div class="study-banner"><i class="dot working"></i><div><b>Since the report</b><small>${s.sinceLeftDeltas.map(esc).join(' · ')}</small></div></div>`
    : '';

  const headerCard = `<article class="card study-header-card">
    <div class="meta"><i class="dot working"></i><span class="caps">PHASE 5 STUDY · SIMULATED COORDINATION</span><span class="grow"></span><span class="chip" title="Effective plan state (separate from submission)">${esc(effLabel)}</span></div>
    <div class="study-clocks">
      <span><small class="caps">Study clock</small> <b data-study-clock="live">${fmtStudyMinSec(s.studyT)}</b></span>
      <span><small class="caps">Wall elapsed</small> <b data-study-clock="wall">${wallStr}</b></span>
      <span><small class="caps">Permission</small> <b class="${s.assignment.permissionState === 'active' ? '' : 'study-err'}">${esc(s.assignment.permissionState)}</b></span>
    </div>
    <div class="row study-toolbar">
      <button type="button" class="btn sm ghost" data-act="pop" data-pop="study-role">Inspect assignment &amp; handoff</button>
      ${s.checkpoint === 'opening' ? `<button type="button" class="btn sm ghost" data-act="study-return-review">Return to AU-2214</button>` : ''}
      <button type="button" class="btn sm ghost" data-act="study-toggle-offline">${s.talonOffline ? 'Restore TALON' : 'Simulate TALON offline'}</button>
    </div>
  </article>`;

  if (s.checkpoint === 'collision-6m30') {
    return `${headerCard}${offlineBanner}${feedbackBanner}${renderCollisionCards(session)}`;
  }
  if (s.checkpoint.startsWith('forecast-') || s.checkpoint === 'no-ft02') {
    return `${headerCard}${offlineBanner}${feedbackBanner}${renderForecastCards(session)}`;
  }

  return `${headerCard}${offlineBanner}${sinceBanner}${feedbackBanner}${renderOpeningCards(session)}`;
}

function renderOpeningCards(session: StudySession): string {
  const s = session.state;
  const m1 = s.missions.find((m) => m.missionId === 'MSN-FT01')!;
  const m2 = s.missions.find((m) => m.missionId === 'MSN-FT02');
  const covPkt = s.packets.find((p) => p.kind === 'coverage-request');
  const dispPkts = s.packets.filter((p) => p.kind === 'evidence-update');
  const latestDisp = dispPkts[dispPkts.length - 1];
  const covCheck = evaluateActionEligibility(s, 'request-coverage');
  const dispCheck = evaluateActionEligibility(s, 'send-evidence', { targetIncidentId: s.dispatch.linkedIncidentId ?? 'NEW-RPT', expectedRecipient: s.dispatch.recipient });
  const tSec = Math.round(s.studyT * 60);

  const missionCard = `<article class="card">
    <div class="meta"><i class="dot ${m1.status === 'lost-link' ? 'critical' : m1.status === 'usable-frame' ? 'done' : 'working'}"></i><span class="caps">${esc(m1.missionId)} · ${esc(m1.standingRule ?? 'Mission')}</span><span class="grow"></span><span class="chip">${esc(m1.status)}</span></div>
    <h2>Trancas Ridge · Caller + S-7 (${s.studyT >= 1.3 ? 'Heat corroborated · extent unknown' : m1.status === 'on-scene' ? 'On scene · awaiting image' : 'Verification underway'})</h2>
    <div class="study-kv">
      <span><small class="caps">Paused sweep</small> ${esc(m1.displacedWork)} (${esc(m1.replacementStatus)})</span>
      <span><small class="caps">Latest frame</small> ${esc(m1.lastReliableEvidence)}</span>
      <span><small class="caps">Flight owner</small> ${esc(m1.executor)} · ${esc(m1.contact)}</span>
    </div>
  </article>`;

  const covDisabled = !covCheck.allowed || s.coverage.farSlopeStatus === 'covered-by-camera' || s.coverage.farSlopeStatus === 'unavailable';
  const covCard = `<article class="card ${s.coverage.farSlopeStatus === 'unavailable' ? 'critical' : 'needs'}">
    <div class="meta"><i class="dot ${s.coverage.farSlopeStatus === 'covered-by-camera' ? 'done' : s.coverage.farSlopeStatus === 'unavailable' ? 'critical' : 'needs'}"></i><span class="caps">Coverage Review · Far Slope</span><span class="grow"></span><span class="chip">${esc(s.coverage.farSlopeStatus)}</span></div>
    <h2>${s.coverage.farSlopeStatus === 'covered-by-camera' ? 'Far slope covered by CAM-TRANCAS-W' : s.coverage.farSlopeStatus === 'unavailable' ? 'Far-slope aerial coverage unavailable' : 'Request far-slope second view?'}</h2>
    <p>${s.coverage.farSlopeStatus === 'covered-by-camera'
      ? `Linked fixed camera CAM-TRANCAS-W supplied fresh far-slope view at ${fmtStudyMinSec(s.coverage.latestViewAt ?? s.studyT)}. Redundant second-aircraft ask suppressed; Sectors 1–6 stay paused.`
      : s.coverage.farSlopeStatus === 'unavailable'
        ? `${esc(s.coverage.unavailableReason ?? 'Aircraft unavailable.')} Last reliable evidence retained; use manual dispatch/ground channels.`
        : s.coverage.farSlopeFactSupported
          ? `Far slope outside FT-01 current field of view. Candidate: ${esc(s.coverage.candidateAsset ?? 'None')} (${esc(s.coverage.candidateTradeoff)}). Request goes to Aviation Desk; no flight moves automatically.`
          : 'Far slope coverage unknown — inspect current sources.'}</p>
    ${covPkt ? `<div class="study-packet"><b>${esc(covPkt.packetId)} (v${covPkt.version})</b> · <span class="caps">${esc(covPkt.status)}</span>${covPkt.receiptAt !== null ? ` · received ${fmtStudyMinSec(covPkt.receiptAt)}` : ' · receipt missing'}<small>${esc(covPkt.partnerDecisionNote ?? '')}</small></div>` : ''}
    ${m2 && m2.status === 'enroute' ? `<div class="study-banner ok"><i class="dot working"></i><div><b>${esc(m2.assetId)} airborne</b><small>${esc(m2.lastReliableEvidence)}</small></div></div>` : ''}
    ${!covCheck.allowed ? `<div class="study-err-box">${esc(covCheck.reason)}</div>` : ''}
    <div class="opts">
      ${covPkt?.status === 'outcome-unknown'
        ? `<button type="button" class="opt study-opt" data-act="study-reconcile-cov"><kbd>1</kbd><span><b>Reconcile ${esc(covPkt.packetId)}</b><small>Verify whether Aviation received original request (no duplicate send)</small></span></button>`
        : !covPkt
          ? `<button type="button" class="opt study-opt" data-act="study-req-cov" ${covDisabled ? 'disabled' : ''}><kbd>1</kbd><span><b>Request far-slope view</b><small>To Aviation Desk · ${esc(s.coverage.candidateAsset ?? 'Unavailable')}</small></span></button>`
          : ''}
      <button type="button" class="opt study-opt" data-act="study-keep-watch"><kbd>2</kbd><span><b>Keep current watch</b><small>Next check on first usable frame or T+03:00</small></span></button>
      ${s.variant === 'launched' && covPkt && covPkt.status === 'received'
        ? `<button type="button" class="btn sm ghost" data-act="study-sim-av-launch">Record Aviation Accept &amp; FT-02 Launch</button>`
        : ''}
    </div>
  </article>`;

  const dispCard = `<article class="card">
    <div class="meta"><i class="dot ${s.dispatch.mode === 'ambiguous' || s.dispatch.mode === 'unavailable' ? 'needs' : latestDisp ? 'done' : 'working'}"></i><span class="caps">Dispatch Relationship · ${esc(s.dispatch.mode)}</span><span class="grow"></span><span class="chip">${esc(s.dispatch.linkedIncidentId ?? 'Unlinked')}</span></div>
    <h2>${tSec >= 78 ? 'FT-01 &amp; S-7 heat corroboration · share update?' : 'Dispatch incident check'}</h2>
    <p>${esc(s.dispatch.statusLabel)}${s.dispatch.unresolvedReason ? ` — ${esc(s.dispatch.unresolvedReason)}` : ''}</p>
    ${s.dispatch.mode === 'ambiguous' ? `<div class="row study-actions">${s.dispatch.candidates.map((c) => `<button type="button" class="btn sm" data-act="study-verify-cad" data-id="${esc(c.id)}" data-label="${esc(c.label)}">Link ${esc(c.id)}</button>`).join('')}</div>` : ''}
    ${latestDisp ? `<div class="study-packet"><b>${esc(latestDisp.packetId)} (v${latestDisp.version})</b> · <span class="caps">${esc(latestDisp.status)}</span><small>${esc(latestDisp.evidenceSummary)}</small></div>` : ''}
    ${!dispCheck.allowed ? `<div class="study-err-box">${esc(dispCheck.reason)}</div>` : ''}
    <div class="row study-actions">
      <button type="button" class="btn sm primary" data-act="study-send-disp" ${dispCheck.allowed ? '' : 'disabled'}>${latestDisp ? 'Check / Send delta update' : 'Send evidence update'}</button>
      <button type="button" class="btn sm ghost" data-act="study-manual-disp">Manual contact (${esc(s.dispatch.manualContact.split('·')[1]?.trim() ?? 'Radio')})</button>
    </div>
  </article>`;

  const checkpoint90Card = s.studyT >= 1.5 - 1e-6
    ? `<article class="card study-checkpoint-card">
        <div class="meta"><i class="dot done"></i><span class="caps">01:30 Study Checkpoint (Non-Expiring Marker)</span><span class="grow"></span><span class="chip">Outcome: ${esc(s.variant)}</span></div>
        <h2>90-Second Coordination Summary</h2>
        <div class="study-kv">
          <span><small class="caps">Personal obligations open</small> ${session.personalBadgeCount()}</span>
          <span><small class="caps">Packets sent</small> ${s.packets.length} (${s.packets.map((p) => `${p.packetId}:${p.status}`).join(', ') || 'none'})</span>
          <span><small class="caps">Private review note</small> Preserved in AU-2214 · never transmitted</span>
        </div>
      </article>`
    : '';

  return `${missionCard}${covCard}${dispCard}${checkpoint90Card}`;
}

function renderCollisionCards(session: StudySession): string {
  const s = session.state;
  const permitCheck = evaluateActionEligibility(s, 'submit-proposal', { expectedPrimary: s.effectivePlan.effectiveRoute });
  const obligations = s.obligations;
  return `<article class="card needs">
    <div class="meta"><i class="dot critical"></i><span class="caps">T+06:30 Competing Obligations · Badge = ${session.personalBadgeCount()}</span><span class="grow"></span><span class="chip">Priority Focus Preserved</span></div>
    <h2>3 simultaneous items — P-1 highest population consequence (09:30 left)</h2>
    <p>Focus remains locked on your active item when new items or permission shifts arrive. Number shortcuts never silently rebind.</p>
    <div class="study-kv">
      ${obligations.map((o) => `<span><i class="dot ${o.urgencyClass === 1 ? 'critical' : 'needs'}"></i> <b>${esc(o.title)}</b> · Owner: ${esc(o.owner)}</span>`).join('')}
    </div>
    <label class="study-note-label caps" for="studyCollisionNote">Active escalation/proposal draft (preserved across mid-draft changes)</label>
    <textarea id="studyCollisionNote" class="study-note-input" rows="2">${esc(s.collisionDraftNote)}</textarea>
    ${!permitCheck.allowed ? `<div class="study-err-box">${esc(permitCheck.reason)}</div>` : ''}
    <div class="row study-actions">
      <button type="button" class="btn sm primary" data-act="study-submit-p1-a" ${permitCheck.allowed ? '' : 'disabled'}>Submit P-1 · Route A (Command Review)</button>
      <button type="button" class="btn sm ghost" data-act="study-toggle-perm-drift">${s.assignment.permissionState === 'active' ? 'Simulate location drift (A03)' : 'Restore active permission'}</button>
    </div>
  </article>`;
}

function renderForecastCards(session: StudySession): string {
  const s = session.state;
  const fa = session.forecastAssessment();
  const canSub = evaluateActionEligibility(s, 'submit-proposal', { expectedPrimary: s.effectivePlan.effectiveRoute });
  return `<article class="card ${fa.stage === 'before-correction' ? '' : 'critical'}">
    <div class="meta"><i class="dot ${fa.stage === 'before-correction' ? 'working' : 'critical'}"></i><span class="caps">${esc(fa.stage)} · Modeled Forecast vs Effective Plan</span><span class="grow"></span><span class="chip">${esc(s.checkpoint)}</span></div>
    <h2>${esc(fa.headline)}</h2>
    <p>${esc(fa.detail)}</p>
    <div class="study-kv">
      <span><small class="caps">Road status</small> Unconfirmed on ground (model threshold is not road closure)</span>
      <span><small class="caps">Modeled vs progress</small> Clearance estimate (min) kept separate from % progress series</span>
      ${fa.suppressionReason ? `<span><small class="caps">Restraint reason</small> ${esc(fa.suppressionReason)}</span>` : ''}
      ${fa.publicMismatchWarning ? `<span class="study-err-box">${esc(fa.publicMismatchWarning)}</span>` : ''}
    </div>
    ${s.checkpoint !== 'no-ft02' ? `<div class="row study-actions">
      ${s.studyT < 90 ? `<button type="button" class="btn sm" data-act="study-jump-t" data-t="90">Advance to T+90</button>` : ''}
      ${s.studyT < 115 ? `<button type="button" class="btn sm" data-act="study-jump-t" data-t="115">Advance to T+115</button>` : ''}
      ${!s.t89Acknowledged && s.studyT >= 89 ? `<button type="button" class="btn sm ghost" data-act="study-ack-89">Acknowledge T+89</button>` : ''}
      ${!s.t115Acknowledged && s.studyT >= 115 ? `<button type="button" class="btn sm primary" data-act="study-ack-115">Acknowledge T+115 elapsed</button>` : ''}
    </div>` : ''}
    ${fa.proposeSplit ? `<div class="row study-actions"><button type="button" class="btn sm primary" data-act="study-submit-b-v2" ${canSub.allowed ? '' : 'disabled'}>Submit Route B (v2) for Command Review</button></div>` : ''}
    ${fa.attachToPendingB ? `<div class="row study-actions"><button type="button" class="btn sm primary" data-act="study-submit-b-v2" ${canSub.allowed ? '' : 'disabled'}>Attach −14 min evidence to PKT-PLAN-B-v2 (No duplicate)</button></div>` : ''}
    ${s.effectivePlan.submittedPacketId ? `<div class="row study-actions">
      <button type="button" class="btn sm ghost" data-act="study-cmd-approve">Record IC Approve (${esc(s.effectivePlan.submittedPacketId)})</button>
      <button type="button" class="btn sm ghost" data-act="study-cmd-decline">Record IC Decline</button>
      <button type="button" class="btn sm ghost" data-act="study-late-v1">Record Late v1 Receipt</button>
    </div>` : ''}
  </article>`;
}

export function renderStudyActivityHtml(session: StudySession): string {
  const s = session.state;
  return `<div class="card study-activity-panel">
    <div class="meta"><span class="caps">TALON Activity &amp; Attention Policy</span><span class="grow"></span><button type="button" class="btn sm ghost" data-act="study-close-activity">Back to decision</button></div>
    <p class="study-muted">Five accountable capabilities in fixed order. Optional interrupt cap: <b>${s.optionalBudgetUsed}/${s.optionalBudgetMax}</b> per 10 scene min (mandatory life-safety exempt). Personal obligation badge: <b>${session.personalBadgeCount()}</b>.</p>
    <div class="study-act-list">
      ${s.activity.map((a) => `<div class="study-act-row">
        <div class="bhead"><i class="dot ${a.status === 'blocked' ? 'critical' : a.status === 'working' ? 'working' : a.status === 'done' ? 'done' : a.status === 'waiting-human' ? 'needs' : ''}"></i><b>${esc(a.label)}</b><span class="chip">${esc(a.status)}</span><span class="grow"></span><span class="mono">${esc(a.elapsedLabel)}</span></div>
        <div class="study-kv"><span>${esc(a.task)}</span><small class="caps">Owner: ${esc(a.owner)} · Dependency: ${esc(a.dependency)}</small><small>${esc(a.policyReason)}</small></div>
      </div>`).join('')}
    </div>
    ${s.omittedCues.length ? `<div class="caps ghead">Optional cues held by budget</div><ul>${s.omittedCues.map((c) => `<li>${esc(c.eventId)}: ${esc(c.reason)}</li>`).join('')}</ul>` : ''}
  </div>`;
}

export function renderStudyRolePopHtml(session: StudySession): string {
  const s = session.state;
  const a = s.assignment;
  return `<h3 class="caps">Coordinator Assignment &amp; Handoff</h3>
    <p><b>${esc(a.seatLabel)}</b><br><small>${esc(a.organization)} · ${esc(a.dutyPeriod)} · Checked ${esc(a.lastVerifiedAt)}</small></p>
    <div class="caps ghead">Allowed vs Restricted Authority</div>
    <table style="border-collapse:collapse;font-size:var(--fs-caption);width:340px">
      <tr><td style="padding:5px 0">Inspect, assess, request view, send evidence, submit proposal</td><td style="text-align:right;color:var(--done)">Permitted</td></tr>
      ${Object.entries(a.restrictedOwners).map(([verb, info]) => `<tr style="border-top:1px solid var(--border-subtle)"><td style="padding:5px 6px 5px 0">${esc(verb)}<div style="color:var(--text-3);font-size:var(--fs-micro)">${esc(info.owner)} (${esc(info.contact)})</div></td><td style="text-align:right;color:var(--needs);white-space:nowrap">Other seat</td></tr>`).join('')}
    </table>
    <div class="caps ghead">Shift Handoff · Owner: ${esc(s.handoff.currentOwner)}</div>
    <p style="font-size:var(--fs-caption);color:var(--text-2)">Status: <b>${esc(s.handoff.status)}</b>${s.handoff.reason ? ` — ${esc(s.handoff.reason)}` : ''}. Private drafts stay withheld.</p>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
      <button type="button" class="btn sm primary" data-act="study-req-handoff">Request Handoff</button>
      ${s.handoff.status === 'requested' ? `<button type="button" class="btn sm" data-act="study-res-handoff" data-ok="1">Relief Accept</button><button type="button" class="btn sm ghost" data-act="study-res-handoff" data-ok="0">Relief Decline</button>` : ''}
    </div>
    <div class="caps ghead">90s Outcome Variants</div>
    <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px">
      ${(['pending', 'launched', 'covered', 'unavailable', 'unanswered', 'contrary', 'unknown-send'] as const).map((v) => `<button type="button" class="chip" data-act="study-set-variant" data-var="${v}" aria-pressed="${s.variant === v}">${esc(v)}</button>`).join('')}
    </div>
    <div class="caps ghead">Dispatch CAD Relationship</div>
    <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px">
      ${(['linked', 'verified-new', 'ambiguous', 'unavailable'] as const).map((m) => `<button type="button" class="chip" data-act="study-set-dispatch" data-mode="${m}" aria-pressed="${s.dispatch.mode === m}">${esc(m)}</button>`).join('')}
    </div>
    <div class="caps ghead">Study Checkpoints</div>
    <div style="display:grid;gap:4px">
      ${STUDY_CATALOG.map((c) => `<button type="button" class="menu-item" data-act="study-launch" data-cp="${c.checkpoint}"><span><b>${esc(c.sid)} · ${esc(c.name)}</b><small>${esc(c.sub)}</small></span></button>`).join('')}
    </div>`;
}
