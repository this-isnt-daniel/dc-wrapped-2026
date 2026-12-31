import { NumberText } from '../ui/NumberText';
import { FlagCloth } from '../ui/FlagCloth';
import { SkillEvolution } from '../ui/SkillEvolution';
import { useLayoutEffect, useRef } from 'react';
import { Student, Medal } from '../ui/Arcade';
// The 2026 additions: what your Content, Style and Strategy marks say about you.
import { MeterBar } from '../ui/Charts';
import { FINISH_LABEL, fmt1, fmtMark, lowerHalf, ordinal, signed, topShare, tournamentShort } from '../utils/format';

const bestMark = (r) => r.best && <>Your best: <NumberText>{fmtMark(r.best.mark)}</NumberText> at <NumberText>{tournamentShort(r.best.tournament)}</NumberText></>;

// The strongest skill's best mark waits for the next slide.
const pctNote = (r, strongest) =>
  lowerHalf(r.percentile)
    ? r.key === strongest ? 'Your strongest skill' : bestMark(r)
    : r.percentile != null
    ? <>Better than <NumberText>{Math.round(r.percentile) + '%'}</NumberText> of debaters</>
    : r.fieldMean != null
      ? <><NumberText>{signed(r.value - r.fieldMean)}</NumberText> vs the circuit</>
      : '';

