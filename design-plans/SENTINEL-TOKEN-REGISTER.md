# Sentinel design token register

26 November 2026 · Companion to the [design audit](SENTINEL-DESIGN-AUDIT.md)

The tables record declarations as authored in console.css. A custom property alias is shown with its reference. The effective result also depends on local component overrides and media queries. The map engine carries separate shader and HUD styling.

## Default tokens

| Token | Declaration | Source |
| --- | --- | --- |
| `--p-slate-0` | `#080A0E` | [CSS 23](../console.css#L23) |
| `--p-slate-1` | `#0D1015` | [CSS 24](../console.css#L24) |
| `--p-slate-2` | `#11141B` | [CSS 25](../console.css#L25) |
| `--p-slate-3` | `#161A22` | [CSS 26](../console.css#L26) |
| `--p-slate-4` | `#1D222D` | [CSS 27](../console.css#L27) |
| `--p-slate-5` | `#272D3A` | [CSS 28](../console.css#L28) |
| `--p-slate-6` | `#363D4D` | [CSS 29](../console.css#L29) |
| `--p-slate-7` | `#535B6D` | [CSS 30](../console.css#L30) |
| `--p-slate-8` | `#7A8294` | [CSS 31](../console.css#L31) |
| `--p-slate-9` | `#A3AAB8` | [CSS 32](../console.css#L32) |
| `--p-slate-10` | `#C9CED7` | [CSS 33](../console.css#L33) |
| `--p-slate-11` | `#ECEEF2` | [CSS 34](../console.css#L34) |
| `--p-slate-12` | `#FFFFFF` | [CSS 35](../console.css#L35) |
| `--p-violet-500` | `#18D2EB` | [CSS 38](../console.css#L38) |
| `--p-violet-300` | `#67E3F5` | [CSS 39](../console.css#L39) |
| `--p-periwinkle-300` | `#8FB8FF` | [CSS 40](../console.css#L40) |
| `--p-blue-500` | `#4F98FF` | [CSS 41](../console.css#L41) |
| `--p-cyan-500` | `#00E5FF` | [CSS 42](../console.css#L42) |
| `--p-amber-400` | `#FFB547` | [CSS 43](../console.css#L43) |
| `--p-orange-400` | `#FF8A4A` | [CSS 44](../console.css#L44) |
| `--p-orange-500` | `#FF6A00` | [CSS 45](../console.css#L45) |
| `--p-vermilion-600` | `#E5533C` | [CSS 46](../console.css#L46) |
| `--p-red-500` | `#FF5B4E` | [CSS 47](../console.css#L47) |
| `--p-emerald-400` | `#3DDC84` | [CSS 48](../console.css#L48) |
| `--p-green-500` | `#3CD483` | [CSS 49](../console.css#L49) |
| `--p-sand-300` | `#D9B36C` | [CSS 50](../console.css#L50) |
| `--p-viz-orange` | `#E8650F` | [CSS 51](../console.css#L51) |
| `--p-viz-blue` | `#5B86E6` | [CSS 52](../console.css#L52) |
| `--p-prov-blue` | `#8FC6FF` | [CSS 53](../console.css#L53) |
| `--p-prov-peach` | `#FFB089` | [CSS 54](../console.css#L54) |
| `--p-prov-lilac` | `#B0BCCB` | [CSS 55](../console.css#L55) |
| `--color-background-primary` | `#080A0E` | [CSS 58](../console.css#L58) |
| `--color-card-bg` | `linear-gradient(180deg, rgba(20, 23, 29, 0.96) 0%, rgba(13, 15, 19, 0.98) 100%)` | [CSS 59](../console.css#L59) |
| `--color-well` | `#0A0C10` | [CSS 60](../console.css#L60) |
| `--color-rail` | `#0B0D11` | [CSS 61](../console.css#L61) |
| `--color-border-primary` | `rgba(255, 255, 255, 0.11)` | [CSS 62](../console.css#L62) |
| `--color-border-sub` | `rgba(255, 255, 255, 0.07)` | [CSS 63](../console.css#L63) |
| `--color-text-primary` | `#ECEEF2` | [CSS 64](../console.css#L64) |
| `--color-text-secondary` | `#A6B0BF` | [CSS 65](../console.css#L65) |
| `--color-shadow` | `0 18px 44px rgba(0, 0, 0, 0.52)` | [CSS 66](../console.css#L66) |
| `--rail-ink` | `#F2F5F8` | [CSS 67](../console.css#L67) |
| `--rail-border` | `rgba(255, 255, 255, 0.14)` | [CSS 68](../console.css#L68) |
| `--rail-orb-bg` | `#171A21` | [CSS 69](../console.css#L69) |
| `--rail-orb-border` | `rgba(255, 255, 255, 0.16)` | [CSS 70](../console.css#L70) |
| `--rail-sub-bg` | `rgba(255, 255, 255, 0.05)` | [CSS 71](../console.css#L71) |
| `--rail-sub-idle` | `rgba(255, 255, 255, 0.22)` | [CSS 72](../console.css#L72) |
| `--rail-mic-bg` | `rgba(255, 255, 255, 0.08)` | [CSS 73](../console.css#L73) |
| `--rail-mic-border` | `rgba(255, 255, 255, 0.14)` | [CSS 74](../console.css#L74) |
| `--rail-shadow` | `0 14px 32px rgba(0, 0, 0, 0.50)` | [CSS 75](../console.css#L75) |
| `--rail-live-cyan` | `#18D2EB` | [CSS 76](../console.css#L76) |
| `--rail-live-ink` | `#07090C` | [CSS 77](../console.css#L77) |
| `--rail-live-ring` | `rgba(24, 210, 235, 0.25)` | [CSS 78](../console.css#L78) |
| `--p-day-bg` | `#DCE3EA` | [CSS 81](../console.css#L81) |
| `--p-day-surface-1` | `#FFFFFF` | [CSS 82](../console.css#L82) |
| `--p-day-surface-2` | `rgba(255, 255, 255, 0.97)` | [CSS 83](../console.css#L83) |
| `--p-day-surface-3` | `#F8FAFC` | [CSS 84](../console.css#L84) |
| `--p-day-card-bg` | `linear-gradient(180deg, rgba(255, 255, 255, 0.97) 0%, rgba(246, 248, 251, 0.98) 100%)` | [CSS 85](../console.css#L85) |
| `--p-day-glass` | `rgba(255, 255, 255, 0.93)` | [CSS 86](../console.css#L86) |
| `--p-day-well` | `#EFF2F6` | [CSS 87](../console.css#L87) |
| `--p-day-raised` | `#F3F6FA` | [CSS 88](../console.css#L88) |
| `--p-day-hover` | `rgba(15, 23, 36, 0.05)` | [CSS 89](../console.css#L89) |
| `--p-day-pressed` | `rgba(15, 23, 36, 0.09)` | [CSS 90](../console.css#L90) |
| `--p-day-rail` | `#12151B` | [CSS 91](../console.css#L91) |
| `--p-day-border` | `rgba(15, 23, 36, 0.11)` | [CSS 92](../console.css#L92) |
| `--p-day-border-sub` | `rgba(15, 23, 36, 0.07)` | [CSS 93](../console.css#L93) |
| `--p-day-border-strong` | `rgba(15, 23, 36, 0.22)` | [CSS 94](../console.css#L94) |
| `--p-day-text-1` | `#0E131B` | [CSS 95](../console.css#L95) |
| `--p-day-text-2` | `#4A5565` | [CSS 96](../console.css#L96) |
| `--p-day-text-3` | `#525E70` | [CSS 97](../console.css#L97) |
| `--p-day-text-4` | `#5B6779` | [CSS 98](../console.css#L98) |
| `--p-day-shadow` | `0 14px 34px rgba(15, 23, 36, 0.12)` | [CSS 99](../console.css#L99) |
| `--p-day-shadow-2` | `0 18px 44px rgba(15, 23, 36, 0.16)` | [CSS 100](../console.css#L100) |
| `--p-alpha-w-02` | `rgba(255, 255, 255, .02)` | [CSS 103](../console.css#L103) |
| `--p-alpha-w-04` | `rgba(255, 255, 255, .04)` | [CSS 104](../console.css#L104) |
| `--p-alpha-w-05` | `rgba(255, 255, 255, .05)` | [CSS 105](../console.css#L105) |
| `--p-alpha-w-06` | `rgba(255, 255, 255, .06)` | [CSS 106](../console.css#L106) |
| `--p-alpha-w-07` | `rgba(255, 255, 255, .07)` | [CSS 107](../console.css#L107) |
| `--p-alpha-w-08` | `rgba(255, 255, 255, .08)` | [CSS 108](../console.css#L108) |
| `--p-alpha-w-10` | `rgba(255, 255, 255, .10)` | [CSS 109](../console.css#L109) |
| `--p-alpha-w-12` | `rgba(255, 255, 255, .12)` | [CSS 110](../console.css#L110) |
| `--p-alpha-w-18` | `rgba(255, 255, 255, .18)` | [CSS 111](../console.css#L111) |
| `--p-alpha-w-20` | `rgba(255, 255, 255, .20)` | [CSS 112](../console.css#L112) |
| `--p-alpha-w-30` | `rgba(255, 255, 255, .30)` | [CSS 113](../console.css#L113) |
| `--p-alpha-w-60` | `rgba(255, 255, 255, .60)` | [CSS 114](../console.css#L114) |
| `--p-alpha-b-30` | `rgba(0, 0, 0, .30)` | [CSS 115](../console.css#L115) |
| `--p-alpha-b-35` | `rgba(0, 0, 0, .35)` | [CSS 116](../console.css#L116) |
| `--p-alpha-b-45` | `rgba(0, 0, 0, .45)` | [CSS 117](../console.css#L117) |
| `--p-alpha-b-50` | `rgba(0, 0, 0, .50)` | [CSS 118](../console.css#L118) |
| `--p-alpha-b-55` | `rgba(0, 0, 0, .55)` | [CSS 119](../console.css#L119) |
| `--p-alpha-b-60` | `rgba(0, 0, 0, .60)` | [CSS 120](../console.css#L120) |
| `--bg-canvas` | `var(--p-slate-0)` | [CSS 126](../console.css#L126) |
| `--bg-surface-1` | `var(--p-slate-1)` | [CSS 127](../console.css#L127) |
| `--bg-surface-2` | `rgba(17, 20, 26, .92)` | [CSS 128](../console.css#L128) |
| `--bg-surface-3` | `rgba(12, 14, 19, .9)` | [CSS 129](../console.css#L129) |
| `--bg-glass` | `rgba(12, 14, 19, .85)` | [CSS 130](../console.css#L130) |
| `--bg-sunken` | `var(--p-alpha-b-30)` | [CSS 131](../console.css#L131) |
| `--bg-raised` | `var(--p-alpha-w-04)` | [CSS 132](../console.css#L132) |
| `--bg-hover` | `var(--p-alpha-w-08)` | [CSS 133](../console.css#L133) |
| `--bg-pressed` | `var(--p-alpha-w-10)` | [CSS 134](../console.css#L134) |
| `--border-subtle` | `var(--p-alpha-w-07)` | [CSS 137](../console.css#L137) |
| `--border-default` | `var(--p-alpha-w-12)` | [CSS 138](../console.css#L138) |
| `--border-strong` | `var(--p-alpha-w-20)` | [CSS 139](../console.css#L139) |
| `--border-specular-top` | `var(--p-alpha-w-05)` | [CSS 140](../console.css#L140) |
| `--outline-media-inset` | `var(--p-alpha-w-10)` | [CSS 141](../console.css#L141) |
| `--text-1` | `#ECEEF2` | [CSS 144](../console.css#L144) |
| `--text-2` | `#B6BDCB` | [CSS 145](../console.css#L145) |
| `--text-3` | `#9099AC` | [CSS 146](../console.css#L146) |
| `--text-4` | `#8691A4` | [CSS 147](../console.css#L147) |
| `--text-inverse` | `var(--p-slate-1)` | [CSS 148](../console.css#L148) |
| `--icon` | `var(--p-slate-10)` | [CSS 150](../console.css#L150) |
| `--icon-strong` | `var(--p-slate-12)` | [CSS 151](../console.css#L151) |
| `--plan-proposed` | `var(--p-periwinkle-300)` | [CSS 154](../console.css#L154) |
| `--plan-committed` | `var(--p-cyan-500)` | [CSS 155](../console.css#L155) |
| `--plan-draft` | `var(--p-orange-400)` | [CSS 156](../console.css#L156) |
| `--plan-cut` | `var(--p-vermilion-600)` | [CSS 157](../console.css#L157) |
| `--talon` | `var(--p-violet-500)` | [CSS 160](../console.css#L160) |
| `--talon-ink` | `var(--p-violet-300)` | [CSS 161](../console.css#L161) |
| `--working` | `var(--p-blue-500)` | [CSS 162](../console.css#L162) |
| `--needs` | `var(--p-amber-400)` | [CSS 163](../console.css#L163) |
| `--done` | `var(--p-green-500)` | [CSS 164](../console.css#L164) |
| `--critical` | `var(--p-red-500)` | [CSS 165](../console.css#L165) |
| `--idle` | `var(--p-slate-7)` | [CSS 166](../console.css#L166) |
| `--focus-ring` | `0 0 0 2px var(--p-slate-0), 0 0 0 4px var(--p-violet-300)` | [CSS 167](../console.css#L167) |
| `--focus-halo` | `rgba(103, 227, 245, .14)` | [CSS 168](../console.css#L168) |
| `--prov-measured` | `var(--p-prov-blue)` | [CSS 171](../console.css#L171) |
| `--prov-modeled` | `var(--p-prov-peach)` | [CSS 172](../console.css#L172) |
| `--prov-authored` | `var(--p-prov-lilac)` | [CSS 173](../console.css#L173) |
| `--viz-1` | `var(--p-viz-orange)` | [CSS 176](../console.css#L176) |
| `--viz-2` | `var(--p-viz-blue)` | [CSS 177](../console.css#L177) |
| `--map-cyan` | `var(--plan-committed)` | [CSS 180](../console.css#L180) |
| `--map-amber` | `var(--plan-draft)` | [CSS 181](../console.css#L181) |
| `--map-red` | `var(--plan-cut)` | [CSS 182](../console.css#L182) |
| `--map-fire` | `var(--p-orange-500)` | [CSS 183](../console.css#L183) |
| `--map-ok` | `var(--p-emerald-400)` | [CSS 184](../console.css#L184) |
| `--map-sand` | `var(--p-sand-300)` | [CSS 185](../console.css#L185) |
| `--state-proposed` | `var(--plan-proposed)` | [CSS 188](../console.css#L188) |
| `--state-expiring` | `var(--needs)` | [CSS 189](../console.css#L189) |
| `--state-committed` | `var(--plan-committed)` | [CSS 190](../console.css#L190) |
| `--state-lapsed` | `var(--idle)` | [CSS 191](../console.css#L191) |
| `--state-draft` | `var(--plan-draft)` | [CSS 192](../console.css#L192) |
| `--state-compromised` | `var(--plan-cut)` | [CSS 193](../console.css#L193) |
| `--n-0` | `var(--p-slate-0)` | [CSS 196](../console.css#L196) |
| `--n-1` | `var(--p-slate-1)` | [CSS 197](../console.css#L197) |
| `--n-2` | `var(--p-slate-2)` | [CSS 198](../console.css#L198) |
| `--n-3` | `var(--p-slate-3)` | [CSS 199](../console.css#L199) |
| `--n-4` | `var(--p-slate-4)` | [CSS 200](../console.css#L200) |
| `--n-5` | `var(--p-slate-5)` | [CSS 201](../console.css#L201) |
| `--n-6` | `var(--p-slate-6)` | [CSS 202](../console.css#L202) |
| `--n-7` | `var(--p-slate-7)` | [CSS 203](../console.css#L203) |
| `--n-8` | `var(--p-slate-8)` | [CSS 204](../console.css#L204) |
| `--n-9` | `var(--p-slate-9)` | [CSS 205](../console.css#L205) |
| `--n-10` | `var(--p-slate-10)` | [CSS 206](../console.css#L206) |
| `--n-11` | `var(--p-slate-11)` | [CSS 207](../console.css#L207) |
| `--n-12` | `var(--p-slate-12)` | [CSS 208](../console.css#L208) |
| `--violet-5` | `var(--p-violet-500)` | [CSS 211](../console.css#L211) |
| `--violet-4` | `var(--p-violet-300)` | [CSS 212](../console.css#L212) |
| `--violet-1` | `rgba(24, 210, 235, .13)` | [CSS 213](../console.css#L213) |
| `--blue-5` | `var(--p-blue-500)` | [CSS 214](../console.css#L214) |
| `--blue-1` | `rgba(79, 152, 255, .14)` | [CSS 215](../console.css#L215) |
| `--amber-5` | `var(--p-amber-400)` | [CSS 216](../console.css#L216) |
| `--amber-1` | `rgba(255, 181, 71, .14)` | [CSS 217](../console.css#L217) |
| `--green-5` | `var(--p-green-500)` | [CSS 218](../console.css#L218) |
| `--green-1` | `rgba(60, 212, 131, .13)` | [CSS 219](../console.css#L219) |
| `--red-5` | `var(--p-red-500)` | [CSS 220](../console.css#L220) |
| `--red-1` | `rgba(255, 91, 78, .14)` | [CSS 221](../console.css#L221) |
| `--bg` | `var(--bg-canvas)` | [CSS 227](../console.css#L227) |
| `--surface-glass` | `var(--bg-glass)` | [CSS 228](../console.css#L228) |
| `--surface-solid` | `var(--bg-surface-1)` | [CSS 229](../console.css#L229) |
| `--surface-card` | `var(--bg-surface-2)` | [CSS 230](../console.css#L230) |
| `--surface-glass-strong` | `var(--bg-surface-3)` | [CSS 231](../console.css#L231) |
| `--surface-raised` | `var(--bg-raised)` | [CSS 232](../console.css#L232) |
| `--surface-hover` | `var(--bg-hover)` | [CSS 233](../console.css#L233) |
| `--surface-pressed` | `var(--bg-pressed)` | [CSS 234](../console.css#L234) |
| `--surface-sunken` | `var(--bg-sunken)` | [CSS 235](../console.css#L235) |
| `--surface-inverse` | `var(--p-slate-11)` | [CSS 236](../console.css#L236) |
| `--border` | `var(--border-default)` | [CSS 237](../console.css#L237) |
| `--highlight-top` | `inset 0 1px 0 var(--border-specular-top)` | [CSS 238](../console.css#L238) |
| `--tint-critical-bg` | `rgba(255, 91, 78, .12)` | [CSS 241](../console.css#L241) |
| `--tint-warning-bg` | `rgba(255, 181, 71, .13)` | [CSS 242](../console.css#L242) |
| `--tint-talon-bg` | `rgba(24, 210, 235, .12)` | [CSS 243](../console.css#L243) |
| `--tint-committed-bg` | `rgba(0, 229, 255, .12)` | [CSS 244](../console.css#L244) |
| `--tint-working-bg` | `rgba(79, 152, 255, .14)` | [CSS 245](../console.css#L245) |
| `--tint-done-bg` | `rgba(60, 212, 131, .13)` | [CSS 246](../console.css#L246) |
| `--critical-soft` | `var(--tint-critical-bg)` | [CSS 247](../console.css#L247) |
| `--needs-soft` | `var(--tint-warning-bg)` | [CSS 248](../console.css#L248) |
| `--talon-soft` | `var(--tint-talon-bg)` | [CSS 249](../console.css#L249) |
| `--working-soft` | `var(--tint-working-bg)` | [CSS 250](../console.css#L250) |
| `--done-soft` | `var(--tint-done-bg)` | [CSS 251](../console.css#L251) |
| `--btn-bg` | `linear-gradient(180deg, var(--p-alpha-w-06) 0%, var(--p-alpha-w-02) 100%)` | [CSS 254](../console.css#L254) |
| `--btn-shadow` | `inset 0 1px 0 var(--p-alpha-w-08), 0 1px 2px var(--p-alpha-b-45)` | [CSS 255](../console.css#L255) |
| `--btn-shadow-active` | `inset 0 1px 0 var(--p-alpha-w-02), inset 0 1px 3px var(--p-alpha-b-50)` | [CSS 256](../console.css#L256) |
| `--btn-primary-bg` | `linear-gradient(180deg, #FFFFFF 0%, #DCE0E8 100%)` | [CSS 257](../console.css#L257) |
| `--btn-primary-bg-hover` | `#FFFFFF` | [CSS 258](../console.css#L258) |
| `--btn-primary-bg-active` | `#DCE0E8` | [CSS 259](../console.css#L259) |
| `--btn-primary-border` | `var(--p-alpha-w-60)` | [CSS 260](../console.css#L260) |
| `--btn-primary-shadow` | `inset 0 1px 0 var(--p-alpha-w-60), 0 1px 2px var(--p-alpha-b-50), 0 8px 20px -12px var(--p-alpha-b-60)` | [CSS 262](../console.css#L262) |
| `--btn-primary-shadow-active` | `inset 0 1px 2px var(--p-alpha-b-30), 0 1px 2px var(--p-alpha-b-45)` | [CSS 263](../console.css#L263) |
| `--opt-bg` | `linear-gradient(180deg, var(--p-alpha-w-04) 0%, var(--p-alpha-w-02) 100%)` | [CSS 264](../console.css#L264) |
| `--opt-bg-rec` | `linear-gradient(180deg, var(--p-alpha-w-08) 0%, var(--p-alpha-w-04) 100%)` | [CSS 265](../console.css#L265) |
| `--opt-shadow` | `inset 0 1px 0 var(--p-alpha-w-06), 0 2px 4px var(--p-alpha-b-35)` | [CSS 266](../console.css#L266) |
| `--opt-shadow-active` | `inset 0 1px 0 var(--p-alpha-w-02), inset 0 1px 3px var(--p-alpha-b-55)` | [CSS 267](../console.css#L267) |
| `--opt-k-shadow` | `inset 0 1px 0 var(--border-specular-top), 0 2px 0 var(--p-alpha-b-50)` | [CSS 268](../console.css#L268) |
| `--glass-shadow` | `inset 0 1px 0 var(--p-alpha-w-10), inset 0 0 0 .5px var(--p-alpha-w-05), 0 2px 6px var(--p-alpha-b-35), 0 18px 44px -18px var(--p-alpha-b-50)` | [CSS 271](../console.css#L271) |
| `--track-line` | `var(--n-5)` | [CSS 272](../console.css#L272) |
| `--track-future-fill` | `var(--n-6)` | [CSS 273](../console.css#L273) |
| `--pip-off` | `var(--n-5)` | [CSS 274](../console.css#L274) |
| `--tick-off` | `var(--n-5)` | [CSS 275](../console.css#L275) |
| `--bar-track` | `var(--n-5)` | [CSS 276](../console.css#L276) |
| `--switch-track` | `var(--n-5)` | [CSS 277](../console.css#L277) |
| `--switch-track-on` | `var(--n-6)` | [CSS 278](../console.css#L278) |
| `--switch-knob` | `var(--n-8)` | [CSS 279](../console.css#L279) |
| `--switch-knob-on` | `var(--n-11)` | [CSS 280](../console.css#L280) |
| `--inset-well` | `inset 0 1px 2px var(--p-alpha-b-60)` | [CSS 283](../console.css#L283) |
| `--inset-input` | `inset 0 1px 2px var(--p-alpha-b-50)` | [CSS 284](../console.css#L284) |
| `--inset-field` | `inset 0 1px 3px var(--p-alpha-b-55)` | [CSS 285](../console.css#L285) |
| `--rim-gradient` | `linear-gradient(135deg, var(--p-alpha-w-30), var(--p-alpha-w-05) 38%, var(--p-alpha-w-05) 62%, var(--p-alpha-w-18))` | [CSS 288](../console.css#L288) |
| `--wordmark-gradient` | `linear-gradient(180deg, #F5F7FB 0%, #B9C0CD 55%, #8E97A8 100%)` | [CSS 290](../console.css#L290) |
| `--mask-opaque` | `#000000` | [CSS 293](../console.css#L293) |
| `--mask-dash` | `repeating-linear-gradient(90deg, var(--mask-opaque) 0 5px, transparent 5px 7px)` | [CSS 294](../console.css#L294) |
| `--grain` | `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` | [CSS 295](../console.css#L295) |
| `--fade-len` | `32px` | [CSS 298](../console.css#L298) |
| `--fade-start` | `0%` | [CSS 299](../console.css#L299) |
| `--fade-end` | `100%` | [CSS 300](../console.css#L300) |
| `--font-sans` | `"Geist", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif` | [CSS 303](../console.css#L303) |
| `--font-mono` | `"Geist Mono", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace` | [CSS 304](../console.css#L304) |
| `--fs-micro` | `11px` | [CSS 305](../console.css#L305) |
| `--fs-badge` | `11px` | [CSS 306](../console.css#L306) |
| `--fs-chart` | `11px` | [CSS 307](../console.css#L307) |
| `--fs-harness` | `11px` | [CSS 308](../console.css#L308) |
| `--fs-caption` | `12px` | [CSS 309](../console.css#L309) |
| `--fs-body` | `13px` | [CSS 310](../console.css#L310) |
| `--fs-title` | `15px` | [CSS 311](../console.css#L311) |
| `--fs-readout` | `22px` | [CSS 312](../console.css#L312) |
| `--fs-heading` | `17px` | [CSS 313](../console.css#L313) |
| `--fs-display` | `22px` | [CSS 314](../console.css#L314) |
| `--lh-tight` | `1.25` | [CSS 315](../console.css#L315) |
| `--lh-body` | `1.48` | [CSS 316](../console.css#L316) |
| `--fw-regular` | `400` | [CSS 317](../console.css#L317) |
| `--fw-medium` | `500` | [CSS 318](../console.css#L318) |
| `--fw-semibold` | `600` | [CSS 319](../console.css#L319) |
| `--fw-bold` | `700` | [CSS 320](../console.css#L320) |
| `--tracking-caps` | `.07em` | [CSS 321](../console.css#L321) |
| `--tracking-label` | `.05em` | [CSS 322](../console.css#L322) |
| `--tracking-tight` | `-0.018em` | [CSS 323](../console.css#L323) |
| `--tracking-brand` | `.12em` | [CSS 324](../console.css#L324) |
| `--s-1` | `4px` | [CSS 327](../console.css#L327) |
| `--s-2` | `8px` | [CSS 328](../console.css#L328) |
| `--s-3` | `12px` | [CSS 329](../console.css#L329) |
| `--s-4` | `16px` | [CSS 330](../console.css#L330) |
| `--s-5` | `20px` | [CSS 331](../console.css#L331) |
| `--s-6` | `24px` | [CSS 332](../console.css#L332) |
| `--s-8` | `32px` | [CSS 333](../console.css#L333) |
| `--s-10` | `40px` | [CSS 334](../console.css#L334) |
| `--r-xs` | `4px` | [CSS 339](../console.css#L339) |
| `--r-sm` | `6px` | [CSS 340](../console.css#L340) |
| `--r-md` | `8px` | [CSS 341](../console.css#L341) |
| `--r-lg` | `10px` | [CSS 342](../console.css#L342) |
| `--r-xl` | `12px` | [CSS 343](../console.css#L343) |
| `--r-deck` | `11px` | [CSS 344](../console.css#L344) |
| `--r-pill` | `999px` | [CSS 345](../console.css#L345) |
| `--shadow-1` | `0 8px 24px var(--p-alpha-b-35)` | [CSS 348](../console.css#L348) |
| `--shadow-2` | `0 18px 50px var(--p-alpha-b-50)` | [CSS 349](../console.css#L349) |
| `--blur` | `blur(10px) saturate(140%)` | [CSS 350](../console.css#L350) |
| `--dur-fast` | `120ms` | [CSS 353](../console.css#L353) |
| `--dur-base` | `200ms` | [CSS 354](../console.css#L354) |
| `--dur-slow` | `320ms` | [CSS 355](../console.css#L355) |
| `--ease-out` | `cubic-bezier(.2, .8, .2, 1)` | [CSS 356](../console.css#L356) |
| `--ease-in-out` | `cubic-bezier(.65, 0, .35, 1)` | [CSS 357](../console.css#L357) |
| `--ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | [CSS 358](../console.css#L358) |
| `--gap` | `12px` | [CSS 361](../console.css#L361) |
| `--topbar-h` | `48px` | [CSS 362](../console.css#L362) |
| `--rail-w2` | `44px` | [CSS 363](../console.css#L363) |
| `--panel-w` | `372px` | [CSS 364](../console.css#L364) |
| `--timeline-h` | `44px` | [CSS 365](../console.css#L365) |
| `--deck-h` | `58px` | [CSS 366](../console.css#L366) |
| `--tools-w` | `40px` | [CSS 367](../console.css#L367) |
| `--z-map-ui` | `10` | [CSS 370](../console.css#L370) |
| `--z-feedwing` | `15` | [CSS 371](../console.css#L371) |
| `--z-dock` | `20` | [CSS 372](../console.css#L372) |
| `--z-talon` | `30` | [CSS 373](../console.css#L373) |
| `--z-topbar` | `40` | [CSS 374](../console.css#L374) |
| `--z-popover` | `60` | [CSS 375](../console.css#L375) |
| `--z-toast` | `70` | [CSS 376](../console.css#L376) |
| `--z-modal` | `80` | [CSS 377](../console.css#L377) |
| `--z-boot` | `90` | [CSS 378](../console.css#L378) |

## Daylight overrides

| Token | Declaration | Source |
| --- | --- | --- |
| `--color-background-primary` | `#DCE3EA` | [CSS 1259](../console.css#L1259) |
| `--color-card-bg` | `linear-gradient(180deg, rgba(255, 255, 255, 0.97) 0%, rgba(246, 248, 251, 0.98) 100%)` | [CSS 1260](../console.css#L1260) |
| `--color-well` | `#EFF2F6` | [CSS 1261](../console.css#L1261) |
| `--color-rail` | `#12151B` | [CSS 1262](../console.css#L1262) |
| `--color-border-primary` | `rgba(15, 23, 36, 0.11)` | [CSS 1263](../console.css#L1263) |
| `--color-border-sub` | `rgba(15, 23, 36, 0.07)` | [CSS 1264](../console.css#L1264) |
| `--color-text-primary` | `#0E131B` | [CSS 1265](../console.css#L1265) |
| `--color-text-secondary` | `#4A5565` | [CSS 1266](../console.css#L1266) |
| `--color-shadow` | `0 14px 34px rgba(15, 23, 36, 0.12)` | [CSS 1267](../console.css#L1267) |
| `--bg-canvas` | `#DCE3EA` | [CSS 1270](../console.css#L1270) |
| `--bg-surface-1` | `#FFFFFF` | [CSS 1271](../console.css#L1271) |
| `--bg-surface-2` | `rgba(255, 255, 255, 0.97)` | [CSS 1272](../console.css#L1272) |
| `--bg-surface-3` | `#F8FAFC` | [CSS 1273](../console.css#L1273) |
| `--bg-glass` | `rgba(255, 255, 255, 0.93)` | [CSS 1274](../console.css#L1274) |
| `--bg-sunken` | `#EFF2F6` | [CSS 1275](../console.css#L1275) |
| `--bg-raised` | `#F3F6FA` | [CSS 1276](../console.css#L1276) |
| `--bg-hover` | `rgba(15, 23, 36, 0.05)` | [CSS 1277](../console.css#L1277) |
| `--bg-pressed` | `rgba(15, 23, 36, 0.09)` | [CSS 1278](../console.css#L1278) |
| `--border-subtle` | `rgba(15, 23, 36, 0.08)` | [CSS 1281](../console.css#L1281) |
| `--border-default` | `rgba(15, 23, 36, 0.12)` | [CSS 1282](../console.css#L1282) |
| `--border-strong` | `rgba(15, 23, 36, 0.24)` | [CSS 1283](../console.css#L1283) |
| `--border-specular-top` | `rgba(255, 255, 255, 0.90)` | [CSS 1284](../console.css#L1284) |
| `--outline-media-inset` | `rgba(15, 23, 36, 0.16)` | [CSS 1285](../console.css#L1285) |
| `--text-1` | `#0E131B` | [CSS 1288](../console.css#L1288) |
| `--text-2` | `#4A5565` | [CSS 1289](../console.css#L1289) |
| `--text-3` | `#525E70` | [CSS 1290](../console.css#L1290) |
| `--text-4` | `#5B6779` | [CSS 1291](../console.css#L1291) |
| `--text-inverse` | `#FFFFFF` | [CSS 1292](../console.css#L1292) |
| `--icon` | `#4A5565` | [CSS 1293](../console.css#L1293) |
| `--icon-strong` | `#0E131B` | [CSS 1294](../console.css#L1294) |
| `--talon` | `#0079A8` | [CSS 1297](../console.css#L1297) |
| `--talon-ink` | `#00668E` | [CSS 1298](../console.css#L1298) |
| `--talon-soft` | `rgba(0, 121, 168, 0.10)` | [CSS 1299](../console.css#L1299) |
| `--working` | `#155E95` | [CSS 1300](../console.css#L1300) |
| `--working-soft` | `rgba(21, 94, 149, 0.10)` | [CSS 1301](../console.css#L1301) |
| `--needs` | `#9A5800` | [CSS 1302](../console.css#L1302) |
| `--needs-soft` | `rgba(154, 88, 0, 0.10)` | [CSS 1303](../console.css#L1303) |
| `--done` | `#157A46` | [CSS 1304](../console.css#L1304) |
| `--done-soft` | `rgba(21, 122, 70, 0.10)` | [CSS 1305](../console.css#L1305) |
| `--critical` | `#C42B1E` | [CSS 1306](../console.css#L1306) |
| `--critical-soft` | `rgba(196, 43, 30, 0.09)` | [CSS 1307](../console.css#L1307) |
| `--idle` | `#647082` | [CSS 1308](../console.css#L1308) |
| `--focus-ring` | `0 0 0 2px var(--bg-surface-1), 0 0 0 4px var(--text-1)` | [CSS 1309](../console.css#L1309) |
| `--focus-halo` | `rgba(15, 23, 36, 0.12)` | [CSS 1310](../console.css#L1310) |
| `--tint-critical-bg` | `rgba(196, 43, 30, 0.09)` | [CSS 1313](../console.css#L1313) |
| `--tint-warning-bg` | `rgba(154, 88, 0, 0.10)` | [CSS 1314](../console.css#L1314) |
| `--tint-talon-bg` | `rgba(0, 121, 168, 0.10)` | [CSS 1315](../console.css#L1315) |
| `--tint-committed-bg` | `rgba(0, 136, 163, 0.10)` | [CSS 1316](../console.css#L1316) |
| `--tint-working-bg` | `rgba(21, 94, 149, 0.10)` | [CSS 1317](../console.css#L1317) |
| `--tint-done-bg` | `rgba(21, 122, 70, 0.10)` | [CSS 1318](../console.css#L1318) |
| `--map-cyan` | `#0079A8` | [CSS 1321](../console.css#L1321) |
| `--map-amber` | `#B4501E` | [CSS 1322](../console.css#L1322) |
| `--map-red` | `#C42B1E` | [CSS 1323](../console.css#L1323) |
| `--map-fire` | `#C2410C` | [CSS 1324](../console.css#L1324) |
| `--map-ok` | `#157A46` | [CSS 1325](../console.css#L1325) |
| `--map-sand` | `#7A5E1F` | [CSS 1326](../console.css#L1326) |
| `--state-proposed` | `#2E54B8` | [CSS 1327](../console.css#L1327) |
| `--state-expiring` | `var(--needs)` | [CSS 1328](../console.css#L1328) |
| `--state-committed` | `var(--map-cyan)` | [CSS 1329](../console.css#L1329) |
| `--state-lapsed` | `#5C6675` | [CSS 1330](../console.css#L1330) |
| `--state-draft` | `var(--map-amber)` | [CSS 1331](../console.css#L1331) |
| `--state-compromised` | `var(--map-red)` | [CSS 1332](../console.css#L1332) |
| `--viz-1` | `#C2410C` | [CSS 1333](../console.css#L1333) |
| `--viz-2` | `#2E54B8` | [CSS 1334](../console.css#L1334) |
| `--prov-measured` | `#155E95` | [CSS 1335](../console.css#L1335) |
| `--prov-modeled` | `#B4501E` | [CSS 1336](../console.css#L1336) |
| `--prov-authored` | `#4A5565` | [CSS 1337](../console.css#L1337) |
| `--btn-bg` | `linear-gradient(180deg, #FFFFFF 0%, #F4F6FA 100%)` | [CSS 1340](../console.css#L1340) |
| `--btn-shadow` | `inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 1px 2px rgba(15, 23, 36, 0.08)` | [CSS 1341](../console.css#L1341) |
| `--btn-shadow-active` | `inset 0 1px 2px rgba(15, 23, 36, 0.14)` | [CSS 1342](../console.css#L1342) |
| `--opt-bg` | `#FFFFFF` | [CSS 1343](../console.css#L1343) |
| `--opt-bg-rec` | `#0E131B` | [CSS 1344](../console.css#L1344) |
| `--opt-shadow` | `0 1px 2px rgba(15, 23, 36, 0.06)` | [CSS 1345](../console.css#L1345) |
| `--opt-shadow-active` | `inset 0 1px 2px rgba(15, 23, 36, 0.16)` | [CSS 1346](../console.css#L1346) |
| `--inset-well` | `inset 0 1px 2px rgba(15, 23, 36, 0.07)` | [CSS 1347](../console.css#L1347) |
| `--inset-input` | `inset 0 1px 2px rgba(15, 23, 36, 0.08)` | [CSS 1348](../console.css#L1348) |
| `--inset-field` | `inset 0 1px 2px rgba(15, 23, 36, 0.09)` | [CSS 1349](../console.css#L1349) |
| `--surface-inverse` | `#0E131B` | [CSS 1350](../console.css#L1350) |
| `--wordmark-gradient` | `linear-gradient(180deg, #0E131B 0%, #27303F 100%)` | [CSS 1351](../console.css#L1351) |
| `--shadow-1` | `0 8px 22px rgba(15, 23, 36, 0.10)` | [CSS 1352](../console.css#L1352) |
| `--shadow-2` | `0 14px 34px rgba(15, 23, 36, 0.14)` | [CSS 1353](../console.css#L1353) |
| `--glass-shadow` | `inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 12px 30px rgba(15, 23, 36, 0.11), 0 1px 2px rgba(15, 23, 36, 0.06)` | [CSS 1355](../console.css#L1355) |
| `--track-line` | `rgba(15, 23, 36, 0.18)` | [CSS 1356](../console.css#L1356) |
| `--track-future-fill` | `rgba(15, 23, 36, 0.24)` | [CSS 1357](../console.css#L1357) |
| `--pip-off` | `rgba(15, 23, 36, 0.16)` | [CSS 1358](../console.css#L1358) |
| `--tick-off` | `rgba(15, 23, 36, 0.14)` | [CSS 1359](../console.css#L1359) |
| `--bar-track` | `rgba(15, 23, 36, 0.12)` | [CSS 1360](../console.css#L1360) |
| `--switch-track` | `rgba(15, 23, 36, 0.20)` | [CSS 1361](../console.css#L1361) |
| `--switch-track-on` | `var(--talon)` | [CSS 1362](../console.css#L1362) |
| `--switch-knob` | `#FFFFFF` | [CSS 1363](../console.css#L1363) |
| `--switch-knob-on` | `#FFFFFF` | [CSS 1364](../console.css#L1364) |
| `--btn-primary-bg` | `var(--text-1)` | [CSS 1366](../console.css#L1366) |
| `--btn-primary-bg-hover` | `color-mix(in srgb, var(--text-1) 88%, var(--p-slate-12))` | [CSS 1367](../console.css#L1367) |
| `--btn-primary-bg-active` | `color-mix(in srgb, var(--text-1) 82%, var(--p-slate-12))` | [CSS 1368](../console.css#L1368) |
| `--btn-primary-border` | `color-mix(in srgb, var(--text-1) 85%, transparent)` | [CSS 1369](../console.css#L1369) |
| `--btn-primary-shadow` | `0 2px 6px var(--p-alpha-b-30)` | [CSS 1370](../console.css#L1370) |
| `--btn-primary-shadow-active` | `inset 0 1px 2px var(--p-alpha-b-45)` | [CSS 1371](../console.css#L1371) |

## Daylight body overrides

| Token | Declaration | Source |
| --- | --- | --- |
| `--color-background-primary` | `var(--p-day-bg)` | [CSS 1377](../console.css#L1377) |
| `--color-card-bg` | `var(--p-day-card-bg)` | [CSS 1378](../console.css#L1378) |
| `--color-well` | `var(--p-day-well)` | [CSS 1379](../console.css#L1379) |
| `--color-rail` | `var(--p-day-rail)` | [CSS 1380](../console.css#L1380) |
| `--color-border-primary` | `var(--p-day-border)` | [CSS 1381](../console.css#L1381) |
| `--color-border-sub` | `var(--p-day-border-sub)` | [CSS 1382](../console.css#L1382) |
| `--color-text-primary` | `var(--p-day-text-1)` | [CSS 1383](../console.css#L1383) |
| `--color-text-secondary` | `var(--p-day-text-2)` | [CSS 1384](../console.css#L1384) |
| `--color-shadow` | `var(--p-day-shadow)` | [CSS 1385](../console.css#L1385) |
| `--bg` | `var(--p-day-bg)` | [CSS 1386](../console.css#L1386) |
| `--bg-canvas` | `var(--p-day-bg)` | [CSS 1387](../console.css#L1387) |
| `--bg-surface-1` | `var(--p-day-surface-1)` | [CSS 1388](../console.css#L1388) |
| `--bg-surface-2` | `var(--p-day-surface-2)` | [CSS 1389](../console.css#L1389) |
| `--bg-surface-3` | `var(--p-day-surface-3)` | [CSS 1390](../console.css#L1390) |
| `--bg-glass` | `var(--p-day-glass)` | [CSS 1391](../console.css#L1391) |
| `--bg-sunken` | `var(--p-day-well)` | [CSS 1392](../console.css#L1392) |
| `--bg-raised` | `var(--p-day-raised)` | [CSS 1393](../console.css#L1393) |
| `--bg-hover` | `var(--p-day-hover)` | [CSS 1394](../console.css#L1394) |
| `--bg-pressed` | `var(--p-day-pressed)` | [CSS 1395](../console.css#L1395) |
| `--surface-glass` | `var(--p-day-glass)` | [CSS 1396](../console.css#L1396) |
| `--surface-solid` | `var(--p-day-surface-1)` | [CSS 1397](../console.css#L1397) |
| `--surface-card` | `var(--p-day-surface-2)` | [CSS 1398](../console.css#L1398) |
| `--surface-glass-strong` | `var(--p-day-surface-3)` | [CSS 1399](../console.css#L1399) |
| `--surface-raised` | `var(--p-day-raised)` | [CSS 1400](../console.css#L1400) |
| `--surface-hover` | `var(--p-day-hover)` | [CSS 1401](../console.css#L1401) |
| `--surface-pressed` | `var(--p-day-pressed)` | [CSS 1402](../console.css#L1402) |
| `--surface-sunken` | `var(--p-day-well)` | [CSS 1403](../console.css#L1403) |
| `--border` | `var(--p-day-border)` | [CSS 1404](../console.css#L1404) |
| `--border-subtle` | `var(--p-day-border-sub)` | [CSS 1405](../console.css#L1405) |
| `--border-default` | `var(--p-day-border)` | [CSS 1406](../console.css#L1406) |
| `--border-strong` | `var(--p-day-border-strong)` | [CSS 1407](../console.css#L1407) |
| `--text-1` | `var(--p-day-text-1)` | [CSS 1408](../console.css#L1408) |
| `--text-2` | `var(--p-day-text-2)` | [CSS 1409](../console.css#L1409) |
| `--text-3` | `var(--p-day-text-3)` | [CSS 1410](../console.css#L1410) |
| `--text-4` | `var(--p-day-text-4)` | [CSS 1411](../console.css#L1411) |
| `--shadow-2` | `var(--p-day-shadow-2)` | [CSS 1412](../console.css#L1412) |

## Media and component overrides

- [Wide TALON panel](../console.css#L389)
- [Reduced-motion timing and state](../console.css#L392)
- [Reduced transparency and increased contrast](../console.css#L407)
- [Viewport floor and compaction](../console.css#L1218)
- [TALON and decision geometry](../console.css#L590)
- [Crew deck and evidence drawer](../console.css#L900)
- [Final cascade for console surfaces](../console.css#L1532)
- [Map engine palette and HUD](../terrainEngine.ts)
