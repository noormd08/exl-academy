# EXL Academy My Hub - Responsive Wireframes

**Phase 23 | Documentation-only | Proposed, awaiting approval**

Authority: [redesign specification](exl-academy-my-hub-redesign-spec.md).
Delivery order: [roadmap](exl-academy-my-hub-block-roadmap.md).

## 1. Reading the drawings

These are static structural diagrams, not a working prototype, real learner records,
native screenshots or claims of data availability. Brackets mean typed content supplied
by an approved source, never authoring defaults. No personal name, artwork, percentage,
week, lesson, recommendation or destination is fabricated to fill a drawing.
ASCII drawings are not at a character-to-pixel scale; the dimension ledger is authoritative.

R1 is the one accessible desktop-like reference. R2-R4 are **NOT VERIFIED** as agreed.
Tablet/mobile behavior is a selected design adaptation, not inferred screenshot evidence.

Three explicit budgeted states:

- **A - future curriculum-ready:** Hero, Outline, Stats, Continue, Skills, Achievements.
  Six instances. The three main drawings show this target state to specify the Outline.
  **It cannot be populated from today's synthetic curriculum sources.**
- **B - curriculum unavailable, Gallery selected:** Hero, Stats, Continue, Gallery,
  Skills, Achievements. Six instances; remove Outline rather than add Gallery as seventh.
  Gallery itself still requires its new approved contract; imagery/navigation are missing.
- **C - source-ready Phase 24 subset:** Hero, Stats, Continue, Skills, Achievements,
  Categories. At most six, with fewer when activity/awards are absent. Only Hero is a
  new block in that increment; no Outline/Gallery/discovery/provider is implied.

Actual composition may contain fewer sections. No blank Outline/Recommendations/
Discovery panels appear in a real ordinary page when their source is blocked. Skills/
Achievements are not guaranteed for every learner; their pairing uses two instances.

## 2. Shared dimension ledger

All widths are CSS pixels. H is the actual existing global header's occupied height,
not an assumed remote 64px measurement. Diagrams start below that existing header.
Panels/cards use border-box widths. Hero and Outline have 1px borders on each side,
in addition to their listed padding; card allocations include their own borders.

| Quantity | 1440 desktop | 768 tablet | 390 mobile | 320 narrow |
| --- | ---: | ---: | ---: | ---: |
| Wide sidebar | 224 | 0 | 0 | 0 |
| Main outer width | 1216 | 768 | 390 | 320 |
| Gutter each side | 32 | 24 | 16 | 16 |
| Usable width | 1152 | 720 | 358 | 288 |
| Collapsed navigation band | Not required | 48 high | 48 high | 48 high |
| Hero border each side | 1 | 1 | 1 | 1 |
| Hero padding each side | 32 | 24 | 20 | 16 |
| Hero inner width | 1086 | 670 | 316 | 254 |
| Hero track | 760 | 670 | 316 | 254 |
| Hero cards at capacity | 2 x 368 | 2 x 327 | 1 x 316 | 1 x 254 |
| Hero gap | 24 | 16 | 16 | 16 |
| Hero minimum height | 400 | 384 | 384 | 384 |
| Full-row learning cards | 3 x 368 | 2 x 350 | 1 x 358 | 1 x 288 |
| Main card gap | 24 | 20 | 16 | 16 |
| Section gap | 48 | 32 | 32 | 32 |
| Outline card padding | 24 | 20 | 16 | 16 |
| Header/section/item text | 44/28/20 | 36/24/20 | 32/22/18 | 28/22/18 |

The 400/384 values are minimums, not clipped/fixed heights. Real wrapping text and
visible controls increase height. A single card is start-aligned, max 380px, without
clones or fake empty-card reservations. Two-card Hero mode requires a 600px inner track;
intermediate sidebar widths use the space actually available.

## 3. Desktop - 1440px, state A

Horizontal bounds: sidebar x0-224; main x224-1440; content x256-1408.
The existing global header/footer keep their own unchanged ownership/width.

