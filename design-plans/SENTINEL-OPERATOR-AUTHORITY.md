# Sentinel · Who gets to make which decision?

**Phase 5 design proposal · 17 December 2026 · Fictional California exercise**

[Review](SENTINEL-PHASES-5-6-REVIEW.md) · [First 90 seconds](SENTINEL-FIRST-90-SECONDS.md) · [Implementation and acceptance criteria](SENTINEL-AUTHORITY-AND-90S-HANDOFF.md)

> At 03:47, the person at this desk should be able to say “I need a second view of the ridge. Keep the first observation available. Tell dispatch what we have actually seen.” They should also be able to tell you who can decline that request, what work it displaces and whether anyone has acted on it.

**Design decision proposed for review.** Give the operator real control over the information and coordination work they own. Model them as an experienced **Autonomous Response Coordinator** attached to a monitoring and response team. They own the incident workspace, assessment record, requests for aerial intelligence, permitted information sharing and follow-up. They do not inherit pilot, dispatcher, incident commander or public warning privileges from access to the same map.

This is a composite job for one portfolio workstation. The sources below describe different organizations. Their combination, local permission rules, times and all Sentinel identifiers are design hypotheses. This document is neither an agency procedure nor a flight authorization.

## 1 · Where the real system changes the design

### A call can be in progress before Sentinel opens

