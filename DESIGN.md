# دافور: design record

دافور, the class study hub. One shelf for a term: what to read next, when the next exam is,
what each subject holds, and a way to ask a question that answers only from the library.

Readers are Egyptian undergraduates on a phone, most often one-handed, often at night,
often on a slow connection. Arabic is the default language; English is one tap away.

## 1. The rule everything else follows from

**One language at a time.** Every string exists twice and exactly one copy is visible.
Nothing on the page mixes scripts inside one sentence, because a sentence that starts in
English and ends in Arabic reorders itself on a phone and reads as a bug.

Markup:

```html
<span class="en">Your exam time is not set yet.</span>
<span class="ar" lang="ar" dir="rtl">ميعاد امتحانك لسه متسجلش.</span>
```

- `.en` and `.ar` are hidden by `html[data-lang="ar"] .en` and `html[data-lang="en"] .ar`,
  both `display:none!important`, so no component rule can resurrect the wrong one.
- `.nt` marks a string that is the same in both languages: brand, course names, file
  kinds (`PDF`), codes (`WEB`, `OS`), icons. A neutral string is never translated.
- Arabic is written natively in Egyptian Arabic, not translated word for word from the
  English. "كمّل من حيث وقفت" is the phrase; "استمر من حيث توقفت" is not.
- File names, course codes and exam papers keep their Latin form inside Arabic text.
  A technical term keeps its Latin spelling and is wrapped in `«»`: `جرّب «الوراثة»`.
- Digits are Arabic-Indic in Arabic (٠١٢٣٤٥٦٧٨٩) and Latin in English, including
  percentages (`٠٪` / `0%`) and counts (`٣ من ٩` / `3 of 9`).
- The choice is remembered per device and applied to `lang` and `dir` on the root before
  first paint, so nothing reflows after load.

**The check.** Before any deploy, a walker reads every page and reports any visible text
node that is outside `.en`, `.ar` and `.nt`. A page is finished when it reports nothing but
the neutral list. This is the only reliable way to catch a string that escaped the pass.

## 2. Palette

Archive Blue. Every colour is a token; no component holds a raw hex value.

| Token | Value | Role |
| --- | --- | --- |
| `--bg` | `#EEF3F8` | page ground |
| `--surface` | `#FFFFFF` | cards, inputs, the tab bar |
| `--inset` | `#E4EBF3` | pressed rows, wide subject card, chips on hover |
| `--line` | `#CFDBE8` | borders, and secondary text on the dark exam card |
| `--line-soft` | `#DFE7F1` | row separators inside a card |
| `--ink` | `#202B3A` | body text, primary button fill, the exam card ground |
| `--ink-2` | `#5E6C7D` | supporting text on a light ground (4.5:1 on `--surface`) |
| `--ink-3` | `#495868` | supporting text on a tinted ground (6:1 on `--inset`) |
| `--track-dark` | `#5E6C7D` | progress track on the dark exam card |
| `--accent` | `#355F91` | the only accent: current tab, focus ring, links |
| `--on-accent` | `#FFFFFF` | text on `--accent` |
| `--warn` | `#9A6A2A` | cautions |
| `--note-bg/-line/-ink/-head` | `#FBF3E4` `#D9B37C` `#544634` `#7A5423` | the note block |
| `--tag-bg` / `--tag-ink` | `#B07A33` / `#FFFFFF` | the amber tag |
| `--mock-line` / `--mock-ink` / `--sample-bg` | `#E6D2B3` / `#9C8E79` / `#FCFAF4` | sample and mock blocks |
| `--net --web --os --oop --disc --db` | `#DCE8F4` `#DCEDE9` `#F2E4E8` `#E8E1F2` `#E9E9D9` `#F3E5D8` | subject tints: backgrounds and identity marks only, never text |

Two rules the contrast work taught:

- The exam card is dark in both themes. Anything secondary on it uses `--line`, never
  `--ink-2`, or it sits at about 1:1 against the card.
- A tinted ground needs `--ink-3` for supporting text. `--ink-2` on `--inset` measures
  4.46:1 and fails AA by a hair.

## 3. Type

| Face | Where |
| --- | --- |
| IBM Plex Sans Arabic | the whole page in Arabic, and every heading in both languages |
| Inter | the whole page in English |

One heading face everywhere: `h1–h4`, `.cont-t`, `.exam-sub`, `.submini .t`, `.brand-n`.
No component may set its own family.

