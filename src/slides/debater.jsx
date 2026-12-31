import { NumberText } from '../ui/NumberText';
import { ClassroomScene } from '../ui/ClassroomScene';
import { useLayoutEffect, useRef } from 'react';
import { RankNumber, RankTrack } from '../ui/RankNumber';
import { CellGrid, PercentileStrip, StepChart } from '../ui/Charts';
import { Medal } from '../ui/Arcade';
import { SUBSTANTIVE_MINUTES } from '../constants';
import './alternates.css';

import {
  FINISH_LABEL, fmt1, lowerHalf, plural, roundLabel, signed, topShare, tournamentShort,
} from '../utils/format';

export function WelcomeSlide({ slide }) {
  const { firstName, school } = slide.data;
  return (
    <div className="s" style={{ position: 'relative' }}>
      <ClassroomScene/>
      <p className="eyebrow rise">Your 2026 season is in.</p>
      <h1 className="headline rise d1" style={{ fontSize: 'clamp(44px, 14vw, 56px)', marginTop: 10 }}>
        Ayubowan,<br /><span className="red">{Array.from(firstName + ".").map((letter, i) => <span key={i} style={{ animationDelay: (0.3 + i * 0.07) + "s" }}>{letter}</span>)}</span>
      </h1>
      {school && <p className="body rise d2" style={{ marginTop: 16 }}>{school}</p>}
      <p className="body s-foot rise d4" style={{ position: 'relative', maxWidth: 220 }}>
        The tab room remembers. <span className="advance-hint" aria-hidden="true">▸</span>
      </p>
    </div>
  );
}

