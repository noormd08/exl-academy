# EXL Academy - Product and UI Design Foundation

**Phase:** 12. **Status:** design proposal, ready for review; not implemented.

**Phase 22 update:** selector references below describe the historical Phase 12
snapshot/proposal. The visible learner selector has been removed; current selection is
URL-only. Use the [source-verified block audit](exl-academy-existing-block-audit.md)
for the current inventory, source gaps and replacement design recommendations.

This document defines an Enterprise + Premium Learning Experience for future My Hub blocks. It does not change the current page, EDS decorators, styles, authoring definitions, APIs, Gemini policy, catalog or synthetic fixtures. Phase 13 and subsequent implementation require explicit approval.

**Terminology:** **Existing** means verified in the current repository. **Proposed** means a future design recommendation. **Data gate** means a feature must not appear until its required, validated source and rendering contract exist. Field names in specifications describe future content concepts, not additions to current API or JSON schemas.

## 1. Design objectives and visual direction

- Retain the EXL shell, existing Roboto families and established ink/blue visual language.
- Give learning content a clear hierarchy: orientation, useful activity facts, an actionable next step, then discovery and development.
- Use whitespace, readable typography and consistent cards for a premium feel, rather than decorative gradients, large shadows, excessive badges or animation.
- Keep courses and learning programs visually distinguishable without suggesting program membership or completion rules.
- Make empty history a normal, truthful experience. Unknown data is not zero; missing progress is not a progress bar.
- Make every block useful independently and coherent when reordered or repeated.
- Preserve visible synthetic-demo provenance. A fictional profile is not an authenticated person; simulated skills and activity are not verified real-world accomplishments.

The local palette is a defensible starting point, **not a certification of the remote EXL brand system**. The shared header/navigation/footer are remote; their internals and complete production visual acceptance are not established by local source inspection. No new logo, illustration library or brand font is proposed.

## 2. Existing UI audit and reusable assets

### 2.1 Verified project structure and page modes

The frontend is vanilla JavaScript/CSS on AEM Edge Delivery Services, with block-scoped decorators and Universal Editor definitions. The sibling backend owns synthetic context, planning, semantic data, populated JSON and raw EDS HTML.

| Area | Existing behavior and source | Retain / design implication |
|---|---|---|
| Default My Hub | [Draft markup](../drafts/my-hub.plain.html) contains four `pl-*` roots inside a `pl-hub` section. [Closed plan](../scripts/pl-plan.js) hides all four; [layout controller](../scripts/pl-layout.js) applies CSS order/visibility, not content. | Do not replace the closed experience or reuse its CSS ordering as a new personalization policy. |
| Synthetic learner page | [Controller](../scripts/mock-learner-page.js) mounts one selector, a synthetic disclaimer, loading/error/retry states and detached results. It is local opt-in through `mockLearnerPage=1`. | Retain one controller, provenance, cancellation, stale-result protection and atomic insertion. |
| Existing For You | [Separate consumer](../scripts/mock-for-you.js) and [styles](../styles/mock-for-you.css) use their own catalog card presentation. `mockForYou=1` takes precedence over the learner-page flag. | Do not merge the consumers or restyle the old demo as an incidental change. |
| Page loader | [Entry script](../scripts/scripts.js) owns eager/lazy/delayed loading, button decoration and singleton shell guards. | Keep page ownership and the shell outside replaceable learner results. |
| EDS framework | [Framework](../scripts/aem.js) adds section/block wrappers and loaded markers. Its general loader catches module failures; a loaded marker alone is not proof of successful remote decoration. | Keep the framework unchanged. Future acceptance must verify the actual output, not only status attributes. |

The current learner page is intentionally a text-first integration demo, not the eight-block premium dashboard specified below. Existing activity Cards contain all joined records, not a Continue Learning filter or recommendation result.

### 2.2 Existing styling

| Convention | Verified source/value | Future reuse |
|---|---|---|
| Fonts | [Global styles](../styles/styles.css): Roboto body; Roboto Condensed headings, with Arial-based fallbacks. [Font faces](../styles/fonts.css): body 400/500/700; condensed 700; `font-display: swap`. | Reuse these families and actual loaded weights. Current 600-weight headings may be synthesized; propose condensed 700 for new headings. |
| Base colors | White page; `#f8f8f8` light surface; `#131313` text; `#505050` dark/secondary; `#3b63fb` links and `#1d3ecf` hover. | Alias existing variables rather than introduce an unrelated identity. |
| Actions | Global `.button.primary` is ink-filled, `.secondary` ink-outline, `.accent` blue-filled; pill radius `2.4em`. Authored strong/emphasis determines variants in the page loader. | Keep these meanings and shape. Blue is the local accent, not a reason to recolor every primary button. |
| Content width | Global section wrappers use a 1200px content maximum, 24px gutters below 900px and 32px above. Hub grid is one column, then two at 900px. | Retain the content maximum; document proposed new-surface gutters without changing the global rules. |
| Current learner spacing | [Integration CSS](../styles/mock-learner-page.css): 1200px results, 24px horizontal padding, 32px section gaps and explicit hidden controls. | Retain isolation and hidden-state behavior; consolidate spacing only in future approved styling. |
| Generic Cards | Square `#dadada` border, 16px body margin, 24px grid gaps, 257px minimum tracks, 4:3 cropped images. | Retain the image convention and low visual weight. Future tracks must shrink below 257px when needed; do not fix existing CSS in this phase. |
| Existing `pl-*` widgets | 12px outer radius, 20px padding, subtle `0 1px 2px`/6% shadow; local `#1473e6` accent; 6px progress tracks and 8px inner tiles. | Reuse visual ideas, not disabled data fetches, placeholder links, numeric clamping or unsupported readiness calculations. |
| Old For You cards | 10px radius, 20px padding, neutral border; 1/2/3 columns at base/600/900px. | Useful grid precedent, but still a separate consumer. |
| Loading | `pl-*` CSS includes animated gradient skeletons. Learner controller has live status text and safe errors. | Prefer a quiet static skeleton and the established status text; motion must be optional/reduced. |

Current global typography gets larger below 900px: body 22px and H1 55px, versus desktop 18px and 45px. The denser dashboard scale in section 4 is **proposed for future learning surfaces only**, not a global font-size correction.

### 2.3 All existing blocks and authoring boundaries

