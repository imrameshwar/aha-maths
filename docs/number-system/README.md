# Not on the Map: number system script

The finished script for the new number system site. The site is built in `number-system/` in the main folder; it is not linked from the live site.

**Building it? Start with `BUILD-PLAN.md`.**

- `world.md`: the story world, characters, opening and shared rules.
- `teaching-plan.md`: what each chapter teaches and the common mistakes it targets.
- `chapters/ch1.md` to `ch9.md`: the script. Each ends with an answer key.
- `daily.md`: three plain pages of everyday questions, with no story.
- `practice/`: the Practice Room, 240 questions with worked solutions (25 per chapter, 15 extra for Classes 9 and 10). Edit the JSON files, then run `practice/build.py` to rebuild `practice.md`.
- `checks/`: one script per chapter that checks its numbers and game levels (`python3 docs/number-system/checks/ch1.py`).

- `reviews/round-1/`: ten reviews of draft 1, by AI reviewers playing different roles.
- `reviews/round-2/`: the same ten reviewers on draft 2.
- `reviews/round-3/`: the same ten on draft 3, and three checks of the repairs (`*-repairs.md`) that made draft 4.
- `decisions-draft-2.md`, `decisions-draft-3.md`: what changes in each draft, and why.

**Status:** the story script is finished as draft 4. In round 3 all ten AI reviewers scored it 8 to 9 out of 10 (draft 1: 5.5 to 7; draft 2: 7 to 8), and the serious problems they found are repaired. The Practice Room is written: 237 of its 240 answers are recomputed by `checks/practice.py`; the three proofs (9-23 to 9-25) are only partly checked by the script. It has not been through the ten reviewers. No real learner has tested the script yet, and the Hindi still needs a native speaker.

**When building:** where a question asks for lowest terms (such as 4-05), the page must check the form as well as the value, because 15/21 equals 5/7.
