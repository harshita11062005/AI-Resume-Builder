# AI Resume Builder — Fixes & Polish

**Date:** 2026-07-22
**Status:** Approved (design)

## Problem

The AI Resume Builder (Next.js 16 + Tailwind v4 + shadcn) generates LaTeX resumes and
compiles them to PDF via the `texlive.net` API. Five issues were reported:

1. Generated PDFs have imbalanced/disturbed margins and padding.
2. The LaTeX editor is a bare textarea and does not feel like a real LaTeX editor (Overleaf).
3. Form fields start pre-filled with sample data instead of showing placeholder hints.
4. The UI theme is not well-suited to first-time / fresher student users; the flow could be friendlier.
5. Fullscreen / height layout is inconsistent across pages and breakpoints.

## Confirmed root causes

- **Margins (#1):** Every template in `lib/templates.ts` loads `fancyhdr` with
  `\pagestyle{fancy}` while `geometry` is configured with `noheadfoot`. This zeroes
  `\headheight`, triggering a "headheight too small" adjustment that pushes the body down and
  produces an uneven top margin. Hand-tuned negative `\vspace` values further create uneven
  spacing.
- **Editor (#2):** `app/page.tsx` renders a `<textarea>` with a manually rendered line-number
  column (can scroll out of sync) and no syntax highlighting.
- **Sample data (#3):** `app/page.tsx` initializes state from `sampleResumeData`, so real
  values sit in the fields. The `placeholder=` attributes already exist but are masked.
- **UI (#4):** Sleek indigo/violet developer-tool aesthetic; no progress indicator; minimal
  guidance for new users.
- **Fullscreen (#5):** Only the editor split-view sets a height (`calc(100vh-8.5rem)`); the
  form view and mobile layouts do not manage height consistently.

## Decisions (locked with user)

- **Sample data:** Form starts empty (placeholders only) + a "Load Example" button and a
  "Clear" action.
- **UI direction:** Clean & modern, keep the indigo/violet palette; add a progress bar,
  "Step X of 6" indicator, and clearer per-step guidance. Polish, not a full re-theme.
- **Editor:** Add CodeMirror 6 for real LaTeX syntax highlighting.

## Design

### 1. LaTeX / PDF margin fix — `lib/templates.ts`

Applied to all three templates (Jake, Classic, Minimalist):

- Remove `\usepackage{fancyhdr}`, `\pagestyle{fancy}`, `\fancyhf{}`, and the
  `\headrulewidth` / `\footrulewidth` redefinitions. Replace with `\pagestyle{empty}`.
  This removes the `\headheight` warning and restores symmetric margins (0.5in Jake,
  0.6in Classic, 0.55in Minimalist).
- Normalize the negative `\vspace` values so vertical rhythm between sections is even and
  nothing collides.
- Keep the `\raggedright`, `tabularx`, and section formatting otherwise intact — only the
  header/footer machinery and spacing are touched.

**Verification:** Compile each template's output through the same `texlive.net` API the app
uses (before vs. after) and confirm the PDF renders, margins are balanced, and there are no
fatal log entries. This is an empirical check, not just source inspection.

### 2. LaTeX editor — new `components/latex-editor.tsx`

- Client component wrapping CodeMirror 6 via `@uiw/react-codemirror`.
- LaTeX highlighting through the `stex` legacy mode (`@codemirror/legacy-modes/mode/stex`)
  loaded via `StreamLanguage`.
- Theme follows the app's light/dark mode.
- Gutter line numbers (synced), bracket matching, mono font.
- Props: `value`, `onChange`. The surrounding toolbar (Copy / Reset / Recompile) and the
  `document.tex` label stay in `page.tsx`; only the editing surface is replaced.

### 3. Sample data → placeholders + Load Example — `app/page.tsx`, `lib/sampleData.ts`

- Add `emptyResumeData` exported from `lib/sampleData.ts`: `personalDetails` with all
  empty strings, and **empty lists** for education / workExperience / projects / skills.
  Users populate lists via the existing "Add" buttons; each list step shows a friendly
  empty state until the first item is added. `template` defaults to `"jake"`.
- Initialize `resumeData` state from `emptyResumeData`.
- Add a "Load Example" button that sets state to `sampleResumeData`, and a "Clear" action
  that resets to `emptyResumeData`.

### 4. UI polish — `app/page.tsx`, `app/globals.css`

- Sidebar: progress bar + "Step X of 6" text; completed steps visually marked.
- Refined spacing/typography; friendlier per-step helper text and empty states
  (e.g. "No experience added yet — internships count too").
- Extract the duplicated inline input styling (~20 copies) into a small reusable input/field
  component to keep placeholder behavior consistent.
- Streamline the flow to one clear primary action per screen; resolve the redundant
  "Generate LaTeX" / "Open Live Editor" duplication.

### 5. Fullscreen / layout — `app/page.tsx`

- Root becomes `flex flex-col min-h-screen`; header stays sticky.
- Editor split-view fills viewport height on all breakpoints (fix mobile height collapse);
  code pane and PDF iframe each fill their pane and scroll internally.
- Form view scrolls cleanly with the sticky sidebar intact.

## Scope boundaries

- Not redesigning the three templates' visual layouts — only margins/spacing.
- Not a full refactor of `page.tsx` — only extract the editor and a shared input field.
- No backend / compile-API changes.

## New dependencies

- `@uiw/react-codemirror`
- `@codemirror/legacy-modes`
- `@codemirror/language`
- (transitive CodeMirror 6 packages as required)

## Success criteria

- All three templates compile with balanced margins and no headheight warning.
- Editor shows LaTeX syntax highlighting with synced line numbers.
- Form starts empty with placeholder hints; Load Example / Clear work.
- Sidebar shows step progress; flow has one clear primary action per screen.
- Editor and form fill the screen correctly on desktop and mobile.