| Existing block | Actual source and authoring contract | Limitation relevant to the design |
|---|---|---|
| `cards` | [Decorator](../blocks/cards/cards.js), [CSS](../blocks/cards/cards.css), [definition](../blocks/cards/_cards.json). Direct rows become UL/LI; row cells are image/body cells. Item model has optional image reference and rich text. | No dedicated progress widget, enrollment behavior or URL resolver. Current populated Cards use one text body cell per row. |
| `columns` | [Decorator](../blocks/columns/columns.js), [CSS](../blocks/columns/columns.css), [definition](../blocks/columns/_columns.json). First-row cells determine `columns-N-cols`; template defaults to two columns/one row. | At least one row is necessary. Current three-summary-cell output is valid; authoring row/column settings are not the backend JSON schema. |
| `hero` | [Empty JS module](../blocks/hero/hero.js), [CSS](../blocks/hero/hero.css), [definition](../blocks/hero/_hero.json). Optional image, imageAlt and rich text; CSS controls rendering. | Image-oriented H1 is white, with 300px minimum height. Current profile-only output uses a dark inherited H2; do not place white text on an absent image. |
| `pl-todays-plan` | [JS](../blocks/pl-todays-plan/pl-todays-plan.js), [CSS](../blocks/pl-todays-plan/pl-todays-plan.css), [definition](../blocks/pl-todays-plan/_pl-todays-plan.json). | Discards authored rows, depends on disabled provider helpers, then hides. Empty authoring model; not a new mock-fed Continue Learning implementation. |
| `pl-recommended` | [JS](../blocks/pl-recommended/pl-recommended.js), [CSS](../blocks/pl-recommended/pl-recommended.css), [definition](../blocks/pl-recommended/_pl-recommended.json). | Same disabled-data/empty-model boundary. Catalog items are not recommendations; existing links resolve to `#`. |
| `pl-my-priorities` | [JS](../blocks/pl-my-priorities/pl-my-priorities.js), [CSS](../blocks/pl-my-priorities/pl-my-priorities.css), [definition](../blocks/pl-my-priorities/_pl-my-priorities.json). | Existing browser priority buckets are not approved backend selection rules for new blocks. |
| `pl-cohort-readiness` | [JS](../blocks/pl-cohort-readiness/pl-cohort-readiness.js), [CSS](../blocks/pl-cohort-readiness/pl-cohort-readiness.css), [definition](../blocks/pl-cohort-readiness/_pl-cohort-readiness.json). | Requires explicit instances/sub-learning-object relationships not present in current fixtures. Its calculation is not a future Learning Path contract. |
| `fragment` | [JS](../blocks/fragment/fragment.js), [CSS](../blocks/fragment/fragment.css), [definition](../blocks/fragment/_fragment.json): reference, fetching and recursive section decoration. | Specialized loader, not an eligible backend-populated learning block. |
| `header` | [Local wrapper](../blocks/header/header.js), [CSS placeholder](../blocks/header/header.css); no local authoring definition. Remote navigation is inside `exl-header` shadow DOM. | Document-level learning styles cannot govern its internal navigation. Keep the singleton remote shell and its existing local override hook. |
| `footer` | [Local wrapper](../blocks/footer/footer.js), [CSS placeholder](../blocks/footer/footer.css); no local authoring definition. Remote footer uses light DOM. | No locally verified footer design inventory. Keep ownership and loading unchanged. |

[Shared ALM helpers](../scripts/pl-alm.js) explicitly reject browser content access; do not reactivate them. [Session callbacks](../scripts/utils/session.js) report signed-out. [Environment mapping](../scripts/utils/env-config.js) selects EXL development for localhost; it is not proof of production-shell acceptance.

[Default image](../models/_image.json), [title](../models/_title.json), [button](../models/_button.json) and [section](../models/_section.json) authoring models are reusable precedents. The section filter lists only existing blocks. Aggregation uses [model](../models/_component-models.json), [definition](../models/_component-definition.json) and [filter](../models/_component-filters.json) inputs. New definitions and filters are later work, not a stylesheet-only addition.

Local assets include four Roboto WOFF2 files and a [search icon](../icons/search.svg), but no approved learning thumbnail, category-icon or earned-badge inventory. Do not reuse search imagery as fictional category artwork.

## 3. Recommended design tokens

All names below are **proposed** `--exl-learning-*` variables for a future owned learning surface. They are not installed in `:root`, the shell or existing blocks. "Alias" means reuse an observed global token; "new" means a proposed value requiring review.

### 3.1 Color tokens

| Proposed variable | Recommended value | Basis / usage |
|---|---|---|
| `--exl-learning-color-brand` | `var(--link-color)` / `#3b63fb` | Alias of existing local accent; provisional brand alignment, not a new official logo palette. |
| `--exl-learning-color-brand-strong` | `var(--link-hover-color)` / `#1d3ecf` | Alias; hover, focus and links on pale accent surfaces. |
| `--exl-learning-color-accent-soft` | `#eef2ff` | New, restrained emphasis surface; not a full-page gradient. |
| `--exl-learning-color-page` | `var(--background-color)` / white | Alias; keep the existing white page. |
| `--exl-learning-color-section` | `var(--light-color)` / `#f8f8f8` | Alias; optional secondary band, not every repeated block. |
| `--exl-learning-color-card` | `var(--background-color)` / white | Alias; all ordinary card surfaces. |
| `--exl-learning-color-text` | `var(--text-color)` / `#131313` | Alias; titles, primary text and primary-action fill. |
| `--exl-learning-color-text-secondary` | `var(--dark-color)` / `#505050` | Alias; descriptions and supporting copy. |
| `--exl-learning-color-text-muted` | `#6b6b6b` | Observed in `pl-*`; metadata, never low-opacity essential text. |
| `--exl-learning-color-border` | `#dadada` | Observed generic Cards border; decorative separators only. |
| `--exl-learning-color-control-border` | `#767676` | New; meaningful control outlines need stronger contrast than decorative borders. |
| `--exl-learning-color-success` / `--exl-learning-color-success-soft` | `#166534` / `#ecfdf3` | New; explicit completed/earned facts plus text, not inferred success. |
| `--exl-learning-color-warning` / `--exl-learning-color-warning-soft` | `#92400e` / `#fffbeb` | New; explicit attention-needed state, not ordinary unknown data. |
| `--exl-learning-color-error` / `--exl-learning-color-error-soft` | `#b91c1c` / `#fef2f2` | New; actionable failure text and restrained alert surface. |
| `--exl-learning-color-progress` / `--exl-learning-color-progress-track` | `#3b63fb` / `#e6e6e6` | Existing accents/track precedent; active progress only with a supplied percentage. |
| `--exl-learning-color-complete` | `#166534` | New; completion indicator when explicitly 100%/COMPLETED. |
| `--exl-learning-color-focus` | `#1d3ecf` | Existing dark blue; use a white separation ring around dark controls. |

