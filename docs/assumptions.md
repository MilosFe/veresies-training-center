# Assumptions made while building without answers

These follow the open questions in the functional spec. Each one is a choice
made so the demo could be built; change the code named here when the real
answer arrives.

| Question | What the demo does | Where |
| --- | --- | --- |
| Is Activity 2 free? | Only Activity 1 is free | `freeSteps` in `src/content/stress-reset.ts` |
| When does the 3-day timer start? | Activity N opens (N - 1) × 3 days after the user pressed "Start my training"; finishing the previous activity is not required | `stepStatus` in `src/lib/user-data/enrolment.ts` |
| 40 or 45 days? | Follows the 3-day rule, so the last activity opens on day 42 | same |
| What does "mandatory" block? | Nothing yet; the badge is only shown | `src/components/Pyramid.tsx` |
| What happens after 6 months? | The end date is shown, access is not cut off | `src/components/training/TrainingPanel.tsx` |
| Payment | A demo button unlocks the training; no payment is taken | same |
| Body Map and Context Map | Generated from saved Body Scans instead of drawn by hand | `src/components/tools/` |
| When is an activity complete? | When the user presses "Mark activity as done" | `src/components/training/StepGate.tsx` |
| Who can see entries? | Only the logged-in user, in their own browser | `src/lib/user-data/` |

## Known limits of the demo

- Accounts, purchases, progress and all entries live in the browser's
  localStorage. They are not shared between devices and are not secure.
- Locked activities are hidden in the browser only. Their text is still in the
  page source, so the real version must check access on the server.
- Activities 2 to 15 are converted from the document by
  `scripts/convert-stress-reset.py`. The text is the author's; headings, lists
  and homework are recognised by simple rules and should be read through once.
- Videos and audio are placeholders with their script where one exists.
- The exercises that stay on paper (Me and My Stress, Emotion Map, Impulse
  Map, Reality Check Map, My 24 Hours, distraction lists) appear as text only;
  their PDFs are not attached yet.