[Los Angeles County Fire Department describes parallel dispatch](https://fire.lacounty.gov/get-to-know-your-lacofd-dispatchers/). A call-taker enters a service request in computer-aided dispatch (CAD). Unit assignment and radio coordination are distinct parts of that process. [ALERTCalifornia describes trained personnel reviewing detection alerts](https://alertcalifornia.org/technology/). A camera detection and a response record answer different questions.

**Implication.** S-05 already begins with a 911 report. Before TALON asks “Notify county fire dispatch?”, it should establish what the exercise actually knows about that report. An incoming call label alone proves neither a CAD entry nor an assigned engine. Make the existing-incident path the primary design study. The original fixture has no matching CAD reference. Add one only in a separately identified study.

| Dispatch evidence | What TALON prepares | What this operator can do |
|---|---|---|
| Authoritative incident link, same place and scope | New observation against the named incident, with last update and recipient | **Send evidence update** if permitted. Inspect the packet already sent before repeating it. |
| Verified new report, appropriate submission channel available | New report with source, location precision, observed time and unknowns | **Send report** to the identified recipient. Unit allocation belongs to dispatch. |
| Two plausible incidents or conflicting locations | Show both identifiers and the geographic discrepancy without merging | **Verify incident** with the dispatch contact. Keep a permitted urgent reporting path available with the link explicitly unresolved. |
| CAD unavailable or search incomplete | Show last contact, unknown dispatch state and the designated alternate contact if configured | **Contact dispatch**. Record an actual exchange with its source. Never label an attempted call as successful. |

An incident match is a proposed integration, not a claim of access to county CAD. A nearby marker, time proximity or model score can suggest a candidate. Only a supported reference or explicit human verification links records. This lookup must never become a prerequisite for reporting an urgent observation through an available authorized channel.

### Coordinating two drones is a distinct job from flying them

[FAA public safety guidance](https://www.faa.gov/uas/public_safety_gov/drone_program) describes Part 107 and public aircraft operations under a Certificate of Waiver or Authorization. [FAA guidance, chapter 5](https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_107-2A.pdf#page=19) describes remote pilot responsibility and the ordinary Part 107 restriction on simultaneous operation of multiple aircraft by one person. [A specific FAA waiver](https://www.faa.gov/media/113371#page=2) illustrates how separate such permissions can be. [Temporary flight restrictions](https://www.faa.gov/uas/getting_started/temporary_flight_restrictions) are an additional consideration. No Sentinel scenario establishes those permissions.

The [National Wildfire Coordinating Group's UAS manager description](https://www.nwcg.gov/positions/unmanned-aircraft-systems-manager/incident-position-description) places aircraft work within an assigned incident structure. In a [county fire department account of a ship fire](https://fire.lacounty.gov/lacofd-drone-dispatched-to-support-container-ship-firefighting-efforts/), an aircraft team supplied visual and thermal intelligence to command. [FlytBase’s BF Kiel case study](https://flytbase.com/case-studies/how-bf-kiel-turned-emergency-response-into-a-3-minute-aerial-operation-with-autonomous-drones) describes automated mission preparation with pilot approval in a German deployment. Neither example validates this exercise's timing or California permissions.

**Implication.** The operator asks for a result such as “Check the far side of the ridge”. TALON identifies a candidate asset and shows the opportunity cost. The responsible aviation function handles flight acceptance and safety under its own rules. One desk can follow several missions without pretending one person flies them all. Keep commands for actual aircraft control outside this study.

### Even a prepared plan does not settle who owns the next step

The [County's review of the January 2025 fires, especially Figure 16](https://file.lacounty.gov/SDSInter/bos/supdocs/207915.pdf#page=55) describes the intended collaboration between fire and law enforcement, field execution and public messaging by emergency management. The review also found differences between expected and actual practice. The [County's subsequent investigation summary](https://lacounty.gov/2026/05/18/county-of-los-angeles-fire-department-releases-independent-investigation-findings-of-west-altadena-evacuation-decisions/) highlights the need for alternative intelligence when aircraft cannot fly.

**Implication.** Model a named destination and the evidence of its response. Treat a partner's decision, field activity and public message as independently observed. A field report can precede a recorded order. Preserve that provenance without filling in a missing command decision. Give the no-aircraft path equal design attention. Never claim a fixed agency chain applies throughout California.

## 2 · What the operator can actually control

**At sign-in and handoff**, make the exercise assignment inspectable from the existing role indicator. Use fictional role names until practitioners validate them.

~~~text
Autonomous Response Coordinator · Canyon watch
You own       Aerial intelligence requests and follow-up
You may send  Incident evidence to assigned dispatch
Flight        Aviation desk · pilot assignment by mission
Public alerts Command review required · sender separate
[Inspect assignment]                     [Request handoff]
~~~

Inspect assignment shows granting organization, duty period, geographic scope, incident, allowed actions, recipients, restrictions and when the permission was last checked. Do not force a handbook review on every alert. Bring only an exception or an action's material consequence into the decision area.

| Work | Operator action in the main study | TALON involvement | What changes the shared status |
|---|---|---|---|
| Interpret a report | Record assessment or flag a discrepancy | Align source times, show missing evidence and preserve disagreement | Attributed assessment. Independent confirmation remains separate. |
| FT-01 standing verification | Inspect task, contact aviation or request reassessment | Explain trigger, evidence of acceptance and displaced sweep | Mission system or responsible pilot supplies the actual state. |
| Second view | Request coverage, amend an unsent request or ask to withdraw one already sent | Present the coverage gap, alternative sources and any competing duty | Named recipient receives and decides. Aircraft telemetry and usable observation follow independently. |
| Dispatch intelligence | Send a reviewed update when assigned | Prepare the minimum relevant change and identify a possible duplicate | Outbound record, recipient acknowledgement and any unit assignment each need evidence. |
| Pre-position E-31, mutual aid or P-2 | Request staging, escalation or command review as assigned | Show prior duty, trade-off and next owner | Authorized resource or field command decision, followed separately by movement. |
| P-1, or revised P-1 | Select alternative, submit proposal, return for changes or record dissent | Compare the effective plan, affected zones, assumptions and changed exposure | Command decision with effective scope and time. Traffic assignments and public issuance have their own events. |
| FT-03 messaging | Request review of a purpose and message version | Verify audience, approved wording if available and any contradictory version | Message authorization, mission acceptance and broadcast are separate. A broadcast proves no household receipt. |
| Battery or flight concern | Flag urgency, contact the aviation owner, request replacement coverage | Identify affected observation, last reliable frame and fallback | Flight owner reports action. A replacement needs a usable feed before coverage is shown restored. |
| Supervisor referral | Refer with evidence and continue tracking | Attach decision history and expose last owner | Only a supervisor response resolves their decision. An unanswered transfer remains pending. |
| Handoff | Request transfer, review outstanding items, resume if declined | Assemble current facts, unknowns, pending receipts and follow-ups | Named recipient accepts the specified scope. Private notes stay private. |

**Meaningful intervention.** Before submission the operator can change the objective or cancel the draft. After submission they can issue a linked correction or withdrawal request. During an active mission they can reach the assigned flight owner and report a concern without hunting through chat. Never represent “withdrawal requested” as “aircraft stopped”. If the agency provides an independently authorized emergency control in a future role, it needs a separate safety design and validation.

## 3 · How to authorize an action without turning TALON into an approver

Three things have to agree before a consequential action is offered. A person has the right to perform the specific verb for this subject and recipient. A current procedure permits that work under the present conditions. The receiving system can perform the requested operation. These checks apply to the action being attempted. Missing pilot approval can block flight execution while a request for aviation review remains valid.

| Condition | Interface behavior |
|---|---|
| Action within current assignment | Use the specific verb, subject and recipient. One deliberate activation after an inline preview for a routine exercise request. Show pending feedback immediately. |
| Another role decides | Offer the allowed request. State who decides and what remains unchanged. If no submission permission exists, offer inspection and the responsible contact. |
| Permission or supporting procedure unknown, stale, expired or conflicting | Explain which action is unavailable and why. Preserve evidence, manual contact and the draft. Never infer permission from a model score or previous incident. |
| Conditions change while a button is focused | Keep the control's position and meaning. Disable the old commitment, show the changed fact and require review of the new scope. An Enter key already in flight cannot submit a replacement. |
| Already accepted, duplicate submission or status unknown | Open the existing record. Reconcile before resending. A retry for the same packet must not create a second assignment. |
| Historical mode or transfer completed | Disable all live effects including voice and shortcuts. Provide an explicit return to assigned live work. |

TALON may **read, compare, draft and draw attention** within authorized scope. A distinct policy check decides which controls are allowed. A mission or dispatch service records execution. A language response cannot grant itself a permission, create an approval event or substitute for a source. In the prototype these can all be scripted roles with inspectable records. No trained model or real integration is required to demonstrate the interaction.

**Standing work.** SO-2 and SO-4 are fictional standing instructions. Record the instruction version, eligible mission or recipient, scope, validity, triggering evidence and executor. “Verification requested under SO-2” follows a request event. “FT-01 checking” follows actual mission evidence. A static dock label, a prior clearance or absence of a visible aircraft supplies no current authorization. If a standing condition no longer holds, show the affected owner and reported status. TALON cannot silently assume the aircraft stopped or continued.

**What happens to the permit discrepancy?** In the exercise, a plot 330 m away is a question about the observation's identity. Show both points, observation times and the unresolved relationship. Allow evidence sharing with uncertainty attached and a request for verification. Withhold any assertion that the detection is explained by that permit. A material unresolved location mismatch blocks automatic linkage or audience selection. Route the discrepancy to command with the proposal if the study permits review. No invented blanket ban on notifying dispatch.

## 4 · One example through to the public record

At minute 6½ the operator selects B while TALON still prefers A. The preferred study assumes a command-review channel. The following is proposed interface content, not a record from the current exercise.

~~~text
P-1 · Draft v1                   No active plan recorded
Zone 1 order proposed · Zone 2 warning proposed
Selected B · Split               TALON preference A
Road availability unconfirmed

To       Incident command · review
Effect   Sends proposal and evidence
         No field assignment or public alert
[Submit B for review]                  [Return to draft]
~~~

| Incoming evidence | What appears | What remains true |
|---|---|---|
| Sent, then received | “B v1 received by command · decision pending” | No active first plan. No alert issued by this desk. |
| Changes requested or declined | Show the named response, reason if supplied and owner | Keep v1 immutable. An edited resubmission gets a distinct revision. A decline is different from silence. |
| Command approves an altered scope | “Approved scope differs · compare” | Show the returned zones and version. Do not relabel the submitted packet as the approved one. |
| Approval specifies a future effective time | “Approved · effective at [time]” | Keep the previous effective plan visible until the change takes effect under the recorded conditions. |
| Activation and an assignment arrive | Show plan in force, then the named assignment with its own source | Do not infer arrival, traffic control or publication. |
| Sender reports publication for one channel | “Issued · [channel] · [version] · [time]” | Other channels may remain pending. Household delivery and movement remain unknown. |
| Revision pending or expires | Show prior active plan and the latest unresolved risk together | No silent rollback, approval or cancellation. Follow the actual escalation record. |
| Old receipt arrives after a new revision | Append it to its original packet | The new version's state and action bindings are unchanged. |

**Important distinction for the later forecast.** If B is merely submitted while A remains effective, TALON still shows A's exposure. It links the pending B request and prepares an evidence update instead of a duplicate. Only an effective B assignment justifies suppressing the proposed change as already in place. If an issued public message still describes A, flag the mismatch even when command has activated B.

## 5 · Assumptions to validate with practitioners

Ask a dispatcher which identifiers they recognize, how updates are linked and how an urgent unmatched observation is handled. Ask an aviation lead who accepts a coverage request, how airborne reassignment is evidenced, and what the desk can do when the aircraft is unavailable. Ask a command or warning specialist which record proves an effective change, how field updates arrive out of order and who follows up on a missed message. Ask a shift lead which work remains with the original operator during transfer.

Until those answers exist, present this as **source-informed interaction design for a fictional exercise**. Never describe the persona, timing, procedures or integration as adopted by a real department.