**Actions:** primary remains ink/white; secondary ink-outline; accent blue/white is reserved for one dominant action in a Spotlight occurrence. Do not also promote every card CTA to accent. A secondary color is a neutral ink tone, not a competing decorative brand hue.

### 3.2 Measured contrast recommendations

Ratios below use the WCAG sRGB relative-luminance calculation, rounded to two decimals. They validate these **pairs**, not an implemented interface.

| Pair | Ratio | Intended use |
|---|---:|---|
| `#131313` on white | 18.58:1 | Primary text / inverse primary-action pair |
| `#505050` on white | 8.06:1 | Supporting text |
| `#6b6b6b` on `#f8f8f8` | 5.02:1 | Small metadata |
| `#3b63fb` on white | 4.81:1 | Links / accent-action inverse pair |
| `#1d3ecf` on `#eef2ff` | 7.11:1 | Link/focus on pale brand surface |
| `#166534` on `#ecfdf3` | 6.76:1 | Success text |
| `#92400e` on `#fffbeb` | 6.84:1 | Warning text |
| `#b91c1c` on `#fef2f2` | 5.91:1 | Error text |
| `#767676` on `#f8f8f8` | 4.28:1 | Control boundary, meeting the 3:1 non-text target |
| `#3b63fb` on `#e6e6e6` | 3.86:1 | Progress fill versus track |

Use the dark-blue token, not ordinary blue, for normal-sized links on the pale brand surface. Existing `#2d9d78` on white is only 3.38:1: retain it as historical decorative precedent, not new normal-sized success text.

### 3.3 Shape, elevation and interaction tokens

| Proposed variable | Value / rule | Basis |
|---|---|---|
| `--exl-learning-radius-card` | 12px | Existing `pl-*` outer-card precedent; new blocks only |
| `--exl-learning-radius-inner` | 8px | Existing inner-tile precedent |
| `--exl-learning-radius-pill` | 999px | Status/tag/progress shape; not a clickable badge by default |
| `--exl-learning-radius-button` | 2.4em | Existing global button shape |
| `--exl-learning-shadow-card` | `0 1px 2px rgb(0 0 0 / 6%)` | Existing restrained shadow; optional, not stacked on every inner element |
| `--exl-learning-border-width` | 1px | Decorative card outline |
| `--exl-learning-focus-width` / `--exl-learning-focus-offset` | 3px / 3px | New visible focus recommendation; white separation where required |
| `--exl-learning-target-min` | 44px | Comfortable touch/action height |
| `--exl-learning-progress-height` | 6px | Existing progress-track scale, with numeric text |

No default card transform, parallax, auto-advancing carousel, animated KPI count or celebratory effect. Hover may change the border/action color without moving layout. Do not rely on hover for content or actions.

## 4. Typography, layout and spacing

### 4.1 Typography scale

Use `--exl-learning-font-body: var(--body-font-family)` and `--exl-learning-font-heading: var(--heading-font-family)` as proposed aliases. Set new condensed headings to the available 700 weight; body uses 400, actions 500, strong data 700. No new font downloads.

| Role / proposed size token | Desktop | Tablet | Mobile | Family / line height |
|---|---:|---:|---:|---|
| Page H1 / `--exl-learning-type-page` | 44px | 36px | 32px | Heading 700 / 1.25 |
| Section/block H2 / `--exl-learning-type-section` | 28px | 24px | 22px | Heading 700 / 1.25 |
| Card H3 / `--exl-learning-type-card` | 20px | 20px | 18px | Heading 700 / 1.3 |
| KPI value / `--exl-learning-type-kpi` | 32px | 30px | 28px | Heading 700 / 1.2 |
| Body / `--exl-learning-type-body` | 18px | 16px | 16px | Body 400 / 1.6 |
| Metadata / `--exl-learning-type-meta` | 14px | 14px | 14px | Body 400 or 500 / 1.5 |
| Action / `--exl-learning-type-action` | 16px | 16px | 16px | Body 500 / 1.25 minimum |

These are scoped design proposals. Preserve the current H1/disclaimer until its future presentation is approved. Use one page H1, then block H2 and item H3; a reorder must not create extra H1s. Keep titles fully readable and allow wrapping; do not clip the only available name or CTA label.

### 4.2 Spacing and alignment

Recommended `--exl-learning-space-1` through `--exl-learning-space-10`: **4, 8, 12, 16, 20, 24, 32, 40, 48, 64px**. Values already appear individually in local styles; this shared scale is proposed.

| Layout token / purpose | Recommendation |
|---|---|
| `--exl-learning-content-max` | 1200px usable content maximum, retaining the existing section convention |
| `--exl-learning-gutter` | 16px mobile, 24px tablet, 32px desktop |
| `--exl-learning-section-gap` | 32px mobile/tablet; 48px desktop |
| `--exl-learning-grid-gap` | 16px mobile; 20px tablet; 24px desktop |
| `--exl-learning-card-padding` | 20px mobile/tablet; 24px desktop |
| Heading to supporting copy / to content | 8px / 24px desktop, 16px mobile |
| Metadata spacing | 8px within a row; 12px between content groups |

Gutters are applied **once** by the future owned page surface, not cumulatively to EDS-generated wrappers. The outer border-box width includes gutters; usable content is at most `min(1200px, viewport minus both gutters)`. New block internals align to that same content edge. This does not rewrite current global section padding.

Desktop can use a conceptual 12-column composition grid, tablet six, mobile one main column. Card tracks use shrinkable widths and `min-width: 0`; no fixed 257px minimum may force overflow on narrower content. Keep logical DOM order; do not use dense grid packing or CSS `order` to make visual and keyboard order diverge.

## 5. Reusable UI patterns

