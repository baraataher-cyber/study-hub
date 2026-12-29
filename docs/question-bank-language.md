# Question bank: it has no language mode

Status: deliberate for now, not an oversight. Written down so it is not lost.

## What is true today

`mnu/files/discrete/emtehanat-sabeqa.html` is Arabic-only by construction:
- no `data-lang` on `<html>`, no language switch in the page, no `.ar` / `.en` pairs
  (one of each in the whole file, both inside a single label, not a switching pair);
- its content is ~450 Arabic questions plus English technical terms that stay in Latin
  script by design (the page isolates them, it does not translate them).

So a student who sets the hub to English and lands on this page gets the whole page in
Arabic, in RTL, with the shared header and footer in Arabic too. It reads as Arabic
content, not as a broken page. That is the state we are choosing to keep for now.

## Why it stays that way for the moment

Translating roughly 450 questions and their explanations is its own project, with its own
review: the Arabic wording is the teaching material, and a rushed translation would damage
the thing students actually study from. Do not bolt a language switch onto this page until
that work exists.

## The words already written for the day it gets a mode

From ChatGPT's verdict on the character's voice (29 Dec), the lines for this page, English
side ready to drop in:

| Moment | Arabic (live) | English (parked) |
|---|---|---|
| starting a paper | قدامك {n} أسئلة. اقرأ المطلوب في كل سؤال قبل ما تختار. | Ten questions ahead. Read what each one asks before choosing. |
| questions left | فاضل {n} سؤال. راجعهم قبل ما تسلّم. | {n} questions left. Review them before submitting. |
| answer right | صح. بص على السبب كمان، هتحتاج نفس الفكرة في أسئلة تانية. | Right. Check the reasoning too. You'll need the same idea in other questions. |
| answer wrong | الإجابة {answer}، مش {picked}. ركّز في الفرق بينهم؛ ده أساس السؤال. الحل تحت. | It's {answer}, not {picked}. The distinction is what this question tests. The solution is below. |
| paper submitted, 100% | خلصتها كلها صح. مفيش حاجة محتاجة مراجعة في الورقة دي. | — (not in the list yet) |
| paper submitted, 80-99% | خلّصت الورقة. راجع السؤالين اللي غلطوا وكمّل. | — (not in the list yet) |
| paper submitted, 50-79% | الورقة خلصت. راجع الغلطات قبل ما تدخل على اللي بعدها. | — (not in the list yet) |
| paper submitted, under 50% | النتيجة دي محتاجة مراجعة للفصل. ابدأ بـ {chapter} وبعدها ارجع للورقة. | — (not in the list yet) |
| empty state | لسه مبدأتش هنا. أول سؤال موجود تحت. | Nothing started here yet. Your first question is below. |

The four paper-result lines have no English yet; they are not invented here, and are asked
for rather than guessed.

## When this page does get a mode

1. Add `data-lang` handling and a switch that matches the rest of the hub.
2. Wrap the page's own labels in `.ar` / `.en` pairs, the way the summary pages do.
3. The moment lines are already rendered through one function each (`say()` in
   `startPaper`, the `mnu-say` slots), so they take a pair rather than a string.
4. Re-run the proof used for the rest of the chrome: both languages at 1280 and 390,
   no horizontal scroll, no console errors, header height unchanged.