```text
+------------------------ Existing EXL global header -------------------------+
| Brand / existing navigation / existing account controls: unchanged           |
+------------224-----------+---------------- main outer 1216 -----------------+
| My Hub                   | 32 |<--------- content 1152 --------->| 32       |
|                          |    Synthetic demo disclosure + live feedback     |
| [My Hub - ACTIVE]        |    +-----------------------------------------+   |
| My Learning   (static)   |    | HERO, min 400 high, 32px inner padding   |   |
| My Achievements(static) |    | My Hub                                  |   |
| Premium Search(static)  |    | H1 Welcome, [verified job role]           |   |
| Instructor View(static) |    | H2 Your learning                        |   |
| Help Center   (static)  |    | +--- 368 ---+ 24 +--- 368 ---+           |   |
|                          |    | |[approved  |    |[supplied   | [approved |   |
| Other sections are not  |    | | thumbnail]|    | item kind]| banner art|   |
| available in this demo. |    | | title     |    | full title| or neutral|   |
|                          |    | | facts/p%  |    | facts/p%  | surface]  |   |
| sticky within main;     |    | | action?   |    | action?   |           |   |
| no learner controls     |    | +-----------+    +-----------+           |   |
|                          |    | [Previous] [page indicators] [Next]       |   |
|                          |    +-----------------------------------------+   |
|                          |                       48px                       |
|                          |    [supplied entity title] [status] [See courses?]|
|                          |    +----------- OUTLINE 1152 ----------------+   |
|                          |    | H2 My Course Outline                    |   |
|                          |    | [toggle] [section title] [bar p%][status] |   |
|                          |    |    [explicit lesson list when expanded] |   |
|                          |    | [toggle] [next source section] [...]    |   |
|                          |    | [Show more only if >3 source sections]  |   |
|                          |    +-----------------------------------------+   |
|                          |    Conditional: absent until source exists       |
|                          |                       48px                       |
|                          |    H2 Learning Stats                             |
|                          |    [metric][metric][metric][metric]              |
|                          |    [remaining supplied metrics, not invented]    |
|                          |                       48px                       |
|                          |    H2 Continue Learning                          |
|                          |    [--368--] 24 [--368--] 24 [--368--]            |
|                          |    [16:9  ][    image-led course cards     ]     |
|                          |    [title ][ format / duration / exact p%  ]     |
|                          |    [action only with supplied destination  ]     |
|                          |    [controls only if actual items overflow]      |
|                          |                       48px                       |
|                          |    +---- Skills 564 ----+ 24 +-- Awards 564 --+  |
|                          |    | H2 / evidence      |    | H2 / explicit  |  |
|                          |    | score or unassessed|    | award records |  |
|                          |    +--------------------+    +---------------+  |
+--------------------------+--------------------------------------------------+
| Existing EXL footer: unchanged; sidebar does not run through it              |
+-----------------------------------------------------------------------------+
```

The row of four Stats tiles does not imply only four metrics: current seven supplied
metrics wrap, keeping exact labels/nulls. Each section above is one instance except
the paired Skills/Awards row, which is two. Ledger: 1+1+1+1+2 = **six**.
Current data often has fewer than three active course cards: do not fill empty positions.

## 4. Tablet - 768px, state A

No persistent wide column. Content x24-744, width720. The 48px navigation band retains
a visible entry to all six items through the drawer; the labels are not squeezed into
an icon-only rail using nonexistent assets.

```text
+----------------------- Existing EXL header, 768 -----------------------+
| [Navigation button, 44px]                  My Hub - active             |
+--24--+-------------------- content 720 --------------------------+--24-+
|      Synthetic disclosure / retained status feedback                  |
|      +-------------------- HERO min 384 -------------------------+     |
|      | 24px padding; H1 Welcome, [role]                         |     |
|      | H2 Your learning                                        |     |
|      | [------ 327 ------] 16 [------ 327 ------]               |     |
|      | [thumbnail? title ]    [kind/title/facts  ]               |     |
|      | [exact progress?  ]    [supplied action?  ]               |     |
|      | [Previous] [indicators/count] [Next]                     |     |
|      +---------------------------------------------------------+     |
|                               32px                                    |
|      [entity title wraps] [status]           [See courses?]            |
|      +------------------- OUTLINE 720 --------------------------+     |
|      | H2 My Course Outline                                    |     |
|      | [toggle/title wraps]                                    |     |
|      |           [progress / exact percent / status wraps]      |     |
|      |   [explicit child list only if supplied and expanded]    |     |
|      | [next actual section]                                   |     |
|      | [Show more/less, only when needed]                       |     |
|      +---------------------------------------------------------+     |
|      Conditional: remove whole section when source unavailable         |
|                               32px                                    |
|      H2 Learning Stats: [tile 350] 20 [tile 350], wrapping               |
|                               32px                                    |
|      H2 Continue: [card 350] 20 [card 350]                             |
|      Cards static if all fit; otherwise manual rail/controls           |
|                               32px                                    |
|      H2 Skills Development - full 720, natural evidence cards           |
|                               32px                                    |
|      H2 Achievements - full 720, explicit records only                  |
+-----------------------------------------------------------------------+
| Existing EXL footer                                                    |
+-----------------------------------------------------------------------+
```