| Size / line | Use |
| --- | --- |
| 30/38 (32/40 from 640px) | page title |
| 22/30 | the continue card's lecture title |
| 19/26–32 | section heading, exam subject, wide subject card |
| 16/24 | inputs, the ask field, primary action in a card |
| 14/22–24 | body and task rows |
| 13/20–24 | labels, buttons, secondary rows |
| 12.5/20 | captions, hints, plan arithmetic |
| 11/16 | header meta, footer, tab label |

- Arabic line height is 1.6 or more; English sits at 1.5.
- No negative letter-spacing on Arabic. Latin headings take `-.01em`, Arabic takes none.
- Sizes land on 4. Spacing lands on 8 (4 is allowed inside a control).

## 4. Space, radius, width

- Page: `max-width:896px`, `padding-inline:16px` (32px from 640px).
- Radius: card `14px` (the continue card is `18px`), input `12px`, button `8px`, header
  controls `10px`, subject and exam cards `16px`, chips `999px`.
- Section rhythm: `.head` has `32px` above and `11px` below; cards sit `16px` apart.
- On a phone the tab bar is fixed and the body carries `78px` of bottom padding so the last
  row is never under it.

## 5. Components

**Header.** Brand mark 32×32, radius 8, name 15/16 at 600, subtitle 11/16 in `--ink-2`.
Right side (left in RTL): language switch, theme toggle, sign-in. Gap 8.

**Language switch.** A real `<button class="langbtn">`, 44px minimum target, labelled with
the *other* language ("English" while in Arabic), `lang` set to match its own text, and
`aria-label` describing the action ("Switch to English"). Never a flag icon.

**Tab bar (below 640px).** Four items, one section visible at a time, `aria-current="page"`
on the active one. The icon sits in a 36×26 pill that fills with `--accent` when current.

**Section head.** `h2` at 19/32 on the start side, one counter at the end, baseline aligned.
The counter is `nowrap`. A counter that only restates what is already visible is removed.

**Continue card.** Surface card, radius 18, padding 20. Subject 13/20 in `--ink-2`, lecture
title 22/30 at 600, progress row (8px bar + percentage at 13/18 600), then a full-width
primary button at 48px.

**Primary button.** `.btn-p`: `--ink` fill, `--surface` text, min-height 44, padding 0 14,
radius 8, 15/22 at 600. One primary action per screen, named in the student's words
("كمّل", "احفظ ميعادي", "دوّر").

**Secondary button.** `.btn-s`: surface, 1px `--line`, ink text, same size.

**Input.** Min-height 44 (48 for the ask field), 1px `--line`, radius 12, surface ground,
16px text, `font-family:inherit`. Placeholders switch language with the page.

**Chip.** Radius 999, 1px `--line`, 12.5/18, padding 8 12. Used only for example questions.

**Badge.** 10/16, padding 1 7, radius 8, `--inset` ground, `--ink-2` text. States:
not started, done (`.badge.ok`), you are here.

**Progress.** Track 8px, radius 96, `--line-soft` on light ground and `--track-dark` on the
dark exam card; fill `--accent` on light and `--line` on dark. The fill width is the only
thing that changes when a lecture is marked.

**Subject card.** Surface, radius 16, padding 8, one row: name at 16/24, count at 10.5/16 in
`--ink-2`. The subject in progress spans both columns with `--inset` ground and its state
("شغال عليه") at the end. No colour dot: a colour without a legend is noise.

**Exam card.** `--ink` ground, radius 16, padding 16 18, text `--inset`. Subject 19/26 600,
date 13.5/22 on its own line in one script, empty state or countdown, plan arithmetic, the
time field, one line of context. Nothing else lives in it.

**Name finder.** Its own surface card under the exam card: label, input, find button, a live
result region, one line about what to do when the name is missing.

**Disclosure.** Native `<details>/<summary>` for "قبل ما تسأل". No scripted accordions.

**Dialog.** Native-feeling overlay on tokens: surface card, radius 14, max 420px, one button
at 44px. Focus moves to the button when it opens.

**Footer.** 11/16 in `--ink-2`, hairline above, the file-access line and the credit, each in
one language only.

## 6. States

These are written once, at the base, for `a`, `button`, `[role="link"]`, `.qlink`, `.submini` and
`.node`. A component does not restate them.