export function RoundsSlide({ slide }) {
  const root = useRef(null);
  const total = slide.data.prelims + slide.data.elims;
  useLayoutEffect(() => {
    const container = root.current;
    const section = container.closest('.slide-area');
    if (section.parentElement.querySelector('.progress.paused') || document.documentElement.classList.contains('still')
      || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cells = container.querySelectorAll('.pop');
    const counter = container.querySelector('.big-num');
    const marker = container.querySelector('[data-marker]');
    const animations = [];
    const duration = Math.min(1100, total * 48);
    const delay = section.dataset.effect === 'handoff' ? 285 : 100;
    const comparison = container.querySelector('.activity-pct');
    counter.textContent = '0';
    if (comparison) comparison.textContent = '0%';
    cells.forEach((cell, i) => {
      animations.push(cell.animate([
        { transform: 'scale(.32)', opacity: 0 },
        { transform: 'none', opacity: 1 },
      ], { delay: delay + i * duration / total, duration: 300, fill: 'backwards', easing: 'ease-out' }));
    });
    if (marker) {
      animations.push(marker.animate([{ left: '0%' }, { left: marker.style.left }], {
        duration: 650, delay: delay + duration, easing: 'ease-out', fill: 'backwards',
      }));
    }
    let frame;
    let elapsed = 0;
    let last = performance.now();
    function count(now) {
      const paused = section.parentElement.querySelector('.progress.paused');
      for (const animation of animations) {
        if (paused && animation.playState === 'running') animation.pause();
        if (!paused && animation.playState === 'paused') animation.play();
      }
      if (!paused) elapsed += now - last;
      last = now;
      counter.textContent = Math.min(total, Math.max(0, Math.floor((elapsed - delay - 140) * total / duration) + 1)) || '0';
      if (comparison) {
        const t = Math.min(1, Math.max(0, (elapsed - delay - duration) / 650));
        comparison.textContent = Math.round(slide.data.percentile * (1 - (1 - t) ** 2)) + '%';
      }
      if (elapsed < delay + duration + 700) frame = requestAnimationFrame(count);
    }
    if (total) frame = requestAnimationFrame(count);
    return () => {
      cancelAnimationFrame(frame);
      animations.forEach(animation => animation.cancel());
      counter.textContent = total;
    };
  }, [total, slide.data.percentile]);
  const { prelims, elims, tournaments, percentile, field } = slide.data;
  return (
    <div className="s" ref={root}>
      <p className="eyebrow rise">This season you debated</p>
      <div className="hero-num rise d1">
        <span className="big-num" style={{ minWidth: String(prelims + elims).length * .48 + 'em', textAlign: 'center' }}>{prelims + elims}</span>
        <span className="unit">rounds</span>
      </div>
      <div style={{ marginTop: 28 }}>
        <CellGrid
          groups={[{ count: prelims, color: 'var(--white)' }, { count: elims, color: 'var(--red)' }]}
          label={`${prelims} prelims in white and ${elims} out-rounds in red`}
        />
      </div>
      <div className="legend" style={{ marginTop: 12 }}>
        <span><span className="sw" style={{ background: 'var(--white)' }} /><NumberText>{prelims}</NumberText> prelims</span>
        <span><span className="sw" style={{ background: 'var(--red)' }} /><NumberText>{plural(elims, 'out-round')}</NumberText></span>
        <span><NumberText>{plural(tournaments, 'tournament')}</NumberText></span>
      </div>
      {percentile != null && (
        <div className="s-foot rise d4" style={{ borderTop: '1px solid var(--line)', paddingTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span className="body">You outpaced</span>
            <span className="activity-pct red">{Math.round(percentile)}%</span>
          </div>
          <PercentileStrip value={percentile} label={`More active than ${Math.round(percentile)}% of debaters`} />
          <span className="small">of the <NumberText>{field}</NumberText> debaters on the <NumberText>2026</NumberText> circuit</span>
        </div>
      )}
    </div>
  );
}

function MinuteDrums({ total }) {
  const ref = useRef(null);
  const digits = String(total);
  useLayoutEffect(() => {
    const counter = ref.current;
    const section = counter.closest('.slide-area');
    const paused = () => section.parentElement.querySelector('.progress.paused');
    const cells = [...section.querySelectorAll('.pop')];
    if (!cells.length) return;
    const reels = [...counter.querySelectorAll('.minute-reel')];
    const rows = Math.ceil(cells.length / 14);
    const grid = cells[0].parentElement;
    const top = grid.getBoundingClientRect().top;
    // Each letter marks one piece. Play the patterns from the bottom up.
    const patterns = [
      ['AAAB', 'CABB', 'CCDB', 'CDDD'],
      ['AB', 'AB', 'AB', 'AB'],
      ['AA', 'AB', 'AB', 'BB'],
      ['AA', 'AA', 'BB', 'BB'],
    ];
    const pieces = [];
    for (let bottom = rows; bottom > 0; bottom -= 4) {
      const band = [];
      for (let col = 0; col < 14;) {
        const pattern = col < 8 ? patterns[0] : patterns[1 + (col / 2 + bottom) % 3];
        const groups = new Map();
        pattern.forEach((line, y) => {
          const row = bottom - 4 + y;
          if (row < 0) return;
          Array.from(line).forEach((letter, x) => {
            const cell = cells[row * 14 + col + x];
            if (!cell) return;
            if (!groups.has(letter)) groups.set(letter, []);
            groups.get(letter).push(cell);
          });
        });
        band.push([...groups.values()].reverse());
        col += pattern[0].length;
      }
      for (let i = 0; i < 4; i++) {
        for (const group of band) if (group[i]) pieces.push(group[i]);
      }
    }
    if (paused() || section.dataset.motion !== 'true') return;

    // Land out-round pieces first, then build the prelim stack above them.
    const orderedPieces = pieces.flatMap(piece => [
      piece.filter(cell => cell.dataset.minuteKind === 'elim'),
      piece.filter(cell => cell.dataset.minuteKind === 'prelim'),
    ]).filter(piece => piece.length);
    orderedPieces.sort((a, b) => Number(b[0].dataset.minuteKind === 'elim') - Number(a[0].dataset.minuteKind === 'elim'));
    const startDelay = section.dataset.effect === 'melt' ? 680 : section.dataset.effect === 'handoff' ? 430 : 120;
    const drops = orderedPieces.flatMap((piece, index) => {
      const bottom = Math.max(...piece.map(cell => cell.getBoundingClientRect().bottom));
      const last = index === orderedPieces.length - 1;
      const beat = index < 2 ? index * 440
        : last ? 2630 : 850 + (index - 2) * 1520 / Math.max(1, orderedPieces.length - 3);
      const delay = startDelay + beat;
      const duration = index < 2 ? 420 : last ? 420 : 340;
      const fall = 'translateY(' + (top - bottom - 2) + 'px)';
      return piece.map(cell => {
        const animation = cell.animate([
          { transform: fall, opacity: 0, offset: 0 },
          { transform: fall, opacity: 1, offset: .025, easing: 'cubic-bezier(.42,0,.85,.65)' },
          { transform: 'translateY(0)', opacity: 1, offset: .78 },
          { transform: 'translateY(1px)', filter: 'brightness(1.14)', offset: .86 },
          { transform: 'translateY(0)', filter: 'brightness(1)', offset: 1 },
        ], { delay, duration, fill: 'backwards' });
        return { animation, landing: delay + duration * .78 };
      });
    }).sort((a, b) => a.landing - b.landing);
    const finalLanding = drops.at(-1).landing;
    const lock = grid.animate([
      { filter: 'brightness(1)' },
      { filter: 'brightness(1.12)', offset: .3 },
      { filter: 'brightness(1)' },
    ], { delay: finalLanding, duration: 170, fill: 'backwards' });
    const settle = counter.animate([
      { transform: 'translateY(0)' },
      { transform: 'translateY(1px)', offset: .35 },
      { transform: 'translateY(0)' },
    ], { delay: finalLanding, duration: 120, fill: 'backwards' });

    const animations = [...drops.map(drop => drop.animation), lock, settle];
    let frame;
    let landed = 0;
    const clock = drops.at(-1).animation;
    function render() {
      const time = Number(clock.currentTime);
      const freeze = paused();
      for (const animation of animations) {
        if (freeze && animation.playState === 'running') animation.pause();
        if (!freeze && animation.playState === 'paused') animation.play();
      }
      while (landed < drops.length && drops[landed].landing <= time) landed++;
      const next = drops[landed]?.landing ?? time;
      const size = drops.slice(landed, landed + 4).filter(drop => drop.landing === next).length;
      const progress = Math.min(total, (landed + Math.max(0, 1 - (next - time) / 50) * size) * total / cells.length);
      reels.forEach((reel, i) => {
        const place = 10 ** (reels.length - i - 1);
        const digit = Math.floor(progress / place) % 10;
        const roll = Math.max(0, progress % place - place + 1);
        reel.style.transform = 'translateY(-' + (digit + roll) * 100 / 11 + '%)';
      });
      if (lock.playState !== 'finished' && clock.playState !== 'idle') frame = requestAnimationFrame(render);
      else reels.forEach(reel => reel.style.removeProperty('transform'));
    }
    render();
    return () => {
      cancelAnimationFrame(frame);
      drops.forEach(({ animation }) => animation.cancel());
      lock.cancel();
      settle.cancel();
    };
  }, [total]);

  return <span className="big-num minute-drums" ref={ref} aria-label={total + ' minutes'}>
    {Array.from(digits, (digit, i) => <span className="minute-slot" key={i} aria-hidden="true">
      <span className="minute-reel" style={{ '--digit': digit }}>
        {Array.from({ length: 11 }, (_, n) => <span key={n}>{n % 10}</span>)}
      </span>
    </span>)}
  </span>;
}
export function MinutesSlide({ slide }) {
  const { prelim, elim, total, speeches, estimatedRounds = 0, estimatedMinutes = 0 } = slide.data;
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  // Keep the stack to ten rows. Larger seasons group minutes into each brick.
  let minutesPerBrick = Math.max(1, Math.ceil(total / 140));
  while (Math.ceil(prelim / minutesPerBrick) + Math.ceil(elim / minutesPerBrick) > 140) minutesPerBrick++;
  const prelimBricks = Math.ceil(prelim / minutesPerBrick);
  const outRoundBricks = Math.ceil(elim / minutesPerBrick);
  return (
    <div className="s">
      <p className="eyebrow rise">{estimatedRounds ? 'Your estimated time on the floor' : 'At the podium you spoke for'}</p>
      <div className="hero-num rise d1">
        <MinuteDrums total={total}/>
        <span className="unit">min</span>
      </div>
      <p className="body minute-total" style={{ marginTop: 8 }}>
        That’s <NumberText>{hours > 0 ? `${plural(hours, 'hour')} ${mins ? `${mins} min` : ''}` : `${mins} min`}</NumberText>
        {estimatedRounds ? <>, including <NumberText>{estimatedMinutes}</NumberText> min estimated at <NumberText>{SUBSTANTIVE_MINUTES}</NumberText> min per unscored out-round.</>
          : <> across <NumberText>{plural(speeches, 'speech', 'speeches')}</NumberText>.</>}
      </p>
      <div className="minute-grid" style={{ '--minute-rows': Math.max(1, Math.ceil((prelimBricks + outRoundBricks) / 14)) }}>
        <CellGrid
          columns={Math.max(14, Math.ceil(Math.sqrt(total)))} // stays square, so long seasons still fit
          gap={1}
          groups={[{ count: prelimBricks, color: '#fffdff', kind: 'prelim' }, { count: outRoundBricks, color: '#fe546f', kind: 'elim' }]}
          label={`${prelim} minutes in prelims, ${elim} in out-rounds. Each brick represents up to ${minutesPerBrick} minutes.`}
        />
      </div>
      <div className="legend s-foot">
        <span><span className="sw" style={{ background: '#fffdff' }} /><NumberText>{prelim}</NumberText> min in prelims</span>
        {elim > 0 && <span><span className="sw" style={{ background: '#fe546f' }} /><NumberText>{elim}</NumberText> in out-rounds</span>}
      </div>
    </div>
  );
}

export function WinRateSlide({ slide }) {
  const { prelim, elim, sides, percentile } = slide.data;
  const prop = sides.prop;
  const opp = sides.opp;
  // Below the middle of the circuit the ballot counts wins and leaves the rates out.
  const quiet = lowerHalf(percentile);
  const better = !quiet && prop.rate != null && opp.rate != null && prop.rate !== opp.rate ? (prop.rate > opp.rate ? 'Proposition' : 'Opposition') : null;
  return (
    <div className="s ballot-story">
      <div className="paper-wrap">
        <div className="ballot-seep" aria-hidden="true"><i/><i/><i/><i/><i/></div>
        <article className="ballot">
        <header>Preliminary rounds
          <svg viewBox="0 0 20 20" width="30" aria-hidden="true" shapeRendering="crispEdges">
            <path fill="#c82236" d="M3 13h2v-2h2V9h2V7h2V5h2V3h2V1h4v4h-2v2h-2v2h-2v2h-2v2H9v2H7v2H3Z"/>
            <path fill="#392338" d="M1 16h3v3H1zM14 4h2v2h-2zM12 6h2v2h-2z"/>
          </svg>
        </header>
        <div className="ballot-rate">
          <span className="big-num">{quiet ? prelim.wins : <>{Math.round(prelim.rate)}<small>%</small></>}</span>
          <span>{quiet ? (prelim.wins === 1 ? 'prelim won' : 'prelims won') : 'of prelims won'}</span>
          {!quiet && <span className="prelim-total"><NumberText>{prelim.wins + prelim.losses}</NumberText> prelims</span>}
        </div>
        <div className="ink-area">
          <div className="impression">
            <svg viewBox="0 0 12 10" width="16" aria-hidden="true"><path fill="currentColor" d="M0 4h3v2h2V4h2V2h2V0h3v3h-2v2H8v2H6v2H3V7H0z"/></svg>
            {quiet ? <><NumberText>2026</NumberText> season</> : <><NumberText>{prelim.wins}</NumberText> {prelim.wins === 1 ? 'win' : 'wins'}</>}
          </div>
          <div className="rubber-stamp" aria-hidden="true"/>
        </div>
      </article></div>
        <div className="ballot-strips">
          {Object.entries({ Proposition: prop, Opposition: opp }).map(([name, side]) => (
            <div key={name}>
              <span className={better === name ? 'stronger' : ''}>{name}</span>
              <b>{side.wins} <small>{side.wins === 1 ? 'win' : 'wins'}</small></b>
              <span className="side-win-pixels" aria-hidden="true">
                {Array.from({ length: side.wins }, (_, i) => <i key={i} style={{ '--win-delay': (1.15 + i * .065 + (name === 'Opposition' ? .15 : 0)) + 's' }}/>)}
              </span>
            </div>
          ))}
        </div>
      {percentile != null && !quiet && <p className="body">A better record than <b className="red-ink"><NumberText>{Math.round(percentile) + '%'}</NumberText></b> of the circuit.</p>}
      {better && <p className="small rise d4" style={{ marginTop: 10 }}>You’re stronger on {better}.</p>}
      {(quiet ? elim.wins > 0 : elim.wins + elim.losses > 0) && (
        <div className="stat-row rise d5">
          <span className="k">{quiet ? 'Out-rounds won' : 'Out-rounds'}</span>
          <span className="v">{quiet ? elim.wins : `${elim.wins}–${elim.losses}`}</span>
        </div>
      )}
    </div>
  );
}

const LADDER = ['octo', 'quarter', 'semi', 'finalist', 'champion'];
const LADDER_LABEL = { octo: 'Octo', quarter: 'Quarter', semi: 'Semi', finalist: 'Final', champion: 'Win' };

const hop = 490;
const landing = i => 420 + hop * i;

function Award({ finish }) {
  if (finish === 'semi') return <Medal finish={finish}/>;
  return <svg viewBox="0 0 24 24" shapeRendering="crispEdges">
    {finish === 'champion' ? <>
      <path fill="#cc622d" d="M1 6h3v3h3v2h2V7h2V3h2v4h2v4h2V9h3V6h3v7h-2v8H3v-8H1z"/>
      <path fill="#ffd080" d="M1 5h3v3h3v2h2V6h2V2h2v4h2v4h2V8h3V5h3v6h-2v5H3v-5H1zM3 17h18v2H3z"/>
      <path fill="#fffbd6" d="M1 5h3v3H1zM11 2h2v4h-2zM20 5h3v3h-3zM4 17h6v1H4z"/>
      <path fill="#df0772" d="M11 10h2v1h1v3h-1v1h-2v-1h-1v-3h1z"/>
    </> : finish === 'finalist' ? <>
      <path fill="none" stroke="#aca6de" strokeWidth="2" d="M6 5H2v5h2v2h4M18 5h4v5h-2v2h-4"/>
      <path fill="#dadbff" d="M5 2h14v8h-2v3h-3v2h-1v4h4v2H7v-2h4v-4h-1v-2H7v-3H5z"/>
      <path fill="#fff" d="M5 2h14v2H5zM7 5h2v5H7z"/>
      <path fill="#8177ae" d="M16 5h3v5h-2v3h-3v-2h2zM6 21h12v2H6z"/>
    </> : <>
      <path fill="#df0772" d="M6 10h12v13l-6-4-6 4z"/>
      <path fill={finish === 'quarter' ? '#01cbcf' : '#ac92ff'} d="M8 1h8v2h3v3h2v8h-2v3H5v-3H3V6h2V3h3z"/>
      <path fill="ivory" d="M11 4h2v3h2v1h2v2h-2v1h-2v3h-2v-3H9v-1H7V8h2V7h2z"/>
    </>}
  </svg>;
}

function Climber({ reached, finish }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const token = ref.current;
    const slide = token.closest('.slide-area');
    if (slide.dataset.motion !== 'true') return;
    const steps = [...token.closest('.stairs').querySelectorAll('.block')];
    const delay = slide.dataset.effect === 'card-slide' ? 650 : ['handoff', 'gust'].includes(slide.dataset.effect) ? 360 : 0;
    const end = steps[reached];
    const stride = steps[1].parentElement.offsetLeft - steps[0].parentElement.offsetLeft;
    const duration = landing(reached) + 200;
    const frames = [];
    function pose(ms, step, lift, squash = 1) {
      const dx = (step - reached) * stride;
      const dy = end.offsetHeight - steps[Math.floor(step)].offsetHeight - lift;
      frames.push({offset: ms / duration, transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + (2 - squash) + ',' + squash + ')'});
    }
    pose(0, 0, 44);
    pose(220, 0, 44);
    pose(320, 0, 33, 1.08);
    for (let i = 0; i <= reached; i++) {
      const time = landing(i);
      pose(time, i, 0);
      pose(time + 42, i, 0, .73);
      pose(time + 100, i, 0, 1.05);
      if (i === reached) break;
      pose(time + 140, i, 0, .88);
      const rise = steps[i + 1].offsetHeight - steps[i].offsetHeight;
      for (let n = 1; n < 16; n++) {
        const t = n / 16;
        pose(time + 140 + 350 * t, i + t, rise * t + 164 * t * (1 - t), 1 + .14 * Math.abs(2*t - 1));
      }
    }
    pose(duration, reached, 0);
    const walk = token.querySelector('.orb').animate(frames, {duration, delay, fill:'backwards'});
    const progress = slide.closest('.stage').querySelector('.progress');
    const sync = () => {
      if (walk.playState === 'finished') return;
      if (progress.classList.contains('paused')) walk.pause();
      else walk.play();
    };
    const observer = new MutationObserver(sync);
    observer.observe(progress, {attributes:true, attributeFilter:['class']});
    sync();
    return () => { observer.disconnect(); walk.cancel(); };
  }, [reached]);
  return <span className="stage-token" ref={ref}>
    <span className="orb"><svg viewBox="0 0 16 16" shapeRendering="crispEdges">
      <path fill="#db754e" d="M5 0h6v1h2v2h2v2h1v6h-1v2h-2v2h-2v1H5v-1H3v-2H1v-2H0V5h1V3h2V1h2z"/>
      <path fill="#ffb688" d="M5 0h6v1h2v2h2v7h-2v2h-2v2H4v-1H2v-2H0V5h1V3h2V1h2z"/>
      <path fill="#ffeac2" d="M5 0h6v1h2v2h1v5h-2v2h-2v2H3v-1H1V9H0V5h1V3h2V1h2z"/>
      <path fill="white" d="M5 2h4v2H6v2H4v2H2V5h2V3h1z"/>
    </svg></span>
    <span className="prize"><Award finish={finish}/></span>
    {Array.from({length:8}, (_,i) => <i key={i} style={{'--angle':i*45+'deg'}}/>)}
  </span>;
}
export function FurthestSlide({ slide }) {
  const { finishes, furthest } = slide.data;
  if (!furthest || furthest === 'broke') {
    const broke = finishes.length;
    return (
      <div className="s">
        <p className="eyebrow rise">Out-rounds</p>
        <h2 className="headline rise d1" style={{ marginTop: 10 }}>
          {broke ? `You broke ${broke === 1 ? 'once' : `${broke} times`}.` : 'No breaks. Yet.'}
        </h2>
        <p className="body rise d2" style={{ marginTop: 16 }}>
          {broke
            ? 'Every break is a seat at the table most teams never get.'
            : 'Breaking is the hardest step on the circuit. Every prelim this year counts towards the next one.'}
        </p>
      </div>
    );
  }
  const reached = LADDER.indexOf(furthest);

  const at = finishes.filter((f) => f.finish === furthest).map((f) => tournamentShort(f.tournament));
  return (
    <div className="s">
      <p className="eyebrow rise">You went as far as the</p>
      <h2 className="headline rise d1" style={{ marginTop: 8, fontSize: 'clamp(40px, 13vw, 52px)' }}>
        {FINISH_LABEL[furthest]}
      </h2>
      <p className="body rise d2" style={{ marginTop: 8 }}>at {at.join(', ')}</p>
      <div className="stairs" style={{ "--arrival": (landing(reached) + 200) + "ms" }} role="img" aria-label={`Out-round ladder up to the ${FINISH_LABEL[furthest]}`}>
        {LADDER.map((step, i) => (
          <div key={step} className="step" style={{ "--hit": landing(i) + "ms" }}>
            <div
              className={`block pop ${i < reached ? 'reached' : i === reached ? 'best' : 'ahead'}`}
              style={{ "--level": i, "--step-delay": landing(i) - 380 + "ms" }}
            />
            {i === reached && <Climber reached={reached} finish={furthest}/>}<span className="lab">{LADDER_LABEL[step]}</span>
          </div>
        ))}
      </div>
      <div className="s-foot rise d4">
        <div className="stat-rows" style={{ flex: 1 }}>
          {finishes.slice(0, 3).map((f) => (
            <div key={f.tournament.id} className="stat-row" style={{ padding: '6px 0' }}>
              <span className="k" style={{ fontSize: 14 }}>{tournamentShort(f.tournament)}</span>
              <span className="v" style={{ fontSize: 16 }}>{FINISH_LABEL[f.finish]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Stands in for the ladder when there is no finish to climb to. */
export function BestWinSlide({ slide }) {
  const { margin, opponent, tournament, round, breaks } = slide.data;
  return (
    <div className="s">
      <p className="eyebrow rise">Your biggest win came by</p>
      <div className="hero-num rise d1">
        <span className="big-num">{fmt1(margin)}</span>
        <span className="unit">{fmt1(margin) === '1.0' ? 'point' : 'points'}</span>
      </div>
      {opponent && <p className="body rise d2">against <b className="red-ink">{opponent}</b></p>}
      <div className="stat-rows s-foot rise d4">
        <div className="stat-row"><span className="k">Tournament</span><span className="v">{tournamentShort(tournament)}</span></div>
        <div className="stat-row"><span className="k">Round</span><span className="v">{roundLabel(round)}</span></div>
        {breaks > 0 && <div className="stat-row"><span className="k">Breaks this season</span><span className="v">{breaks}</span></div>}
      </div>
    </div>
  );
}

/** Stands in for the speaker rank in the lower half of the field. */
export function BestSpeechSlide({ slide }) {
  const { score, gain, tournament, round } = slide.data;
  return (
    <div className="s">
      <p className="eyebrow rise">Your best speech scored</p>
      <div className="hero-num rise d1"><span className="big-num">{fmt1(score)}</span></div>
      {gain >= 0.05 && <p className="body rise d2"><b className="red-ink"><NumberText>{signed(gain)}</NumberText></b> on your own season average</p>}
      <div className="stat-rows s-foot rise d4">
        <div className="stat-row"><span className="k">Tournament</span><span className="v">{tournamentShort(tournament)}</span></div>
        <div className="stat-row"><span className="k">Round</span><span className="v">{roundLabel(round)}</span></div>
      </div>
    </div>
  );
}

export function RankSlide({ slide }) {
  const { rank, ranked, average, fieldMean, percentile } = slide.data;
  const pct = percentile ?? (ranked ? 100 * (1 - (rank - 1) / ranked) : null);
  return (
    <div className="s">
      <p className="eyebrow rise">You ranked</p>
      <div className="hero-num rise d1">
        <span className="big-num"><RankNumber value={rank} start={ranked}/></span>
      </div>
      <p className="body rise d2" style={{ marginTop: 8 }}>
        out of <NumberText>{ranked}</NumberText> speakers{pct != null && <> · <b className="red-ink">top <NumberText>{topShare(pct) + '%'}</NumberText></b></>}
      </p>
      {pct != null && (
        <div className="rise d3" style={{ marginTop: 28 }}>
          <RankTrack rank={rank} total={ranked}/>
        </div>
      )}
      <div className="stat-rows s-foot rise d4">
        <div className="stat-row"><span className="k">Your average speaker score</span><span className="v">{fmt1(average)}</span></div>
        {fieldMean != null && <div className="stat-row"><span className="k">Circuit average</span><span className="v dim">{fmt1(fieldMean)}</span></div>}
      </div>
    </div>
  );
}

export function ProgressSlide({ slide, actions }) {
  const { points } = slide.data;
  const change = points[points.length - 1].value - points[0].value;
  const magnitude = fmt1(Math.abs(change));
  return (
    <div className="s">
      <p className="eyebrow rise">First tournament to last</p>
      <div className="hero-num rise d1">
        <span className="big-num" style={{ color: change >= 0 ? 'var(--white)' : 'var(--muted)' }}>{signed(change)}</span>
      </div>
      <p className="body rise d2" style={{ marginTop: 6 }}>
        {Math.abs(change) > 0.4
          ? `Your average ${change > 0 ? 'rose' : 'fell'} by ${magnitude} ${magnitude === '1.0' ? 'point' : 'points'}.`
          : 'You finished close to where you started.'}
      </p>
      <div className="rise d3" style={{ marginTop: 18 }}>
        <StepChart onInspect={actions.onInspect} points={points} label={`Average speaker score per tournament: ${points.map((p) => `${p.label} ${p.value}`).join(', ')}`} />
      </div>
    </div>
  );
}