All component sections stack; the desktop paired development row becomes Skills then
Achievements in the same DOM order. Ledger remains **six**, not seven after reflow.
Two Hero cards are 327px because `(720 - 2 - 48 - 16) / 2 = 327`.

## 5. Mobile - 390px, state A

Content x16-374, width358. Hero inner width316 after 20px padding and 1px borders. No full-size sidebar
is left beside narrow content. All six navigation labels remain readable inside the drawer.

```text
+------------ Existing EXL header, 390 ------------+
| [Navigation 44px]             My Hub - active     |
| 16 |<------------- 358 ---------------->| 16    |
| Synthetic disclosure / status feedback           |
| +---------------- HERO -----------------------+  |
| | 20px inner padding                          |  |
| | H1 Welcome,                                 |  |
| | [verified role, wraps]                      |  |
| | H2 Your learning                            |  |
| | +------------- card 316 ------------------+ |  |
| | | [56px approved image?] [full title]      | |  |
| | | Type / only supplied metadata           | |  |
| | | [state] [exact p% or unavailable text]  | |  |
| | | [supplied action?, 44px, wraps]         | |  |
| | +----------------------------------------+ |  |
| | [Previous] [position text] [Next]            |  |
| |        [page targets on second row]         |  |
| +--------------------------------------------+  |
| min 384, usually taller with wrapped content     |
|                      32px                        |
| [entity title wraps] [supplied status]            |
| [See courses only with approved URL]              |
| +----------- OUTLINE 358 ---------------------+  |
| | H2 My Course Outline                        |  |
| | [44px toggle] [full section title]           |  |
| | [status text]               [exact p%]       |  |
| | [progress across available width]           |  |
| |   [lesson title wraps; explicit state]      |  |
| |   [action? only if supplied]                |  |
| | [next source section; no artificial rows]   |  |
| | [Show more/less 44px]                        |  |
| +--------------------------------------------+  |
| omit this entire section until source exists     |
|                      32px                        |
| Learning Stats: [171] 16 [171], actual tiles      |
|                      32px                        |
| Continue: one 358px card, 16:9 approved image?      |
| Full title/facts/progress; overflow controls       |
|                      32px                        |
| Skills: one column; meter only if assessed        |
|                      32px                        |
| Achievements: one column; no invented awards      |
+--------------------------------------------------+
| Existing EXL footer                               |
+--------------------------------------------------+
```

There is **no learner selector or profile-switching menu**. Course expanders, navigation
drawer and carousel controls act only on their own content. Ledger remains **six**.

## 6. Narrow mobile - 320px safeguards

```text
320 viewport = 16 + 288 content + 16
+---------------- 288 Hero ----------------+
| 1 + 16 + 254 inner + 16 + 1              |
| H1 28px, complete role/title wraps        |
| [one actual card 254]                     |
| [Prev44] [count text] [Next44]             |
| [dot44]8[dot44]8[dot44]8[dot44]            |
+------------------------------------------+
288 Outline = 1 + 16 + 254 usable inside + 16 + 1
[44 toggle][8 gap][202 title, wraps]
[status + percentage, may wrap separately]
[exact progress; unknown has no bar]
[lesson indentation 16, not recursive 44]
```

Four page targets need 200px, leaving 54px inside the 254px Hero inner area. More than
four pages use text count/arrows instead of a dot strip. Stats/categories use one
column below 360px. Other cards shrink to the available 288px; no fixed 257px-plus-
padding minimum, full-page horizontal scroll, title clipping or negative margins.

## 7. Drawer detail at tablet/mobile

```text
+------ modal drawer: min(280, viewport - 32) ------+ shaded background
| My Hub navigation                     [Close44] | automatically inert
| [My Hub - current page - real link]              | while dialog open
| My Learning             static                  |
| My Achievements         static                  |
| Premium Search          static                  |
| Instructor View         static                  |
| Help Center             static, not blue CTA    |
| Other sections are not available in this demo.   |
+--------------------------------------------------+
```

Only the opener, Close and My Hub link are navigation-drawer controls. No fake links
for static items. Escape closes and focus returns to Navigation; there is no profile
area. At 390/320 the drawer is 280px; at768 it is also280px. It is absent from the tab
order when closed. Text-first design does not depend on a new icon package.

## 8. Source-unavailable substitution - state B

**Remove Outline. If Gallery is selected, insert it in its canonical position, not in
addition to all six state-A instances.** The overall block list is Hero, Stats,
Continue, Gallery, Skills, Achievements. This is also a future contract layout, not a
claim that the new Gallery already renders.