| Pattern | Proposed treatment | Data / interaction guard |
|---|---|---|
| Course card | Optional 4:3 thumbnail, H3 title, description, type/status row, available metadata, optional action at the bottom | Explicit `course` identity; no invented duration, difficulty, skill or URL |
| Learning-program card | Same visual system with a visible "Learning program" label | Preserve `learningProgram` identity; no assumed module count, sequence or program progress |
| Progress bar | 6px track, blue partial progress, dark-green complete state, visible percentage | Explicit finite numeric progress; missing value has text "Progress unavailable", not a zero-width bar |
| Status label | Compact plain-language text and restrained neutral/blue/green treatment | ENROLLED = enrolled/not started; STARTED = in progress; COMPLETED = completed; never color alone |
| Category tag | Small wrapping text label, neutral surface and sufficient contrast | Explicit taxonomy; interests or title keywords do not establish a category |
| Button/link | Existing primary/secondary/accent meanings; underlined inline links; visible focus | Navigation uses a real approved URL; local state changes use a button. No `#` or disabled success-shaped CTA for an absent destination |
| KPI card | Value, precise metric/domain label and optional unit; no animated count | Preserve numeric zero; omit or explicitly label unavailable metrics without substituting zero |
| Empty state | Heading plus one concise truthful explanation; optional useful, valid action | Distinguish known-empty data from missing/failed data; do not fabricate cards |
| Loading state | Static content-shaped skeleton and one polite status announcement | No random percentages, sample achievements or old learner content |
| Error state | Safe explanation and appropriate Retry/reload action | Preserve existing error semantics; never display provider diagnostics or replace failure with a fallback plan |
| Thumbnail container | Reserved aspect ratio only when useful; optimized picture with supplied alt text | Approved source only; absent image gives a text-first card or neutral surface, not a new asset path |

Show one clear card action rather than make both the entire card and several nested links competing tab stops. Maintain consistent image/body alignment within a group. Card heights may align with flexible body layout, not hard heights that clip long content.

## 6. Proposed My Hub composition

This is a **reference hierarchy, not a forced plan**. The eight blocks are a future inventory, not eight mandatory simultaneous occurrences. Current plans remain one to six occurrences of the three existing eligible blocks; there is no Hero-first or Spotlight-first runtime rule.

| Proposed block | Emphasis / typical position | Layout recommendation |
|---|---|---|
| Learning Spotlight | Strongest orientation emphasis, usually near the top when useful | Full content width; optional internal text/media split |
| Learning Stats | Early, compact supporting overview | Full width, 2-4 available KPI tiles |
| Continue Learning | Strong action emphasis when STARTED courses exist | Full width, course grid |
| Recommended Learning | Secondary discovery after current activity | Full width, course/program grid |
| Learning Path | Development context, only with an explicit path | Full width or paired with an adjacent Skills occurrence on large desktop |
| Skills Development | Secondary development context | Full width or compatible large-desktop pairing |
| Explore Categories | Lower discovery area | Full width, compact category grid |
| Achievements | Lower reflective area, not an invented gamification banner | Full width, completion/award grid |

Illustrative desktop composition; bracketed content is a placeholder, not a learner claim:

```text
Existing singleton EXL header/navigation
Page H1 + synthetic notice + learner selector
---------------------------------------------------------
Learning Spotlight: [profile text] | [approved feature]
---------------------------------------------------------
Learning Stats: [available KPI] [available KPI] [...]
---------------------------------------------------------
Continue Learning: [course] [course] [course]
---------------------------------------------------------
Recommended Learning: [course/program] [item] [item]
---------------------------------------------------------
Learning Path [explicit sequence] | Skills [supplied data]
---------------------------------------------------------
Explore Categories: [category] [category] [...]
---------------------------------------------------------
Achievements: [explicit completion/award] [...]
Existing singleton EXL footer
```

On mobile, stack in the same logical order. Pair sections only if adjacent in the validated plan, available and spacious enough; otherwise each gets a full row. Do not move a lower occurrence ahead of another to fill a gap.

**No-data behavior:** remove omitted sections without leaving an empty visual band. Preserve semantic reasons/indexes. Useful profile text, explicit zero statistics or an approved category inventory may remain independently. A failed data source must not become an empty success. The existing all-omitted page remains a truthful plain empty state.

**Repetition:** identical content does not earn a stronger visual treatment. Future repeated sections need explicit distinct context, such as a supplied subject group or separate path, and distinct accessible heading/occurrence identity. Reuse the same card system; avoid repeating full Spotlight artwork, background bands or large titles. Design discouragement does not alter existing registry repeatability.

## 7. Eight proposed block specifications

The candidate names are documentation only. None is currently registered, planner-eligible, modeled or rendered by the existing pipeline. Required fields below are requirements for a future **ready variant**, not a reason to invent data.

### 7.1 Learning Spotlight

**Candidate:** `learning-spotlight`. **Purpose:** orient the learner and, when explicitly supplied, highlight one learning opportunity.

**Layout and hierarchy**
- H2 plus concise profile-supported text. A future learner-name greeting is optional and requires an explicit approved profile field; the current profiles have no learner names.
- Two proposed variants: text-only profile overview, or profile overview with a selected feature. The variants must later be modeled and validated explicitly.
- Desktop feature variant: text around two-thirds of the available row, featured course/program around one-third. Keep one dominant CTA inside the feature.
- Title precedes description; type and available metadata follow. Optional approved image sits above the feature body, never behind unprotected text.

| Content concept | Requirement | Current availability / data gate |
|---|---|---|
| Block heading and profile-supported copy | Required for overview | Role/persona/interests are available; neutral editorial heading is allowed, not an invented personal greeting |
| Featured item ID, title and exact type | Required only for feature variant | Catalog identity exists, but an approved feature selection/source does not |
| Featured description | Optional | Preserve available catalog description; do not generate a replacement when blank |
| Image and alt text | Optional pair | No approved catalog image source currently |
| CTA label and destination | Optional pair | No approved course/program destination currently |
| Name, achievement or goal text | Optional only with explicit future source | Absent from current supported profile; not generated by the planner |

**Responsive:** at 900px and above, use a split only if both parts fit; tablet/mobile stack overview then feature. Suggested feature media is 16:9 when an approved asset suits that crop; otherwise use the common 4:3 frame or `contain` for meaningful diagrams. No fixed hero height on text-only content.

**Empty/loading/error:** missing feature uses the explicitly supported overview variant, not another arbitrary catalog item. Missing required overview data is blocked/omitted. Loading uses a short text skeleton; failure uses the shared safe error policy, not a fabricated welcome. Image absence omits media and CTA absence omits the action.

**EDS/acceptance:** future authoring must distinguish overview/feature content and optional image/CTA pairs. Do not rename or modify existing Hero. Accept only one selected feature, readable text without an image, and no duplicate page H1 or invented recommendation.

### 7.2 Learning Stats

**Candidate:** `learning-stats`. **Purpose:** present an immediately understandable activity overview.

**Layout and hierarchy:** H2/supporting line followed by equal-weight KPI cards with a large value, a precise label and optional unit. Keep course statistics separate from learning-program statistics; an overall mixed count must say "Learning activity", not "Courses".

