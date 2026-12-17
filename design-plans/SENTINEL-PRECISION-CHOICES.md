# TALON / Decision response ledger

10 December 2026 · [Main report](SENTINEL-PRECISION-AUDIT.md) · [Raw decision samples](../qa/precision/timing.json) · [Operator interactions](../qa/precision/tasks.json) · [Corrected pointer runs](../qa/precision/retry.json)

## How quickly does the interface change?

All times are milliseconds. Values below 1 ms indicate synchronous work. Each option had one fresh incident mount. Percentiles describe variation **between choices** in this run. They are unsuitable for prediction of a single option's production latency.

| Signal | Observations | Median | P95 | Max |
|---|---:|---:|---:|---:|
| Decision handler returns | 42 | <1 | 2 | 5 |
| Green choice latch | 28 | <1 | 2 | 2 |
| Dissent form inserted | 14 | 54 | 685 | 685 |
| Log length changes | 42 | 188 | 201 | 212 |
| Toast text changes | 42 | 185 | 201 | 212 |
| Card text changes | 42 | 607 | 3177 | 4081 |
| Thread text changes | 42 | 607 | 3177 | 4081 |
| Rail text changes | 42 | 607 | 3177 | 4081 |

An answer is recorded only when the player contains that operator's item and option. These timings are separate observations. A text change could reflect another update, an invisible part of a scroll container, or a changed count. It does not establish comprehension, paint time, recipient acknowledgement or correctness. The rail often changes dot styling without changing text. Missing text changes are not automatically failures.

The browser loaded the current JS with local Three.js in software-rendered Chrome at 1440 × 900. Five fixtures supplied scene time and prerequisites. The harness promoted queued items where needed, opened the comparison for the edit, waited 350 ms for controls, reacquired each element, scrolled it into view, checked its center and invoked its DOM click. The separate operator trace used browser pointer and keyboard input. The two supervisor options were inspected for exclusion. There was no live model call.

The clock starts just before invoking the control. A MutationObserver and frame samples checked the decision log and text in four regions, stopping once the card and action changed or the frame loop reached its time cap. A busy frame can exceed the nominal 2.8 s cap. The 180 ms programmed latch applies when the original option row is still present. On dissent, the first click opens the form. The log and text clocks restart on confirmation and exclude reading and typing. The app's [answer handler](../commandConsole.ts#L2104) and [measurement script](../qa/precision/timing.mjs) explain the distinction. Nearest-rank percentiles use available observations. A dash indicates no observed change or an inapplicable measure.

## Every authored option

The last column is the first recorded event title after the action where available. The [decision map](SENTINEL-JOURNEY-DECISIONS.md) describes downstream effects and deadlines. “Hit” checks center exposure after scrolling, including confirmation where present. “Edit” changes a proposal without authorizing it.