Desktop active-learning row:

```text
1152 = 752 Continue + 24 gap + 376 Gallery
+------------------- 752 ------------------+ 24 +------- 376 --------+
| H2 Continue Learning                     |    | H2 Learning Paths  |
| [card 364] 24 [card 364]                  |    | [one card 376]     |
| exact started courses; no blank fillers  |    | actual program     |
+------------------------------------------+    +--------------------+

1152 = 564 Skills + 24 gap + 564 Achievements
+------------------ 564 -------------------+ 24 +------- 564 --------+
| explicit evidence / unassessed or meter   |    | explicit awards     |
+------------------------------------------+    +--------------------+
```

At tablet: Continue720, then Gallery720 as separate sections; two supplied cards can
fit350/20/350. A single gallery card is max380px/start-aligned, not a stretched empty
panorama. At390/320: Continue then Gallery in single columns358/288.
No program enrollment means no Gallery. No awards means no Achievements; no blank
partner cell or inferred award takes its place.

### Source-ready Phase 24 subset - state C

```text
[Hero, mandatory, source-backed cards or valid empty greeting]  1
[Stats, existing supplied metrics]                             1
[Continue, only actual STARTED courses]                        1
[Skills, existing evidence]  |  [Achievements, explicit awards] 2
[Explore Categories, existing course taxonomy/counts]          1
                                                        total 6
```

The desktop Skills/Achievements row uses the same564/24/564 allocation; tablet/mobile
stack it. Categories use their existing4/2/2/1 density at1440/768/390/320.
This is the recommended initial implementation target, not a requirement to fill six
instances for every learner. Missing Continue or awards are omitted without a gap.
Gallery and curriculum-ready states remain later approved targets, not Phase24 acceptance
dependencies. New media/actions are still absent until approved; text-first is truthful.

## 9. Optional discovery/composition replacements

Recommendations, Cohort Discovery and Explore Categories are optional pool entries, not
extra rows appended to six selected instances:

- A selected Recommendations section replaces another optional selection, preserves
  its real reason/type/fields and uses the adaptive full-row image-card rail.
  Without its approved provider it is omitted, not drawn as fictional cards.
- A selected Cohort Discovery section similarly uses a supplied filter row and real
  cohort cards only after provider approval. It is not the seven course categories.
- Selected Explore Categories uses its existing taxonomy/count tiles: four at spacious
  desktop, two tablet/390, one320. No destination means no action styling.
- A detailed single Learning Path is retained for compatible consumers, not inserted
  as Gallery or guessed cohort curriculum.

Every alternative needs its own instance ledger. The final backend plan, DOM, visual
and keyboard order must agree. No responsive breakpoint generates a new plan.

## 10. Component states in the drawings

| State | Wireframe meaning / required result |
| --- | --- |
| Optional artwork absent | Remove media region or use quiet Hero surface; no invented asset/image icon |
| Valid zero-card Hero | Greeting and truthful no-cards message; no arrows/dots or duplicated card |
| Actual one-card Hero | One card at start, max380px; no carousel controls |
| Long card title/body | Height grows, no clamping/ellipsis or clipped focus |
| Null progress | Unavailable text, no zero track or inferred percentage |
| Source-blocked Outline/Discovery/Recommended | Entire ordinary section absent before layout; no skeleton left behind |
| Provider/network error | Existing safe page feedback/Retry; no successful fallback plan |
| Loading/manual URL change | Previous results cleared; one live status; no stale role/cards |
| Drawer open | Named modal, Close/Escape/focus return; no learner controls |
| Outline expanded | Explicit parent/lesson list only; multiple sections can stay open |
| Show less | Actual first three sections restored safely, focus remains on disclosure |

## 11. Review checklist and limits

- Dimension equations match the specification, including sidebar/gutters/inner padding.
- Main scenarios A, B and C each have at most six instances; paired sections count separately.
- Outline is full width at all sizes but BLOCKED with current synthetic sources.
- Hero is mandatory even empty; other unavailable/empty sections do not create holes.
- All controls have 44px targets, clear names, source-independent keyboard operation and
  no automatic motion; mobile indicators cannot exceed the available width.
- At200% text/400% page zoom, content reflows to the narrow stacked layout without
  changing learner selection or backend order. This is an acceptance requirement,
  not an executed browser measurement in Phase23.
- Existing EXL header/footer are preserved. No copied illustration/logo/crown or name.
- No dropdown, replacement learner picker, user profile switcher or default learner.
- One inspected reference, three NOT VERIFIED. No full runtime tests, new HTTP/provider
  certification, dynamic prototype or claimed implementation is attached to these drawings.
