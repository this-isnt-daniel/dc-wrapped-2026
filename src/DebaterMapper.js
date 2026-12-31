import { bestTheme } from './utils/themes';
// Turns GET /api/v1/wrapped/debater into the slide list. A slide is dropped when its data
// is missing, so every Wrapped only shows what it can back up.
import {
  CATEGORIES, DENSE_SLIDE_DURATION, REPLY_MINUTES, SUBSTANTIVE_MINUTES,
} from './constants';
import { bestFinish, lowerHalf, tournamentShort } from './utils/format';

const PROGRESS_THRESHOLD = 0.4; // points: a smaller change counts as holding steady

const share = (v, scale) => (v == null ? null : v / scale);

function minutesSpoken(speeches) {
  let prelim = 0;
  let elim = 0;
  for (const s of speeches) {
    const m = s.position === 4 ? REPLY_MINUTES : SUBSTANTIVE_MINUTES;
    if (s.round?.is_elimination) elim += m;
    else prelim += m;
  }
  return { prelim, elim, total: prelim + elim, speeches: speeches.length };
}

function categoryFacts(categories) {
  const bests = categories?.bests ?? [];
  const avgs = categories?.averages;
  if (!avgs || CATEGORIES.some((c) => avgs[c.key]?.value == null)) return null;
  const rows = CATEGORIES.map((c) => {
    const m = avgs[c.key];
    return {
      ...c,
      value: m.value,
      fieldMean: m.field_mean,
      delta: m.delta,
      percentile: m.percentile,
      best: bests.find((b) => b.category === c.key) ?? null,
      // how far above the field, as a share of the scale: comparable across /40 and /20
      edge: m.field_mean != null ? (m.value - m.field_mean) / c.scale : share(m.value, c.scale),
    };
  });
  const rank = (r) => (r.percentile != null ? r.percentile : r.edge * 1000);
  const sorted = [...rows].sort((a, b) => rank(b) - rank(a));
  return { rows, strongest: sorted[0], weakest: sorted[sorted.length - 1] };
}

function winLossFacts(byResult) {
  if (!byResult || !byResult.won?.speeches || !byResult.lost?.speeches) return null;
  const rows = CATEGORIES.map((c) => {
    const won = byResult.won.average[c.key];
    const lost = byResult.lost.average[c.key];
    return { ...c, won, lost, jump: won != null && lost != null ? (won - lost) / c.scale : null };
  });
  if (rows.some((r) => r.jump == null)) return null;
  const top = [...rows].sort((a, b) => b.jump - a.jump)[0];
  // Nothing sets the wins apart when the largest gap would show as +0.0 or less.
  if (top.won - top.lost < 0.05) return null;
  return { rows, top, wonSpeeches: byResult.won.speeches, lostSpeeches: byResult.lost.speeches };
}

/** The win with the widest team margin, for a season without a finish on the ladder. */
function biggestWin(speeches) {
  const wins = speeches.filter((s) => s.won === true && s.margin > 0);
  if (!wins.length) return null;
  const { margin, opponent, tournament, round } = wins.reduce((best, s) => (s.margin > best.margin ? s : best));
  return { margin, opponent: opponent?.name ?? null, tournament, round };
}

const MAX_RIVALS = 3;