| Metric/content concept | Requirement | Current availability / data gate |
|---|---|---|
| Block heading and metric identity/domain/label | Required | Controlled presentation labels; each value must identify its source domain |
| Enrolled courses | Required when course summary is available | `summary.courses.enrolled` is exact ENROLLED state; label "Enrolled (not started)", not all historical enrollments |
| Completed courses | Required when course summary is available | Exact COMPLETED course count |
| In-progress courses | Optional useful current metric | Exact STARTED course count; does not replace the meaning of enrolled |
| Learning hours | Optional | Unavailable; course duration or duration multiplied by progress is not recorded learning time |
| Skills developed | Optional | Unavailable; profile/simulated skills are not earned skill outcomes |
| Catalog totals / program activity | Optional separate summary | Available; visually separate catalog size from learner participation |

**Responsive:** desktop shows 2-4 supported KPI cards per row; tablet two; mobile two from 360px, one below that. With only two valid metrics, show two rather than manufacture four. Unknown optional metrics are omitted by default; if a future explicit availability model permits a visible tile, use "Not available" without a number.

**Empty/loading/error:** known empty activity displays real zero counts and retains catalog totals when included. Missing summaries are blocked, not zero. Skeletons reserve tile shapes without sample values. A failed metric source follows the approved error/availability policy.

**EDS/acceptance:** future metric items need explicit numeric value/unit/domain semantics, not the current Columns JSON renamed. Zero, unavailable and error must be distinguishable; no learner hours or skills are inferred.

### 7.3 Continue Learning

**Candidate:** `continue-learning`. **Purpose:** help resume explicit in-progress courses.

**Layout and hierarchy:** H2, concise supporting text, then common course cards. Image, H3 title/type, available metadata, percentage/progress and optional Resume action appear in that order. Keep progress and action in consistent lower positions without fixed-height clipping.

| Content concept | Requirement | Current availability / data gate |
|---|---|---|
| Course ID, title and type | Required per item | Actual catalog join; type must be course for this specification |
| STARTED state and progress | Required per item | Explicit activity, strictly between 0 and 100; the current Developer has one qualifying course |
| Description, thumbnail/alt, duration | Optional | Description available; approved thumbnail/duration absent |
| Resume label/destination | Optional pair | Resume appears only when a valid approved destination exists |
| Ordering/group label | Required if the future design requests a prioritized group | Backend selection/order policy requires later approval; not computed by the new frontend |

**Responsive:** desktop three cards, tablet two, mobile one. A future initial window of three courses is suggested; additional items require explicit count and an approved View all destination or accessible expansion. Do not silently truncate current Cards data.

**Empty/loading/error:** a known empty active-course list may use the future message "No learning in progress" if a later empty-state contract supports it; current empty/blocked sections remain omitted. Never insert a zero-progress ENROLLED course to fill the block. Missing activity is unavailable, not no active courses. Loading is static; Resume is never shown while its item is loading.

**EDS/acceptance:** model course activity and action separately; progress requires a later approved accessible rendering representation. Do not copy legacy `loUrl()` placeholders, clamping or disabled ALM helpers. Developer can show its explicit 40%; Business/Manager have no qualifying course in current data.

### 7.4 Recommended Learning

**Candidate:** `recommended-learning`. **Purpose:** offer clearly sourced, relevant courses and learning programs.

**Layout and hierarchy:** H2/supporting text, then common cards with a visible type label. Place optional category/difficulty labels above supporting duration/skills metadata; preserve readability over tag density. One Explore/View details action is secondary to current-learning actions.

| Content concept | Requirement | Current availability / data gate |
|---|---|---|
| Selected item ID, title and course/program type | Required per item | Catalog join exists; an approved recommendation source/selection rule does not |
| Recommendation provenance/context | Required for a recommendation claim | Future explicit synthetic recommendation source; Gemini block selection is not item recommendation |
| Description | Optional | Preserve the catalog value |
| Category, difficulty, duration, related skills | Optional independently | No current catalog fields establish these |
| Thumbnail/alt, action label/destination | Optional pairs | Require approved sources and URL validation |

**Responsive:** desktop three columns, tablet two, mobile one; ordinary wrapping grid, not an auto-scrolling carousel. Suggested future initial window: six items desktop, four tablet, three mobile, with explicit access to remaining results. A learning program uses the same card dimensions, not an assumed course/module collage.

**Empty/loading/error:** no valid recommendations means omit or use a later approved explicit empty message. Do not promote a catalog list to recommendations or enroll the learner. Unknown metadata is absent, not "Beginner", "30 min" or a fabricated skill tag. Failed recommendation data is blocked/error.

**EDS/acceptance:** future item and provenance fields, optional metadata and image/action safety need dedicated contracts. No inferred course/program membership, enrollment or completion; no replacement recommendation selected by the decorator.

### 7.5 Learning Path

**Candidate:** `learning-path`. **Purpose:** explain an explicitly defined ordered journey and its actual milestones.

**Layout and hierarchy:** H2, path title/summary and an ordered sequence with a readable step title, explicit state and any supplied relationship information. Prefer a vertical ordered list; a short horizontal desktop sequence is optional only when it fits without scrolling and preserves the same reading order.

| Content concept | Requirement | Current availability / data gate |
|---|---|---|
| Path identity/title and ordered step references | Required | No current approved path or program membership source |
| Step title and catalog reference/type | Required per learning-object step | Resolve actual referenced items, not title matching |
| Step progress/completion | Optional explicit facts | Use that step's own supplied activity; do not infer from sequence position |
| Path-level progress | Optional | Explicit aggregate definition/value required; do not average course percentages |
| Milestones and prerequisites | Optional | Explicit ordered milestone/relation records required |
| Locked/available state and explanation | Optional | Explicit access/prerequisite decision required; missing information is neither locked nor unlocked |
| Learning action | Optional pair | Approved destination for that step |

**Responsive:** full width on mobile/tablet and smaller desktop. At 1200px+, may share a row with an adjacent Skills block when sufficient space exists. Always use a vertical sequence on mobile; long paths stay vertical on all sizes. A future initial five-step window needs an accessible Show all control rather than hidden mandatory steps.

**Empty/loading/error:** absent path definition is unavailable/blocked, not an empty timeline with invented milestones. Known empty assigned paths may have a later approved message. Loading uses neutral rows; error does not turn steps into locked states. A course description or learning-program ID cannot create a path.

**EDS/acceptance:** a future ordered-item/relationship model is required. Do not reuse `pl-cohort-readiness` membership/readiness calculations. Accessible state text must accompany any completion mark or connector.

### 7.6 Skills Development

**Candidate:** `skills-development`. **Purpose:** show supplied skills without suggesting unsupported assessments.