- `:focus-visible` → 2px `--ink` ring, 2px offset, 4px radius.
- `:hover` → ink moves to `--accent`; bordered things take an `--accent` border.
- `:active` → `translateY(1px)`, never a colour change alone.
- `:disabled`, `[aria-disabled="true"]` → `opacity:.55`, `cursor:not-allowed`.
- Empty states: see section 7. Loading: the run button reads "Running…" and disables itself.
- Transitions are 150ms on background, colour and border, 120ms on transform, and nothing moves on load.

## 6b. Contrast, measured per pair

Measured on the tokens themselves, light theme, the pairs that actually occur on screen. Body text
needs 4.5:1, large text 3:1.

| pair | ratio | verdict |
| --- | --- | --- |
| `--ink` on `--bg` | 12.8 | pass |
| `--ink` on `--surface` | 14.3 | pass |
| `--ink` on `--inset` | 11.9 | pass |
| `--ink-2` on `--bg` | 5.3 | pass |
| `--ink-2` on `--surface` | 5.9 | pass |
| `--ink-2` on `--inset` | 5.0 | pass (was 4.46, ink-2 darkened from #5E6C7D to #586575) |
| `--on-accent` on `--accent` | 6.6 | pass |
| `--warn` on `--bg` | 4.8 | pass (was 4.21, warn darkened from #9A6A2A to #8F6120) |
| `--tag-ink` on `--tag-bg` | 5.7 | pass (was 3.7, tag fill darkened from #B07A33 to #8A5E22) |
| `--mock-ink` on `--surface` | 4.8 | pass (was 3.2, darkened from #9C8E79 to #7C7060) |
| `--note-ink` on `--note-bg` | 8.3 | pass |
| `--note-head` on `--note-bg` | 6.1 | pass |

Dark theme passes every pair it uses: ink 14.9 on ground, 13.1 on card, ink-2 8.6 on ground,
on-accent 8.6 on accent, warn 7.6 on ground.

Colour never carries meaning alone: the language switch names the language, the completed state
says "Completed", the study-day strip names the day count, and the subject tints are backgrounds
with the subject name written on them.

## 7. Empty states

An empty state says what is missing and what to do next, in that order:

- No exam time: "ميعاد امتحانك لسه متسجلش." then "ضيفه في الخانة اللي تحت والعدّاد هيبدأ."
- No progress yet: the counter reads "لسه ما بدأتش" rather than "٠ من ٩".
- No search match: "مفيش نتيجة. جرّب اسم مادة أو كلمة أقصر."
- No files for a lecture: "مفيش ملفات مربوطة بالمحاضرة دي لسه."

## 8. Do

- Do wrap every string before writing any other markup for it.
- Do run the string walker and axe (`wcag2a`, `wcag2aa`) before calling a page finished.
- Do check div and span balance and parse every inline script after a structural edit.
- Do bump the `?v=` string on any file you touch: GitHub Pages caches CSS and JS per URL.
- Do put supporting text on a tinted or dark ground in `--ink-3` or `--line`.
- Do keep Arabic at 1.6 line height and 44px targets.
- Do let one section own the phone screen; the tab bar is the only navigation.

## 9. Don't

- Don't stack two languages on one line, and don't join them with "·".
- Don't put a raw hex value in a component; add a token instead.
- Don't invent a date, a lecture count, a file or a link. If the library has no date, say so.
- Don't assume an exam hour: committees differ, so the hour is the student's own setting.
- Don't colour-code a subject without a legend; a tint may only mark identity, never state.
- Don't put personal data (lab number, seat, exam place) in this repository; the site is public.
- Don't gate reading behind sign-in. Sign-in saves progress and nothing else.
- Don't add a second primary action to a screen.

## 10. Known deviations

Open items, to be closed rather than hidden:

- Header controls (language switch, theme toggle, sign-in) are 32px tall, below the 44px rule.
- Icons are typographic glyphs (☾ ☀ ✎ ⌕ ▤ ✓), not one icon set at 24px with a 2px stroke.
  Replacing them with a single SVG set is not done.
- The countdown arithmetic is a single sentence, not the "8 lectures left · 12 days · one a
  day" form the design calls for.
- Lecture rows on the generic subject page are `div[role="link"]` because they contain their own
  file links and a link cannot nest inside a link. The subject tiles on the home page are real
  `<a href>` now.
