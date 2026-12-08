# Personalized Hero Carousel - frontend contract

Phase 25 pairs this contract with the
[backend source/selection/API contract](../../exl-academy-backend/docs/exl-academy-personalized-hero-contract.md).
See the [demo handover](exl-academy-demo-handover.md) for verification and shell
limitations and the location of the detailed historical integration report.

## Contract ownership and raw EDS

`personalized-hero-carousel` is separate from the original CSS-only `hero` and
Learning Spotlight. The synthetic page backend owns its sole mandatory first instance.
This runtime-generated block is not added as a new author-selectable CMS model.
Existing authoring models/four-cell contracts remain unchanged.

The dedicated raw contract is:

```html
<div>
  <div class="personalized-hero-carousel">
    <div>
      <div>
        <h1>Welcome, Developer</h1>
        <p>Backend-supplied supporting text when available.</p>
      </div>
      <div>
        <p><strong>Hero schema version:</strong> 1</p>
        <p><strong>Hero status:</strong> ready</p>
      </div>
    </div>
    <div>
      <div><h3>VILT A1 - Build Content Fragments</h3></div>
      <div>
        <p><strong>Slide ID:</strong> course:17048545</p>
        <p><strong>Kind:</strong> course</p>
        <p><strong>Learning object ID:</strong> course:17048545</p>
        <p><strong>State:</strong> STARTED</p>
        <p><strong>Progress (%):</strong> 40</p>
      </div>
      <div></div>
      <div></div>
    </div>
  </div>
</div>
```

The example uses an existing catalog course and its explicit synthetic40% snapshot. Intro has
exactly two DIV cells; items exactly four. No trailing cell omission or arbitrary
heading level is permitted for this dedicated contract. Zero items is valid only
with explicit empty/unavailable status and a truthful supplied description.

The item content cell has one H3 and optional plain description paragraph.
Named facts use exact P/STRONG labels; order is not positional:

| Field | Label |
|---|---|
| id | Slide ID |
| kind | Kind |
| loId | Learning object ID |
| category | Category |
| durationMinutes | Duration (minutes) |
| state | State |
| progressPercent | Progress (%) |
| type | Award type |
| relatedLearning | Related learning |
| awardedAt | Awarded at |
| provenance | Source |

All kind-specific rules follow the backend contract. Course/program IDs retain exact
prefixes; explicit achievement IDs are distinct from their related LO. Empty/malformed
active progress is rejected rather than shown as zero. Awards do not acquire a progress
bar or certificate link from completion alone.

## Strict parsing and reconstruction

The existing inert template parser recognizes this exact new name and grammar.
H1 is accepted only in the Hero intro, not in any of the existing eleven grammars.
Only plain DIV wrappers, fixed heading/paragraph/fact content, optional approved
PICTURE/IMG and supplied action anchors are reconstructed.

Unknown tags, fields, facts, duplicate keys/IDs, inline styles/handlers, arbitrary
attributes, unsafe URLs and contradictory status/values are errors. Optional images
require explicit alt; optional actions require descriptive labels and approved
destinations. An image/action's absence adds no replacement region/control.

The six-key version-2 page envelope has an explicit `optionalPlan` with at most five
names and the original indexed rendered/omitted lists. Final index zero is the
backend-owned Hero; optional index `i` corresponds to final `planIndex = i + 1`.
Exactly one Hero must be first and cannot be omitted; legacy Hero is forbidden in
this route's optional plan. No other old block grammar is weakened or removed.

Version-1 combined pages fail closed in this coordinated client. Standalone legacy
raw block parsing and non-synthetic consumers retain their original supported grammar.
The browser never constructs a missing Hero, selects its sources, fetches context
separately, calculates progress or sorts/filters the server plan.

## EDS lifecycle and one H1

The new JS/CSS joins the existing module-relative retained asset inventory before
the existing local header/footer loader starts. No second loading mechanism, global
code-base mutation, remote-shell override or duplicate asset listener is added.

All returned raw sections parse and decorate in the existing detached staging tree.
Hero readiness is verified specifically; its valid zero-card region is not hidden
by the eight older learning blocks' empty helper. Any malformed/failed Hero rejects
the whole staged page. No partially decorated neighbor is inserted.

Loading/error retains the controller's original synthetic H1, disclosure, live feedback
and Retry. Successful atomic insertion removes that temporary H1; the validated Hero
owns the sole ready H1 and a Your learning H2 above actual cards. A later load restores
the temporary heading while clearing old results. Sidebar code/URL behavior is retained.

Repeated decoration of the same block is a no-op, including listeners and observers.
New requests continue using retained module references after shell path changes.
The existing retained asset adapter also invokes optional module teardown when old
results or failed/stale detached stages are discarded, disconnecting Hero resize
observers/listeners rather than accumulating them across Retry or controller loads.

## Carousel interaction and responsive rules

Follow the approved Phase 23 geometry:

- Desktop Hero min-height 400px, 32px padding, track max760px, gap24px.
- Tablet min-height384px, padding24px, gap16px.
- Mobile min-height384px with natural growth, padding20px; below360px padding16px.
- Two visible cards only when actual inner track width is at least600px; otherwise one.
  At1440/768/390/320 the expected filled card widths are368/327/316/254px.
- A lone card stays start-aligned and at most380px. A final unfilled page is not
  cloned or stretched to pretend there are more records.
- Cards min-height176px with complete wrapping text. Optional square media is56px,
 64px on desktop, with containment rather than an invented focal-point crop.
- The Hero's semantic header uses scoped auto-height, not the global EXL navigation
  header's fixed64px height; wrapped greeting/supporting text must remain contained
  without overlapping the card content.

Previous/Next move an actual visible group without wrapping/cloning. End states
are explicitly exposed while retaining focus on the activating control.
Page indicators represent actual groups, never weeks/progress. Up to four pages
use named 44px indicator targets; larger lists use arrows and a textual position.
Mobile puts pagination targets on a second row. Zero/one page needs no controls.

Native Enter/Space activate buttons. ArrowLeft/ArrowRight work only on focused
carousel controls; document keys and card links retain normal behavior. No autofocus,
positive tabindex, global key handler, modal trap or auto-rotation is introduced.
Resizing preserves a focused card/action's visibility instead of hiding focused content.

The greeting labels the region; cards use semantic lists/articles and H3 titles.
Exact progress uses existing native labeled PROGRESS; award dates use TIME and an
explicit synthetic/nonofficial notice. Position changes are politely announced only
on deliberate user navigation. No movement animation is required; reduced-motion
and forced-color styling retain visible controls/focus. Controlled semantic tests are
not manual screen-reader or physical-device certification.

## Failure, empty and media behavior

Valid empty/unavailable Hero retains its source greeting/message with zero cards and
no controls. Invalid raw content produces an explicit scoped error and fails strict
page staging, preserving safe page error/Retry and the temporary H1.

Optional media uses the existing safe helper: failed supplied media is removed with a
scoped warning, text retained, and no placeholder invented. Actual current Hero sources
have no approved media/actions; optional-media tests are controlled contract evidence.
Footer icon failures remain separately visible/reportable and are not hidden by this block.