/** Whoever they met most. The record is for a single rival they have beaten at least once. */
function rivalFacts(opponents) {
  const rows = (opponents ?? [])
    .filter((o) => o?.debater?.name && o.debates > 0)
    .map((o) => ({ name: o.debater.name, id: o.debater.id ?? o.debater.name, count: o.debates, wins: o.record?.wins, losses: o.record?.losses }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  if (!rows.length) return null;
  const leaders = rows.filter((r) => r.count === rows[0].count);
  const showRecord = leaders.length === 1 && leaders[0].wins > 0;
  return {
    rows: leaders.slice(0, MAX_RIVALS).map((r) => (showRecord ? r : { ...r, wins: null, losses: null })),
    more: Math.max(0, leaders.length - MAX_RIVALS),
  };
}

function seatFacts(byPosition) {
  const rows = (byPosition || [])
    .filter((p) => p.speeches > 0 && p.position >= 1 && p.position <= 3)
    .map((p) => {
      const total = CATEGORIES.reduce((s, c) => s + (p.average[c.key] ?? 0), 0);
      const field = CATEGORIES.reduce((s, c) => s + (p.field?.[c.key] ?? 0), 0);
      return { position: p.position, speeches: p.speeches, total, field, delta: total - field };
    });
  if (rows.length < 2) return null;
  const best = [...rows].sort((a, b) => b.delta - a.delta)[0];
  return { rows, best };
}

function growthFacts(byTournament, tournaments) {
  const rows = (byTournament || []).filter((t) => t.speeches > 0 && CATEGORIES.every((c) => t.average[c.key] != null));
  if (!rows.length) return null;
  const first = rows[0];
  const last = rows[rows.length - 1];
  const series = CATEGORIES.map((c) => ({
    ...c,
    points: rows.map((t) => ({ label: tournamentShort(t.tournament), value: t.average[c.key] })),
    first: first.average[c.key],
    last: last.average[c.key],
    rise: (last.average[c.key] - first.average[c.key]) / c.scale,
  }));
  const top = [...series].sort((a, b) => b.rise - a.rise)[0];
  // Decide the presentation using the same one-decimal marks shown on screen.
  const improved = series.filter(s => Number(s.last.toFixed(1)) > Number(s.first.toFixed(1)));
  const steady = series.every(s => s.first.toFixed(1) === s.last.toFixed(1));
  const mode = rows.length === 1 ? 'starting' : improved.length ? 'growth' : steady ? 'steady' : 'best';
  const best = [...(tournaments || [])].filter(t => Number.isFinite(t.average) && rows.some(r => r.tournament.id === t.tournament.id))
    .sort((a, b) => b.average - a.average)[0];
  const featured = improved.length ? [...improved].sort((a,b) => b.rise - a.rise)[0] : top;
  return { series, top: featured, mode, best: best ? {
    tournament: tournamentShort(best.tournament), average: best.average,
    series: series.map(s => ({ ...s, value: rows.find(r => r.tournament.id === best.tournament.id).average[s.key] })),
  } : null, from: tournamentShort(first.tournament), to: tournamentShort(last.tournament) };
}

export function mapDebaterToWrapped(payload) {
  const { page, stats } = payload;
  const firstName = payload.first_name || page.debater.name.split(' ')[0];
  const summary = page.summary;
  const tournamentsOldest = [...page.tournaments].reverse();
  const substantive = page.speeches.filter((s) => s.position >= 1 && s.position <= 3);
  const bestSpeech = substantive.reduce((best, s) => (best == null || s.score > best.score ? s : best), null);
  const finishes = page.tournaments.filter((t) => t.finish).map((t) => ({ tournament: t.tournament, finish: t.finish, bracket: t.bracket }));
  const furthest = bestFinish(finishes.map((f) => f.finish));
  const cats = categoryFacts(page.categories);
  const league = page.league_seasons?.[0];

  const card = {
    name: page.debater.name,
    firstName,
    school: page.institution?.name ?? null,
    rounds: stats.total_rounds,
    tournaments: stats.tournaments_debated,
    average: summary.average.value,
    belowAverage: summary.average.field_mean != null && summary.average.value < summary.average.field_mean,
    rank: summary.speaker_rank,
    rankedSpeakers: stats.ranked_speakers,
    furthest,
    breaks: finishes.length,
    winRate: summary.prelim.rate,
    categories: cats?.rows ?? null,
    strongest: cats?.strongest ?? null,
  };

  const slides = [];
  const add = (type, label, data, extra = {}) => slides.push({ id: `${type}-${slides.length}`, type, label, data, ...extra });

  add('welcome', 'Welcome', { firstName, school: card.school, tournaments: stats.tournaments_debated, rounds: stats.total_rounds });
  add('rounds', 'Activity', {
    prelims: stats.prelims_debated,
    elims: stats.elims_debated,
    tournaments: stats.tournaments_debated,
    percentile: stats.activity_percentile,
    field: stats.debaters_total,
  });
  if (page.speeches.length) add('minutes', 'Time on the floor', minutesSpoken(page.speeches));
  if (summary.prelim.wins + summary.prelim.losses > 0) {
    add('win-rate', 'Results', {
      prelim: summary.prelim,
      elim: summary.elim,
      sides: summary.sides,
      percentile: summary.prelim_win_rate?.percentile ?? null,
    });
  }
  const theme = bestTheme(page.speeches);
  card.bestTheme = theme ? { label: theme.label, inferred: theme.inferred } : null;
  if (theme) add('theme', 'Debate themes', { ...theme, total: stats.total_rounds });
  const win = furthest && furthest !== 'broke' ? null : biggestWin(page.speeches);
  if (win) add('best-win', 'Your biggest win', { ...win, breaks: finishes.length });
  else add('furthest', 'Out-rounds', { finishes, furthest, tournaments: stats.tournaments_debated }, { duration: DENSE_SLIDE_DURATION });
  const lowRank = summary.speaker_rank && lowerHalf(summary.average.percentile);
  if (lowRank && bestSpeech) {
    add('best-speech', 'Your best speech', { ...bestSpeech, gain: bestSpeech.score - summary.average.value });
  } else if (summary.speaker_rank && !lowRank) {
    add('rank', 'Speaker rank', {
      rank: summary.speaker_rank,
      ranked: stats.ranked_speakers,
      average: summary.average.value,
      fieldMean: summary.average.field_mean,
      percentile: summary.average.percentile,
    });
  }
  const progress = tournamentsOldest.filter((t) => t.average != null);
  const change = progress.length >= 2 ? progress.at(-1).average - progress[0].average : 0;
  const fell = change < -PROGRESS_THRESHOLD;
  if (progress.length >= 2) {
    const peak = progress.reduce((best, t) => (t.average > best.average ? t : best));
    add('progress', 'Speaker scores', {
      points: progress.map((t) => ({ label: tournamentShort(t.tournament), value: t.average })),
      change,
      peak: fell ? { value: peak.average, label: tournamentShort(peak.tournament) } : null,
      bestSpeech: lowRank ? null : bestSpeech, // it has its own slide
    }, { duration: DENSE_SLIDE_DURATION });
  }
  if (cats) {
    add('scoresheet', 'Your scoresheet', { rows: cats.rows, strongest: cats.strongest.key, speeches: page.categories.speeches }, { duration: DENSE_SLIDE_DURATION });
    add('edge', lowerHalf(cats.strongest.percentile) ? 'Your strongest skill' : 'Your edge', { strongest: cats.strongest });
  }
  const wins = winLossFacts(page.categories?.by_result);
  if (wins) add('wins', 'What wins your rounds', wins, { duration: DENSE_SLIDE_DURATION });
  const topTournaments = page.tournaments
    .filter(entry => entry.tournament?.name && Number.isFinite(entry.average))
    .slice()
    .sort((a, b) => b.average - a.average);
  if (topTournaments.length) {
    const entries = topTournaments.slice(0, 3).map(entry => ({
      tournament: entry.tournament,
      average: entry.average,
      rank: topTournaments.findIndex(other => other.average === entry.average) + 1,
    }));
    card.topTournaments = entries;
    add('top-tournaments', 'Your best tournaments', { entries });
  }
  const seat = seatFacts(page.categories?.by_position);
  if (seat) add('seat', 'Your seat', seat);
  const growth = growthFacts(page.categories?.by_tournament, tournamentsOldest);
  // After a fall the scores slide already leads with the best tournament.
  if (growth && !(fell && growth.mode === 'best')) add('growth', ({growth:'Growth',steady:'Holding your ground',best:'Your strongest showing',starting:'Your starting point'})[growth.mode], growth, { duration: DENSE_SLIDE_DURATION });
  const partners = (page.partners ?? [])
    .filter((p) => p?.debater?.name && p.tournaments > 0)
    .map((p) => ({ name: p.debater.name, id: p.debater.id ?? p.debater.name, count: p.tournaments }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  if (partners.length) add('partners', 'Your partner in crime', { rows: partners, speaker: page.debater.name });
  const rivals = rivalFacts(page.opponents);
  if (rivals) add('opponents', 'Across the floor', { ...rivals, speaker: page.debater.name });
  if (league && league.points > 0) {
    add('league', 'Schools League', {
      season: league.season,
      school: league.institution.name,
      points: league.points,
      schoolTotal: league.school_total,
      schoolRank: league.school_rank,
      schools: league.schools,
      entries: (page.league || []).filter((e) => e.season === league.season && e.points > 0),
    });
  }
  add('debater-card', 'Your card', card, { hold: true });
  add('closing', 'That’s a wrap', { firstName }, { hold: true });

  return { role: 'debater', userName: firstName, card, slides };
}