**Layout and hierarchy:** H2, provenance-aware supporting text, and compact skill rows/cards. Skill name comes first, then category if supplied, then explicit proficiency or "Not assessed". Related learning is a separate optional subsection/action.

| Content concept | Requirement | Current availability / data gate |
|---|---|---|
| Skill label and provenance | Required per item | Current profile skills are explicitly simulated; retain that label |
| Skill category | Optional | Future explicit taxonomy, not inferred from a role/title |
| Proficiency value and defined scale | Optional pair | No current assessment/proficiency source |
| Assessment date/evidence or progression history | Optional | Explicit records required; no default date or trend |
| Related course/program references | Optional | Approved skill-learning relationship and valid catalog references |
| Related learning action | Optional pair | Approved destination |

**Responsive:** two skill-card columns on spacious desktop, one on tablet/mobile; compact lists may stay one column everywhere. Suggested future initial display: six supplied skills, with explicit expansion if needed. Full labels wrap; do not turn long names into unexplained abbreviations.

**Empty/loading/error:** skills with no proficiency get neutral "Not assessed" text, not a 0% bar or Beginner rating. The current demo can support a "Simulated skills" variant, not "Skills earned". Missing skill data is distinct from a known empty list. Loading/error never display sample proficiency.

**EDS/acceptance:** proficiency indicators need a defined scale and accessible text; they are not course progress bars. Preserve the distinction between interest, simulated/self-declared skill, assessment and earned outcome.

### 7.7 Explore Categories

**Candidate:** `explore-categories`. **Purpose:** provide accessible discovery through an approved subject taxonomy.

**Layout and hierarchy:** H2/supporting line and compact category tiles with a label, optional short description and optional approved icon/image. The label remains primary. Category navigation is a clear single action, not a decorative clickable surface with no destination.

| Content concept | Requirement | Current availability / data gate |
|---|---|---|
| Category identity and label | Required per tile | No current approved catalog taxonomy; profile interests are not category records |
| Description | Optional | Authored/approved taxonomy text only |
| Image/icon and accessible label/alt | Optional | Approved asset inventory required; absent assets use text-first tiles |
| Course/program/item count | Optional | Explicit taxonomy count with a precise domain label |
| Explore destination | Optional | Approved category route; do not invent URL slugs |

**Responsive:** four tiles per row on desktop, two on tablet/mobile from 360px, one below 360px. Suggested future initial display: eight categories on desktop and four on smaller screens with an explicit expansion/valid View all route. Optional square media fits its tile; avoid fixed-width cards or a horizontal scrolling requirement.

**Empty/loading/error:** a known empty taxonomy can use a later approved no-categories message; a missing taxonomy blocks discovery content. No role-derived invented category or random icon fills the gap. Loading uses neutral tiles without fake labels; failure preserves a safe unavailable state.

**EDS/acceptance:** category records and navigation need later content/URL contracts. Existing `search.svg` remains a search asset, not a category artwork library. Count labels must not imply enrollment.

### 7.8 Achievements

**Candidate:** `achievements`. **Purpose:** reflect explicit learning completions and, only when supplied, earned awards.

**Layout and hierarchy:** H2 plus concise provenance-aware text; calm completion/achievement cards, not a gamified banner. Distinguish two future content variants: learning-completion facts and verified award/certificate records.

| Content concept | Requirement | Current availability / data gate |
|---|---|---|
| Accomplishment identity/title and supporting evidence | Required per item | Explicit completed learning can support a completion fact; it is not automatically a badge |
| Completion learning-object reference/state | Required for completion variant | Current Developer and Manager each have one explicit synthetic completed course |
| Award identity and earned status/provenance | Required for award variant | No current earned-award source |
| Achievement/completion date | Optional | Explicit event date only; current fixtures do not provide it |
| Badge image/alt | Optional | Approved official award asset; no invented trophy or seal |
| Certificate reference/action | Optional pair | Actual certificate record and approved destination required |
| Unearned achievement definition | Optional | Explicit approved award inventory/status; absence is not an unearned badge |

**Responsive:** desktop three cards, tablet two, mobile one. Suggested future initial display: three accomplishments, with explicit access to more. Optional badge/certificate media is square and contained rather than cropped. Long certificate/learning titles wrap.

**Empty/loading/error:** a verified empty history can have a later approved neutral message without fake milestones. Missing award data does not produce "No achievements earned" or locked badges. Loading/error never display an earned-looking seal. Current completions must remain labeled synthetic/demo learning completions.

**Earned versus unearned:** an explicitly earned record may use success text plus its status/date. An explicitly unearned definition uses neutral outline plus "Not earned", never opacity alone or a completion tick. Do not invent unearned records to populate a grid.

**EDS/acceptance:** completion and award variants need separate evidence validation. A COMPLETED course is not proof of a certificate, developed skill, badge or achieved goal.

## 8. Shared block rules and EDS compatibility

### 8.1 Visual and interaction rules

1. Each block has an H2 and optional supporting paragraph; cards/steps use H3. Align headings, metadata, card bodies and actions to the shared spacing system.
2. Use the same 12px radius, light border and restrained elevation for all new card families. An emphasized section uses hierarchy and at most one pale surface, not heavier nested shadows.
3. Course/program images use 4:3; Spotlight may use an appropriate 16:9 feature; category/award assets use 1:1. Text remains readable without every image. Do not reserve a huge blank hero when media is absent.
4. Keep description, type/category and activity metadata visibly distinct. Do not make metadata look like an action unless it actually is one.
5. Preserve actual numeric values and source text. Invalid state/progress data is rejected, not rounded/clamped into a valid record. Display formatting must not change semantic values.
6. Loading, known-empty, unavailable and error use the patterns in section 5. Proposed per-block empty messages require an explicitly approved future rendering policy.
7. Links need validated destinations and descriptive names. Native buttons handle local actions; support Enter/Space, visible focus and a recommended 44px target.
8. Do not place learner data in the global shell or replace the shell during learner changes. Clear stale learner content, preserve selector focus and announce status once.
9. No gradients/animations by default; reduce optional motion with the user's reduced-motion preference. No auto-playing media or forced horizontal carousel.

### 8.2 Current contracts that must remain unchanged

