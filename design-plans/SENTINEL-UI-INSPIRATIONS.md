# Sentinel — UI refinement inspiration map

Portfolio console at `Sentinel new version` · Gestalt library at `D:\Downloads\design practise`  
**Your audits already name the gaps:** deck context at 1280, TALON vs decision split, review layout, provenance typography, unequal drawer columns. Use this as a **refinement** sheet—not a rebrand.

Open any Gestalt reference locally:

`D:\Downloads\design practise\designs\{designId}\source.html`

Or browse: `D:\Downloads\design practise\catalog.html` → filter **Dashboard & tools** / **3D & immersive**.

---

## 1. What to steal (by Sentinel surface)

| Your surface | Refinement target | Gestalt references |
|--------------|-------------------|-------------------|
| **Map + quiet watch** | Subdued basemap, thematic layers pop; selected object reads first | **Light Shot–style** (your FireTrace notes) · [Umbra — dark-sky field planner](designs/…/source.html) `grep catalog for designId` |
| **Bottom crew deck** | One-line condition + qualifier; open drawer with **unequal** columns | [CityTransport · City Operations](https://gestalt.stream/r/1e2bf828-63bb-4436-9e44-b4b0e6c2df45) · [myapp.com · Cloudflare](https://gestalt.stream/r/00e9fd64-9c09-4a4f-8121-a3f1fac88b0b) |
| **Evidence drawer** | Video/metadata sync, tabular figures, provenance always visible | [Ampersand agents](https://gestalt.stream/r/289b146b-d7e9-5e67-846f-0c91feebae1d) · desktop podcast editor (transcript + timeline) `6c60ab03-09b5-528a-8638-fe4a7b6661dc` |
| **TALON / agents** | Single right column: status → decision → thread; “needs you” vs background work | [Darkhorse](https://gestalt.stream/r/4b18e959-b996-4efd-abd5-962111e0d08e) · [Agent Studio · Live run](https://gestalt.stream/r/5df49a9c-a938-426e-bf0d-5c3322b7f57e) · [Fernhill · Onboarding Agent](https://gestalt.stream/r/d17314d1-a456-4ed1-98cf-265dbf136b84) |
| **Agent orchestration** | Multiple workstreams without cognitive overload | [Strata blocks + hologram workflow](https://gestalt.stream/r/4f6287ce-2862-4fa2-a310-f273c73c7b77) · [Designers · Roster](https://gestalt.stream/r/41410be4-2a11-54b6-8e5a-44e4202c8c5e) |
| **Plan / authority gate** | Comparison table, expiry, explicit recipient, calm density | [Capy agent swarms](https://gestalt.stream/r/c647569d-d125-4a04-ab6b-d5bf8b622198) · [Choose your offer · Opendoor](https://gestalt.stream/r/7bd6d455-ce07-4164-80a3-9672ecb3dc31) |
| **Review / replay** | **Different** layout from live; linear ruler; decision-first, not KPI wall | [Brand Campaign · Studio — Logbook](https://gestalt.stream/r/ec35b23a-261e-4b31-b0b9-fe7d0ded1cd6) · [ArchHub spatial review](https://gestalt.stream/r/8d0ab4b2-071a-4b15-96fd-4c30a3cfd350) · [Nacar design review deck](https://gestalt.stream/r/03fb36d1-8171-4052-82e6-68c2814ec231) |
| **Voice / PTT** | Mic state, interrupt budget, transcript secondary | [Amplitude · Low Tide](https://gestalt.stream/r/7dc1db88-533e-4650-8b50-b8031b9dda75) (DAW + waveform discipline) |
| **Portfolio case study chrome** | Structured system, hero + detail crops | [Jane Doe portfolio 2019–2026](https://gestalt.stream/r/19c16687-eca7-4a5a-bdad-fec200b1c0de) |

Local paths use the same `designId` under `design practise\designs\`.

---

## 2. Priority Gestalt picks (top 12 for Sentinel)

1. **`4b18e959`** — Darkhorse: agent home, “what needs my input” — mirrors your capsule goal.  
2. **`1e2bf828`** — CityTransport 3D ops dashboard — spatial + metrics at control-room scale.  
3. **`00e9fd64`** — Cloudflare-style clarity — dense enterprise UI without soup.  
4. **`5df49a9c`** — Agent Studio live run — monitoring long-running agent work.  
5. **`ec35b23a`** — Studio Logbook — timeline / narrative for review mode.  
6. **`8d0ab4b2`** — ArchHub — spatial + versioned review (walk the site metaphor).  
7. **`4f6287ce`** — Hologram workflow blocks — multi-agent lanes (use sparingly on map chrome only).  
8. **`d17314d1`** — Fernhill agent onboarding — run metadata, steps, audit trail.  
9. **`6c60ab03`** — Podcast editor — scrubber, transcript-linked highlights (review scrubber).  
10. **`289b146b`** — Ampersand — enterprise agent integrations, tables + status.  
11. **`65ad71ad`** — Stint “What do I do now?” (desktop in gallery) — single focal decision card.  
12. **`19c16687`** — Jane Doe portfolio — how to **present** a complex product in a case study.

---

## 3. Keep using your stronger references (not in Gestalt)

Your [SENTINEL-VISUAL-AUDIT.md](SENTINEL-VISUAL-AUDIT.md) register is still primary:

- **FireTrace** frames → review ruler + map + feed alignment  
- **AERION** → bottom module rhythm, aircraft rows, unequal drawer width  
- **getone.one** → compact agent capsule  
- **TUFFUI / Bklit** → decision cards, handoff inbox, charts with labeled time  

Gestalt fills **polish and composition**; domain truth stays NWCG / ICS / your fixtures.

---

## 4. Refinement checklist (portfolio-ready)

From [SENTINEL-DESIGN-AUDIT.md](SENTINEL-DESIGN-AUDIT.md) — use references above per row:

- [ ] **1280 desk:** deck qualifiers never hidden when a number needs context  
- [ ] **Drawer:** asymmetric columns (feed vs tables), not 50/50 empty  
- [ ] **TALON:** one right rail; `Why?` bound to selected proposal ID  
- [ ] **Review:** own chrome; route ack not clickable as live action  
- [ ] **Typography:** provenance + unit on every headline metric (Bklit/TUFFUI pattern)  
- [ ] **Portfolio shots:** hero at 4K + native crop of deck, capsule, one decision card  

---

## 5. How to study (1 hour ritual)

1. Open `qa\audit-sentinel-components\` capture that matches the weak score (e.g. `12-thread-1280.png`).  
2. Open the matching Gestalt `source.html` beside it.  
3. Note only: **spacing, type scale, label hierarchy, panel borders** — not colors wholesale.  
4. Log one line in `design-plans\SENTINEL-JOURNEY-DECISIONS.md` per change.

**Catalog server (optional):**  
`cd "D:\Downloads\design practise"` → `node serve-playbook.mjs` → filter dashboard / 3D.