| Scenario | Item → option | Result | Hit | Form | Log | Toast | Card | Thread | Event |
|---|---|---|---|---:|---:|---:|---:|---:|---|
| standby | prepos → yes | recorded | Yes | — | 197 | 197 | 1992 | 1992 | Pre-position E-31 |
| standby | prepos → no | recorded | Yes | — | 210 | 210 | 458 | 458 | Not now |
| small-incident | detect → wait | recorded | Yes | — | 185 | 185 | 490 | 490 | Wait for FT-01 |
| small-incident | detect → confirm | recorded | Yes | — | 194 | 194 | 857 | 857 | Confirm now |
| small-incident | detect → dismiss | recorded | Yes | — | 188 | 188 | 351 | 351 | Dismiss as false alarm |
| small-incident | release → release | recorded | Yes | — | 212 | 212 | 4081 | 4081 | Release FT-01 |
| small-incident | release → keep | recorded | Yes | — | 192 | 192 | 1031 | 1031 | Keep it overhead 15 min |
| contain | prepos → yes | recorded | Yes | — | 201 | 201 | 3143 | 3143 | Pre-position E-31 |
| contain | prepos → no | recorded | Yes | — | 193 | 193 | 483 | 483 | Not now |
| contain | detect → wait | recorded | Yes | — | 189 | 189 | 938 | 938 | Wait for FT-01 |
| contain | detect → confirm | recorded | Yes | 86 | <1 | <1 | 464 | 464 | Confirm now |
| contain | detect → dismiss | recorded | Yes | 73 | <1 | <1 | 467 | 467 | Dismiss as false alarm |
| contain | notify → send | recorded | Yes | — | 196 | 1 | 326 | 326 | Send the report |
| contain | notify → hold | recorded | Yes | 114 | <1 | <1 | 632 | 632 | Hold the report |
| contain | attack → commit | recorded | Yes | — | 188 | 188 | 1006 | 1006 | Commit P-2 |
| contain | attack → monitor | recorded | Yes | — | 188 | 188 | 895 | 895 | Monitor only |
| contain | release → release | recorded | Yes | — | 192 | 192 | 3177 | 3177 | Release FT-01 |
| contain | release → keep | recorded | Yes | — | 188 | 188 | 819 | 819 | Keep it overhead 15 min |
| falsepos | detect → wait | recorded | Yes | — | 185 | 185 | 608 | 608 | Wait for FT-01 |
| falsepos | detect → confirm | recorded | Yes | 10 | <1 | <1 | 291 | 291 | Confirm now |
| falsepos | detect → dismiss | recorded | Yes | 31 | 4 | 4 | 547 | 547 | Dismiss as false alarm |
| falsepos | dismiss → close | recorded | Yes | — | 190 | 1 | 977 | 977 | Close as permitted burn |
| falsepos | dismiss → watch | recorded | Yes | — | 191 | 191 | 570 | 570 | Keep FT-01 overhead 20 min |
| wui-breakout | prepos → yes | recorded | Yes | — | 196 | 196 | 2795 | 2795 | Pre-position E-31 |
| wui-breakout | prepos → no | recorded | Yes | — | 192 | 192 | 633 | 633 | Not now |
| wui-breakout | triage → notify | recorded | Yes | — | 185 | 185 | 216 | 216 | Request initial engine assessment |
| wui-breakout | triage → watch | recorded | Yes | 683 | <1 | <1 | 271 | 271 | Keep recon until flame confirmation |
| wui-breakout | detect → wait | recorded | Yes | — | 185 | 149 | 607 | 607 | Wait for FT-01 |
| wui-breakout | detect → confirm | recorded | Yes | 24 | <1 | <1 | 419 | 419 | Confirm now |
| wui-breakout | detect → dismiss | recorded | Yes | 42 | 2 | 2 | 621 | 621 | Dismiss as false alarm |
| wui-breakout | escalate → escalate | recorded | Yes | — | 197 | 58 | 222 | 222 | Escalate · request DZ-3 + 2 engines |
| wui-breakout | escalate → hold | recorded | Yes | 19 | <1 | <1 | 464 | 464 | Hold at initial attack |
| wui-breakout | escalate_rr → escalate | Supervisor only | — | — | — | — | — | — | — |
| wui-breakout | escalate_rr → hold | Supervisor only | — | — | — | — | — | — | — |
| wui-breakout | conflict → verify | recorded | Check | — | 185 | 140 | 294 | 294 | FT-01 EO look at the plot |
| wui-breakout | conflict → proceed | recorded | Yes | 685 | <1 | <1 | 310 | 310 | Proceed on live IR |
| wui-breakout | plan → authorize | recorded | Yes | — | 185 | 185 | 905 | 905 | Authorize P-1 |
| wui-breakout | plan → swap | Edit | Yes | — | — | — | — | — | — |
| wui-breakout | plan → reject | recorded | Yes | 284 | <1 | <1 | 704 | 704 | Reject plan |
| wui-breakout | battery → handover | recorded | Yes | — | 191 | 1 | 303 | 303 | Hand over to FT-02 |
| wui-breakout | battery → hold | recorded | Yes | 155 | <1 | <1 | 509 | 509 | Keep FT-01 up 20 min |
| wui-breakout | stall → send | recorded | Yes | — | 189 | 189 | 3984 | 3984 | Send FT-03 · speaker + strobes |
| wui-breakout | stall → no | recorded | Yes | 54 | 2 | 2 | 496 | 496 | Leave it to the Sheriff |
| wui-breakout | draft → approve | recorded | Yes | — | 194 | 194 | 1037 | 1037 | Approve draft |
| wui-breakout | draft → reject | recorded | Yes | 33 | 5 | 5 | 679 | 679 | Reject · keep Route A |

## Typed commands

Separate single-pass stress sample with concurrent rendering. Time starts at Enter and ends at the first thread text change. This can include the operator's own message. The final column is the later logged reply. It is **not** timed model inference. A previous callout may persist into a later command.

| Command | First thread change, ms | Reply or simulated response |
|---|---:|---|
| status | 471 | Sitrep: |
| what changed | 1804 | Nothing new since T+0:07. |
| why | 1132 | Why: Plan P-1: evacuate Zone 1, warn Zone 2 |
| show route b | 862 | Here: Route B · Encinal north. |
| help | 71 | Things I can do from the composer: |
| authorize P-1 | 467 | I don't take decisions from typed text. Use the buttons on the card, or press 1, 2 or 3, so the decision is on the record with what you saw. |
| @E-31 report status | 291 | E-31: Copy. Will do. |

“Authorize P-1” exposed the decision gate without committing the plan. The radio status request produced a generic acknowledgement without a unit status. The contextual Why test is more revealing than standalone Why. The operator deliberately selected the heat disagreement and received a plan explanation. A short response time would not remedy that failure.

## Test-integrity notes

The first exploratory pass kept stale DOM handles for two choices. Those zero-size samples were discarded. A separate startup attempt ran before the incident selector mounted. The retained timing pass waits for the selector. The primary pointer trace also contains a detached authorization target and an inappropriate Go Live selector for Review. The [repeat run](../qa/precision/retry.json) reacquired the active target and used the R shortcut. These driver errors do not count as operator failures. The tests did not send agency messages or operate field equipment.