| Phase | Existing source/contract | Compatibility boundary |
|---|---|---|
| 5 registry | [Registry](../../exl-academy-backend/actions/eds-block-registry/registry.js): ten entries; only `cards`, `columns`, `hero` eligible; all three repeatable | Eight candidate names are not eligible by appearing in this document. Initial readiness metadata intentionally remains pending; inspected Phase 7-9 implementations exist separately. |
| 6 plan | [Validator](../../exl-academy-backend/actions/eds-block-planner/validation.js): schema version 1, exact eligible names, 1-6 occurrences | No forced ordering, mandatory Spotlight/Hero or silent increase to eight. |
| 7 semantic data | [Service](../../exl-academy-backend/actions/eds-block-orchestrator/service.js) and [handlers](../../exl-academy-backend/actions/eds-block-orchestrator/handlers.js): ordered ready/empty/blocked results with reasons | Cards joins all explicit activity; Columns retains three summaries; Hero exposes supported profile fields. New selection rules are later work. |
| 8 populated JSON | [Service](../../exl-academy-backend/actions/eds-block-populator/service.js), [populators](../../exl-academy-backend/actions/eds-block-populator/populators.js), [validation](../../exl-academy-backend/actions/eds-block-populator/validation.js) | Text heading/paragraph/facts only; no markup, URLs, assets or unexpected fields. Current cards use one body cell/row, Columns one three-cell row, Hero H2/facts. |
| 9 HTML | [Service](../../exl-academy-backend/actions/eds-html-renderer/service.js), [templates](../../exl-academy-backend/actions/eds-html-renderer/renderers.js), [validation](../../exl-academy-backend/actions/eds-html-renderer/validation.js) | Ready sections render; empty/blocked sections are recorded omissions at original indexes. Raw grammar is div/H2/H3/p/strong with exact block class; no links, pictures, buttons or progress elements. |
| 10 frontend | [Parser/API](../scripts/mock-learner-page-api.js) and [local adapter](../scripts/mock-learner-eds.js) | Strictly accepts current three names/structures, reconstructs safe DOM, preloads local JS/CSS before shell mutation and retains decorator references. |

**Later implementation needs an explicit end-to-end extension:** each approved new block requires a definition/model/filter, registry decision, semantic handler, dedicated JSON population/validation, HTML renderer/validation and frontend parsing/loading support. An image, Resume link or progress element cannot be passed through today's contracts by styling or adding unvalidated properties.

Keep the raw EDS section/block/row/cell boundary appropriate to each future authoring model. EDS adds wrapper/container classes and lifecycle attributes; do not pre-emit them or use their names as unrelated shared card selectors. Future selectors are block-scoped, such as `learning-spotlight` with internal learning-card roles; no global Cards/Hero overrides.

**Local-before-remote invariant:** prepare every future supported local block/theme asset from a captured local module base before shell imports can mutate `window.hlx.codeBasePath`. Later learner changes use retained local decorator references. Preserve exact-once decoration, loaded verification, original plan order/repetitions/indexed omissions and singleton header/footer. Do not change `aem.js` or the shell wrappers to implement the design.

## 9. Desktop, tablet and mobile specifications

Breakpoints follow the existing repository's mobile-first 600/900/1200px conventions. No breakpoint creates a new backend plan or changes source order.

| Range | Content and padding | Grids / block behavior |
|---|---|---|
| Mobile, below 600px | Available width minus 16px each side; 32px section gaps | One course/program card per row; stacked Spotlight/path; skills list; two compact KPI/category tiles from 360px, one below; one achievement card |
| Tablet, 600-899px | Available width minus 24px each side; 32px section gaps | Two course/program cards; two KPI/category tiles; stacked Spotlight; full-width Path and Skills |
| Desktop, 900-1199px | Available width minus 32px each side; 48px section gaps | Three learning cards; 2-4 supported KPIs; four compact categories if labels fit; optional Spotlight split; Path/Skills stay full width |
| Large desktop, 1200px+ | Same 32px gutters, usable content capped at 1200px and centered | Same card density, not arbitrarily more cards; optional adjacent Path/Skills pairing with enough space |

- Use intrinsic image sizing/aspect ratio; provide optimized sources only from approved assets. Crop decorative photos with a known focal point; contain meaningful badge/diagram content.
- Actions stay in the card body, visible without hover; long labels wrap. On narrow screens a primary action may fill the available card width, never the viewport.
- Reserve enough space for loading without pretending to know final item counts. Clear stale learner content during selection, as the existing controller does.
- Allow descriptions, metadata rows, labels and headings to wrap; use shrinkable tracks and logical spacing. Do not rely on fixed widths/heights, overflow-hidden text or ellipsis to fit essential information.
- Prefer vertical expansion or wrapping grids over horizontal scrolling. A long Learning Path remains an ordered vertical list; there is no required horizontal-scroll block.
- Review at 320, 390, 600, 900, 1200 and 1440 CSS pixels; also 200% text zoom and 400% page zoom/reflow. Check content, controls, focus outlines and shell independently.

## 10. Accessibility requirements

The repository requires WCAG 2.1 AA. This design also targets applicable WCAG 2.2 AA improvements; no compliance is claimed before implementation and assistive-technology testing.

- Normal text must reach 4.5:1; large text and meaningful non-text controls/graphics at least 3:1. The palette pairs in section 3 are the starting checks; test hover/focus/disabled states on their actual surfaces.
- Maintain one H1, block H2 and item H3 without using heading levels for size alone. Repeated blocks need meaningful distinct labels and unique occurrence-derived IDs if later approved.
- DOM, visual and keyboard order must agree even when personalized order changes. Native links/buttons/selects need descriptive names, visible focus and no positive tabindex.
- Prefer 44px touch targets; do not fall below applicable 24px WCAG 2.2 minimum without an allowed exception. Keep focus unobscured by the remote header or clipped cards.
- Progress needs an accessible name, exact numeric value and visible text. Native progress or a validated progressbar role may be selected later; missing proficiency/progress uses text rather than an incomplete graphic.
- Status, completion, lock and award state must have words, not only color, icon, opacity or connector shape. Distinguish "Not assessed", "Not earned" and "Unavailable".
- Use supplied meaningful alt text for informative media. Decorative assets use empty alt; do not repeat the adjacent title unnecessarily. No invented image gets an invented alt description.
- Preserve the existing polite loading status, `aria-busy`, safe alert/error and Retry behavior. Do not announce every skeleton tile or steal focus on successful insertion.
- After local expansion keep focus on its control; after an error keep a reachable Retry. Learner switching must not expose previous learner content while loading.
- Support text spacing, reduced motion, high-contrast/forced-color modes and keyboard-only operation. Keep fallback fonts usable if WOFF2/network access fails.
- Later acceptance includes automated checks plus manual keyboard, screen-reader, reflow and actual shell/font testing. A controlled/mock screenshot cannot establish production accessibility or font acceptance.

## 11. Future data requirements and assumptions

### 11.1 Existing versus future inventory

