# Judge Wrapped 2026: data notes for the prototype

Source: `debate-tracker-v2`. `GET /api/v1/wrapped/judge` returns `page` (`PublicJudge`) and `stats` (`WrappedJudgeStats`).
Coverage was measured by running those builders over a copy of the tracker's local `debate_tracker.db`
(13 Aug 2026: 9 tournaments, 994 ballots). 226 judges sat at least one debate. The median judged 3.
Re-measure against production before fixing any threshold.

## Statistics

"Judges" is how many of the 226 clear the proposed minimum.

| Statistic | Why a judge cares | Today | Fields | Kind | Judges | Zero, missing, tied, few |
|---|---|---|---|---|---|---|
| Rounds, prelims, out-rounds | The size of the year | Slides 2 and 3 | `stats.total_judged`, `prelims_judged`, `elims_judged` | Supplied | 226 | No out-rounds: that key is hidden |
| Deepest stage | "I judged two finals" | No | `page.rounds_judged[]` | Supplied (tracker PR #41, `307c36b`) | 84 | No out-rounds, or only side brackets (`other`): not picked out |
| Activity rank | Bragging rights | Slide 4, card | `stats.activity_rank`, `judges_total` | Supplied | 67 (top quarter, with ties) | Ties share a rank. Hidden outside the top quarter |
| Listening time | Turns rounds into something you feel | No | `stats.total_judged` | **Derived** | 226 | Always present |
| Rounds per tournament | Where the year happened | No | `page.tournaments[].debates` | Supplied | 66 (2+ tournaments) | One tournament: skip. Tie: name the latest, say "one of" |
| Average mark and by position | "Do I mark high?" | Slide 6 | `stats.average_*`, `page.positions[]` | Supplied | 155 (2+ scored ballots) | Skip below the minimum |
| Lower, on par, higher | The question judges ask each other | Slides 7 to 10 | `summary.marking_split`: `harsh`, `neutral`, `lenient` and each `*_rate.field_mean` | Supplied (tracker PR #40, `d6a8a4e`) | 70 (12+ speeches, agreed) | `marking_split` is null before a stats refresh, and 24 judges have 0 speeches: skip. No pile 5+ points above the average judge: "Close to average" |
| Category leaning | What you reward, separate from how high you mark | No | `page.categories.categories[].tilt`, `tilt_speeches` | Supplied, **unused** | 28 (tracker needs 20+ speeches) | No category at +0.3 or more: "No favourites" |
| Prop and Opp votes | Light, instantly understood | One row on slide 13 | `page.decisions.prop_votes`, `opp_votes` | Supplied | 67 (5+ ballots) | Equal: "Dead even" |

Considered and left out: closest ballot margin and panel agreement (dropped by decision: out-rounds have no speaker scores, and only 27
judges sat on 3+ panels), `stretch` (6 judges have one), `upsets` (none reach 15 ballots), `separation`, `spread` and `stdev`
(hard to explain), per-tournament dissents (too few), school and debater repeat counts (names of school pupils),
round preferences (see below), a tournament timeline (8 of 9 tournaments have no date).

`marking_split` says how often; `summary.harshness` and `leniency` say by how much. The slide shows only the first, because two
comparisons on one chart was too much. The average judge is lower 38%, on par 24%, higher 38% (judges with 5+ ballots). The 5 point
cut-off for the headline is an editorial choice.

## Derived metric (approved)

**Listening time** = `total_judged × 56` minutes, the DC's figure for one debate. It is speech time only: no prep or deliberation.
It is six 8 minute speeches and two 4 minute replies. The debater slides move to the same lengths in a separate PR.

## Problems found in the current judge experience (none changed)

- **Saved card is unreadable.** `src/utils/shareCard.js` sets `backgroundColor: '#251b32'` on the captured node, which replaces the
  cream card. Cocoa text ends up on near-black.
- **Score axis is fixed at 70 to 80** (`src/slides/judge.jsx`). Real averages centre on 69.6. 162 of the 206 judges with scores have a
  position below 70, which draws an empty bar. The sample data (74.6) hides it.
- **"Activity by round" never gets its data.** `prelims_activity_rank`, `breaks_activity_rank` and `summary.prelims_judged` /
  `elims_judged` field means are not in the API, so the slide repeats slide 2.
- **"Favourite round" counts tournaments, not rounds.** `round_preferences` holds the number of tournaments, and out-round names are not
  normalised ("Quarters", "Quarter Final", "Quarterfinals"), so out-rounds are split. `page.rounds_judged` now has true counts per stage.
- **Dissent rate includes solo rounds**, where nobody can disagree. 738 of 826 debates with counted ballots had one ballot. The
  circuit figure shown is 2.3%; on real panels it is 10.9%.
- **Rounds chaired can exceed rounds judged** (27 judges). `chaired` counts seats; `total_judged` counts debates with a ballot.
  `summary.debates` and `rounds_judged` count seats, so they match `chaired`; the totals differ for 52 judges.
- Tracker: the field mean for `summary.stdev` is 15.2 against a judge median of 1.7. It looks as if reply scores are mixed in. Unused here.