// Use the visible animation as the clock so a paused reveal also freezes the number.
const markAnimations = ['fill-meter', 'league-count', 'edge-count', 'theme-count'];
function AnimatedMark({ value, format, selector, sample }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const node = ref.current;
    const section = node.closest('.slide-area');
    if (section.dataset.motion !== 'true') return;
    const target = selector ? node.closest('.stat-row, .cat-row, .s').querySelector(selector) : node;
    const clock = target?.getAnimations().find(a => markAnimations.includes(a.animationName));
    if (!clock) return;
    let frame;
    function update() {
      const timing = clock.effect.getComputedTiming();
      const progress = timing.progress ?? 0;
      node.textContent = format(sample ? sample(progress) : value * progress);
      if (clock.playState === 'finished' || clock.playState === 'idle') node.textContent = format(value);
      else frame = requestAnimationFrame(update);
    }
    update();
    return () => cancelAnimationFrame(frame);
  }, [value, format, selector, sample]);
  return <span ref={ref} className={sample && !selector ? 'league-total' : undefined}>{format(value)}</span>;
}
export function ScoresheetSlide({ slide }) {
  const { rows, strongest } = slide.data;
  return (
    <div className="s">
      <p className="eyebrow rise">Three marks for every speech</p>
      <h2 className="headline rise d1" style={{ marginTop: 8 }}>Your scoresheet</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26, marginTop: 30 }}>
        {rows.map((r, i) => (
          <div key={r.key} className={`cat-row rise d${i + 2}`} data-best={r.key === strongest} style={{ "--delay": (i * .4 + .3) + "s" }}>
            <span className="name"><span className={`skill-icon skill-${r.key}`} aria-hidden="true"/>{r.label}<span className="sr-only">, {r.blurb}</span></span>
            <span className="score"><AnimatedMark value={r.value} format={fmt1} selector=".grow"/><small>/{r.scale}</small></span>
            <div className="bar">
              <MeterBar
                value={r.value}
                max={r.scale}
                mark={lowerHalf(r.percentile) ? null : r.fieldMean}
                delay={0.5 + i * 0.4}
                label={`${r.label} ${fmt1(r.value)} out of ${r.scale}${r.fieldMean != null && !lowerHalf(r.percentile) ? `, circuit average ${fmt1(r.fieldMean)}` : ''}`}
              />
            </div>
            <span className="note">{pctNote(r, strongest)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EdgeSlide({ slide }) {
  const { strongest } = slide.data;
  const quiet = lowerHalf(strongest.percentile);
  return (
    <div className="s">
      <SkillEvolution skill={strongest.key}/>
      <p className="eyebrow rise">{quiet ? 'Your strongest skill is' : 'Your edge is'}</p>
      <h2 className="headline rise d1" style={{ marginTop: 8, fontSize: 'clamp(48px, 16vw, 64px)' }}>
        <span className="red">{strongest.label}</span>
      </h2>
      <p className="body rise d2" style={{ marginTop: 10 }}>
        {quiet ? strongest.best && <>
            <span className="edge-percentile">{fmtMark(strongest.best.mark)}<small> / {strongest.scale}</small></span>
            <span className="edge-share">Your best mark for {strongest.blurb}, at <NumberText>{tournamentShort(strongest.best.tournament)}</NumberText>.</span>
          </>
          : strongest.percentile != null
          ? <>
            <span className="edge-percentile" aria-hidden="true">
              Top <AnimatedMark value={strongest.percentile} format={topShare} selector=".edge-percentile"/>%
            </span>
            <span className="sr-only">Top {topShare(strongest.percentile)}% </span>
            <span className="edge-share">of the circuit for {strongest.blurb}.</span>
          </>
          : <>Your strongest mark against the circuit: {strongest.blurb}.</>}
      </p>
    </div>
  );
}

export function WinsSlide({ slide }) {
  const { rows, top, wonSpeeches, lostSpeeches } = slide.data;
  return (
    <div className="s">
      <p className="eyebrow rise">What sets your wins apart?</p>
      <h2 className="headline rise d1" style={{ marginTop: 8 }}><span className="red">{top.label}</span></h2>
      <p className="body rise d2" style={{ marginTop: 10 }}>
        <NumberText>{fmt1(top.won)}</NumberText> in wins vs <NumberText>{fmt1(top.lost)}</NumberText> in losses, out of <NumberText>{top.scale}</NumberText>.
      </p>
      <div className="matchup rise d3">
        <div className="match-head">
          <b>Wins (<NumberText>{wonSpeeches}</NumberText>)</b><b>Losses (<NumberText>{lostSpeeches}</NumberText>)</b>
        </div>
        {rows.map(r => (
          <div key={r.key} data-skill={r.key} className={r.key === top.key ? 'match-row largest' : 'match-row'}>
            <h3><span className={`skill-icon skill-${r.key}`} aria-hidden="true"/>{r.label}</h3>
            <strong>{fmt1(r.won)}</strong>
            <span className="mark-gap">{signed(r.won - r.lost)}</span>
            <strong>{fmt1(r.lost)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

const SEAT = { 1: '1st speaker', 2: '2nd speaker', 3: '3rd speaker' };

export function SeatSlide({ slide }) {
  const { best } = slide.data;
  const position = SEAT[best.position];
  return (
    <div className="s seat-story">
      <p className="eyebrow">You’re at your best as</p>
      <h2 className="headline red"><NumberText>{position}</NumberText></h2>
      <div className="seat-stage">
        <Student pose={best.position}/>
        <div className="speaker-podium">
          <strong>{fmt1(best.total)}</strong>
          <span><NumberText>{best.speeches}</NumberText> {best.speeches === 1 ? 'speech' : 'speeches'}</span>
        </div>
      </div>
      {best.delta > -0.05 && <p className="body seat-comparison">
        {best.delta < 0.05 ? 'You matched the circuit average' : (
          <><b><NumberText>{signed(best.delta)}</NumberText></b> points above the circuit average</>
        )} for this position.
      </p>}
      <p className="small">Average speaker score in preliminary rounds.</p>
    </div>
  );
}

export function LeagueSlide({ slide }) {
  const { season, school, points, schoolTotal, schoolRank, schools, entries } = slide.data;
  const highest = Math.max(...entries.map(e => e.points));
  const share = schoolTotal > 0 ? Math.round((100 * points) / schoolTotal) : null;
  return (
    <div className="s" style={{ "--entries": entries.length }}>
      <p className="eyebrow rise">{school}</p>
      <div className="hero-num rise d1">
        <span className="big-num"><AnimatedMark value={points} format={fmtMark} sample={t => entries.slice(0, Math.floor(t * entries.length)).reduce((sum, entry) => sum + entry.points, 0)}/></span>
        <span className="unit">League points</span>
      </div>
      {share != null && <p className="body league-share">
        You earned <b className="red-ink"><NumberText>{share + '%'}</NumberText></b> of your school’s <NumberText>{fmtMark(schoolTotal)}</NumberText> points.
      </p>}
      <p className="school-rank"><b><NumberText>{ordinal(schoolRank)}</NumberText></b> of <NumberText>{schools}</NumberText> schools <span>· <NumberText>{season}</NumberText></span></p>
      <div className="league-board" style={{ "--entries": entries.length }}>
        {entries.map((e, i) => (
          <div key={i} className="league-stamp" style={{ "--stamp": i }}>
            <span className="pin" aria-hidden="true"/>
            <b>{e.tournament ? tournamentShort(e.tournament) : e.label}</b>
            {FINISH_LABEL[e.finish] && <span>{FINISH_LABEL[e.finish]}</span>}
            <strong>+{fmtMark(e.points)}</strong>
            {e.finish && e.points === highest && <Medal finish={e.finish}/>}
          </div>
        ))}
      </div>
    </div>
  );
}

// Pixel silhouettes in a 12 by 12 grid on the flag.
const themeIcons = {
  economics: 'M0 7h3v5H0zM4 4h3v8H4zM8 1h3v11H8z',
  education: 'M0 2h4v1h1v8H4v-1H0zM7 3h1V2h4v8H8v1H7z',
  politics: 'M5 0h2v1h2v1h2v1h1v2H0V3h1V2h2V1h2zM1 6h2v4H1zM5 6h2v4H5zM9 6h2v4H9zM0 11h12v1H0z',
  technology: 'M2 2h8v7H2zM4 4v3h4V4zM0 10h12v2H0z',
  environment: 'M5 0h2v1h2v2h1v2h1v3H7v4H5V8H1V5h1V3h1V1h2z',
  transport: 'M2 1h8v1h1v8h-1v2H8v-2H4v2H2v-2H1V2h1zM3 3v3h6V3zM3 7v1h1V7zM8 7v1h1V7z',
  healthcare: 'M4 0h4v4h4v4H8v4H4V8H0V4h4z',
  'international relations': 'M3 0h6v1h2v2h1v6h-1v2H9v1H3v-1H1V9H0V3h1V1h2zM5 1v4h2V1zM5 7v4h2V7zM1 5v2h3V5zM8 5v2h3V5z',
  justice: 'M5 0h2v2h5v1H7v7h3v2H2v-2h3V3H0V2h5zM1 4h1v2h1v2H0V6h1zM10 4h1v2h1v2H9V6h1z',
  sport: 'M3 0h6v1h2v2h1v6h-1v2H9v1H3v-1H1V9H0V3h1V1h2zM4 4v4h4V4zM2 2v2h2V2zM8 8v2h2V8z',
};

export function ThemeSlide({ slide }) {
  const { top } = slide.data;
  const icon = themeIcons[top[0].label.toLowerCase()];
  const initial = Array.from(top[0].label)[0].toUpperCase();
  return (
    <div className="s theme-breeze">
      <div className="theme-wind" aria-hidden="true"><i/></div>
      <p className="eyebrow">Top themes by win rate</p>
      <div className="theme-leader">
      <div className="theme-banner">
        <svg viewBox="0 0 64 56" shapeRendering="crispEdges" aria-hidden="true">
          <path fill="#6e3351" d="M1 52h62v2H1zM6 48h52v3H6z"/>
          <path className="theme-pole" fill="#ffd080" d="M23 2h5v4h-5zM24 6h3v40h-3zM17 46h17v3H17z"/>
          <FlagCloth icon={icon} initial={initial}/>
          <path fill="#ffd080" d="M9 9h2v3h3v2h-3v3H9v-3H6v-2h3zM53 34h2v3h3v2h-3v3h-2v-3h-3v-2h3z"/>
        </svg>
        <Student pose={2}/>
      </div>
        <div>
          <h2 className={top[0].label.length > 10 ? 'headline long-theme' : 'headline'}>{top[0].label}</h2>
          <span className="big-num theme-rate"><AnimatedMark value={top[0].percent} format={Math.round} selector=".theme-rate"/>%</span>
        </div>
      </div>
      <ol className="theme-ranks" start={2}>
        {top.slice(1).map((theme, i) => (
          <li key={theme.label}>
            <span><b className="theme-place">{i + 2}</b> {theme.label}</span>
            <strong>{theme.percent}%</strong>
          </li>
        ))}
      </ol>
    </div>
  );
}