Verified current data: **three synthetic learners, 19 courses, nine learning programs and four activity records**. Fixtures have `schemaVersion: 1`, `demoOnly: true`, `source: synthetic-demo`. Catalog items contain only `id`, `title`, `description` and `typeLabel`; current activity has learnerId, loId, state and progressPercent, without dates.

The requested future **10 fictional learners, approximately 300 courses and 30 programs** are capacity assumptions, not data created by Phase 12. Do not populate the catalog or copy its records into profiles to illustrate the design.

| Future feature | Available today | Required future source / non-inference rule |
|---|---|---|
| Profile overview | Role, persona, interests, explicitly simulated profile skills | Optional learner display name only when supplied and validated; no name invented from role/ID |
| Activity statistics | Course/program/overall catalog/activity/state counts | Domain labels; ENROLLED remains exact state, not enrollment existence |
| Continue Learning | Explicit STARTED record and joined title/description | Approved course-only selection/order and Resume destination |
| Feature/recommendations | Catalog identity, not recommendation provenance | Approved curated or synthetic recommendation records/rule; catalog presence is not an enrollment |
| Images/links | None in current catalog/Phase 8-10 output | Approved assets, alt text and validated destinations; no placeholders treated as production URLs |
| Category/difficulty/duration | No current catalog fields | Explicit taxonomy, difficulty vocabulary and duration/unit; do not derive from titles/descriptions |
| Learning time / skills developed | None | Actual supported synthetic time/outcome records; not duration totals or profile skill count |
| Path/prerequisites/access | No explicit membership/sequence/access records | Defined ordered path, relations and supplied access decisions; no inferred program membership |
| Proficiency/progression | Simulated skill names only | Defined assessment scale/provenance/history; no default Beginner or 0% |
| Accomplishments | Explicit synthetic COMPLETED learning records | Award/certificate evidence for earned claims; dates only if explicitly supplied |

### 11.2 Scaling and content scenarios

- Keep visible content curated and bounded; do not render all approximately 330 future learning objects on My Hub or send the whole catalog to Gemini.
- Suggested per-block windows in section 7 are **design recommendations**, not current truncation rules. Later APIs/selection contracts must preserve source totals and provide explicit access to remaining items through an approved route or accessible expansion.
- Keep IDs and course/program prefixes intact. Data selection, aggregation, path membership and recommendations belong to approved backend logic, never CSS or decorators.
- Exercise different roles and histories: no activity; one active course; completed-only activity; multiple courses/programs; long titles/descriptions; absent images/actions; unknown optional metrics; different skill provenance; explicit path without progress; valid completion without certificate.
- Existing scenarios remain useful: Developer has one active course, one completed course and one ENROLLED program; Business has no activity; Manager has one completed Workfront course. No extra history, milestones or achievements are added to make designs appear fuller.
- Unknown/missing data retains its meaning. Never use arbitrary defaults, inferred dates, catalog counts as learner counts or source-free recommendation copy.

### 11.3 Authoring and content stewardship

Future definitions should use existing text/title/image/button/section conventions where appropriate, but each of the eight blocks needs its own intentional authoring and runtime shape. Required/optional fields must be validated coherently; authors may omit optional media and descriptions.

Keep ordinary content text separate from trusted rendering structure. Continue escaping/strict validation; do not introduce raw HTML, CSS, JavaScript, unapproved URLs or arbitrary DOM through a design field. No RAG, vector database, external ALM integration or new framework is required by this foundation.

## 12. Decisions requiring approval before implementation

These are **future implementation gates**, not blockers to completing the Phase 12 document. No immediate credentials, real learner data or new catalog records are requested.

| Gate | Recommendation ready for review | Approval still needed |
|---|---|---|
| D1 - Brand and scoped visual system | Retain existing Roboto/ink/global blue, proposed neutral/state colors, 12px cards and scoped dashboard scale | Confirm the local-versus-remote brand alignment and proposed new-surface tokens before styling ships |
| D2 - Block adoption and page ownership | Use the eight candidate names as a future inventory; keep the current local opt-in, registry and six-instance policy unchanged now | Approve which blocks enter implementation, their eligibility/repeatability, and whether a later product intentionally changes the six-instance cap or default My Hub |
| D3 - Content and navigation sources | Text-first cards until approved images/URLs exist; require explicit feature/recommendation/taxonomy sources | Approve asset inventory, course/program/category destinations, metadata vocabulary and backend selection/provenance policy |
| D4 - Evidence-backed development features | Paths, learning hours, proficiency, earned skills and certificates remain data-gated | Approve definitions, relationships, units/scales and synthetic evidence contracts; a visual prototype must not establish them implicitly |
| D5 - Empty states and additional content | Preserve today's indexed omissions; propose concise future messages and explicit expansion/View all | Approve any new per-block empty rendering variants, availability representation and pagination/expansion contracts |

Suggested pairing and block emphasis are flexible visual defaults, not a request to enforce Spotlight-first. Implementation should preserve validated order and accessibility. Approving this document alone does not authorize Phase 13 or any code/data changes.

## 13. Phase 12 validation and handoff

Design coverage checklist:

- [x] Existing source/authoring audit distinguishes active generic blocks, disabled `pl-*` widgets and specialized shell/fragment loaders.
- [x] Proposed colors, typography, spacing, shapes, progress/status/actions, states and imagery patterns are documented without changing CSS.
- [x] All eight proposed blocks specify hierarchy/layout, required/optional content, responsive behavior, data gates and empty/loading/error treatment.
- [x] Reference composition is optional/flexible, supports missing content and does not override the six-instance plan or repeatability.
- [x] Desktop/tablet/mobile grids, gutters, overflow, CTA visibility and image treatment are specified.
- [x] Accessible contrast pairs were calculated; keyboard/focus/headings/status/alt/reflow/reduced-motion acceptance is defined.
- [x] Current 3/19/9 data and future 10/~300/~30 assumptions are clearly separate.
- [x] Future names, images, URLs, progress controls and earned claims are explicitly unsupported by current strict contracts until later approval.
- [x] Local-before-remote loading, exact-once decoration, singleton shell and original plan/indexed-omission order remain required.
- [x] Only this documentation deliverable is introduced; no production functionality, definitions, datasets or dependencies are changed.

Validation of this phase is documentation coverage, source-link/data/contrast consistency and working-copy preservation, not a new runtime test or production design acceptance. No app build or authoring aggregation is necessary for a Markdown-only change.

**Handoff:** Phase 12 design foundation is complete for review. D1-D5 require resolution before their corresponding implementation work. Earlier live-provider/HTTP/remote-shell validation gaps are not retroactively marked passed by this document. Stop here; do not begin Phase 13.
