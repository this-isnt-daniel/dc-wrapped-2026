import { useRef, useState } from 'react';
import { PixelLogo } from '../../src/ui/Pixel';
import { Student } from '../../src/ui/Arcade';
import { NumberText } from '../../src/ui/NumberText';
import { fmt1, ordinal, plural, signed } from '../../src/utils/format';
import { shareCard } from '../../src/utils/shareCard';
import { RedPen, Seat } from './art';
import { MINUTES_PER_ROUND, STANDS_OUT, circuitMarks, leaningOf, listening, ringBlocks } from './data';

const STAGE_NAMES = { final: 'final', semi: 'semi', quarter: 'quarter', octo: 'octo', double_octo: 'double octo' };

/* 1. How much did you judge? ------------------------------------------------ */
export function Rounds({ judge }) {
  const { total, prelims, outRounds, deepest, rank, judges } = judge.rounds;
  // The last seats are the furthest stage they judged. Clamped, because rounds_judged also counts
  // seats without a ballot and the totals here do not.
  const deep = deepest ? Math.min(deepest.count, outRounds) : 0;
  const kindOf = (i) => (i >= total - deep ? 'deep' : i >= prelims ? 'out' : 'prelim');
  const key = [
    ['prelim', prelims, 'prelim'],
    ['out', outRounds - deep, deep ? 'other out-round' : 'out-round'],
    ['deep', deep, STAGE_NAMES[deepest?.stage]],
  ].filter(([, n]) => n > 0);
  const cols = total <= 5 ? total : total <= 30 ? 6 : total <= 42 ? 7 : 9;
  const rows = [];
  for (let i = 0; i < total; i += cols) rows.push(Array.from({ length: Math.min(cols, total - i) }, (_, k) => i + k));
  return (
    <div className="pj pj-rounds">
      <h2 className="lead">
        <span className="hero in">{total}</span>
        <span className="lead-text in">{total === 1 ? 'round' : 'rounds'}<br />judged</span>
      </h2>
      {rank <= judges / 4 && (
        <p className="ribbon in late"><b>{ordinal(rank)}</b> most active of <NumberText>{judges}</NumberText> judges</p>
      )}
      <div className="gallery" data-few={total <= 5 || undefined} data-many={rows.length > 5 || undefined} role="img" aria-label={`One seat per round: ${key.map(([, n, name]) => plural(n, name)).join(', ')}`}>
        {rows.map((row, r) => (
          <div className="tier" key={r} style={{ '--cols': cols, '--inset': rows.length - 1 - r }}>
            {row.map((i) => (
              <span className="seat" key={i} data-kind={kindOf(i)} style={{ '--i': i }}><Seat kind={kindOf(i)} /></span>
            ))}
          </div>
        ))}
      </div>
      <div className="key">
        {key.map(([kind, n, name]) => <span key={kind}><Seat kind={kind} /><NumberText>{plural(n, name)}</NumberText></span>)}
      </div>
    </div>
  );
}

/* 2. How long did you listen? ------------------------------------------------ */
function Block({ className, i, x, y, fill, color }) {
  const h = Math.max(2, Math.round(22 * fill));
  return (
    <g className={className} style={{ '--i': i }}>
      <rect x={x} y={y + 22 - h} width="22" height={h} fill={color} />
      {fill === 1 && <path d={`M${x} ${y}h22v3h-19v19h-3z`} fill="#F5E2CE" opacity=".55" />}
    </g>
  );
}

export function Hours({ judge }) {
  const { total } = judge.rounds;
  const time = listening(total);
  const lap = Math.floor(time.h / 24);
  const inLap = (time.minutes % 1440) / 60;
  const days = time.minutes / 1440;
  const line = days >= 1 ? 'More than a full day of other people’s speeches.'
    : days >= 0.8 ? 'Almost a whole day of other people’s speeches.'
      : 'All of it other people’s speeches.';
  return (
    <div className="pj pj-hours">
      <p className="ask in">You sat and listened for</p>
      <div className="clock" role="img" aria-label={`${time.text} of speeches, drawn on a 24 hour dial`}>
        <svg viewBox="0 0 260 260" shapeRendering="crispEdges" aria-hidden="true">
          {ringBlocks.map(({ x, y }, i) => {
            const fill = Math.max(0, Math.min(1, inLap - i));
            return (
              <g key={i}>
                <rect x={x} y={y} width="22" height="22" fill="#1F4E5A" />
                {lap > 0 && <Block className="tick" i={i} x={x} y={y} fill={1} color="#E5A657" />}
                {fill > 0 && <Block className={lap ? 'tick lap' : 'tick'} i={i} x={x} y={y} fill={fill} color={lap ? '#B53324' : '#E5A657'} />}
              </g>
            );
          })}
        </svg>
        <strong className="hero">{time.h > 0 && <span>{time.h}<small>h</small></span>}{time.m > 0 && <span>{time.m}<small>m</small></span>}</strong>
      </div>
      <h2 className="say in late">{line}</h2>
      <p className="note"><NumberText>{plural(total, 'round')}</NumberText> at <NumberText>{MINUTES_PER_ROUND}</NumberText> minutes of speeches each</p>
    </div>
  );
}

/* 3. Tough or generous? ------------------------------------------------------ */
export function Piles({ judge }) {
  const { lower, par, higher } = judge.marks;
  const total = lower + par + higher;
  const piles = [
    { key: 'lower', label: 'Lower', n: lower },
    { key: 'par', label: 'On par', n: par },
    { key: 'higher', label: 'Higher', n: higher },
  ].map((p) => ({ ...p, rate: (100 * p.n) / total, circuit: circuitMarks[p.key] }));
  const max = Math.max(lower, par, higher);
  // The headline is the pile furthest above the average judge's, if any is clearly above.
  const furthest = [...piles].sort((x, y) => (y.rate - y.circuit) - (x.rate - x.circuit))[0];
  const stands = furthest.rate - furthest.circuit >= STANDS_OUT;
  const lead = stands ? furthest : piles.find((p) => p.n === max);
  const line = stands ? `Often ${lead.label.toLowerCase()}.` : 'Close to average.';
  // One sheet per speech up to 40, then sheets stand for several.
  const per = Math.max(1, Math.ceil(max / 40));
  return (
    <div className="pj pj-piles">
      <h2 className="say in">Tough or generous?<br /><span className="answer">{line}</span></h2>
      <p className="note">On par is within half a point of what other judges gave the same speaker. Dashed lines show the average judge.</p>
      <div className="desk">
        <div className="stacks" role="img" aria-label={piles.map((p) => `${p.label}: ${Math.round(p.rate)}%, average judge ${Math.round(p.circuit)}%`).join('. ')} style={{ '--max': Math.max(max, ...piles.map((p) => (p.circuit * total) / 100)) / per }}>
          {piles.map((p) => (
            <div className="stack" data-kind={p.key} data-top={p === lead || undefined} key={p.key}>
              <b className="average" style={{ '--at': (p.circuit * total) / 100 / per }} />
              {Array.from({ length: Math.ceil(p.n / per) }, (_, i) => (
                <i key={i} style={{ '--i': i, '--x': `${[0, 2, -2, 1, -1, 3, 0, -3][(i * 5 + p.n) % 8]}px` }} />
              ))}
            </div>
          ))}
        </div>
        <div className="desk-front">
          {piles.map((p) => (
            <div key={p.key} data-top={p === lead || undefined}>
              <strong>{Math.round(p.rate)}<small>%</small></strong>
              <span>{p.label}</span>
              <em><NumberText>{`average ${Math.round(p.circuit)}%`}</NumberText></em>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 4. What earns a little extra from you? ------------------------------------- */
function Stroke({ value, max }) {
  // A pen stroke on a 4px grid: two passes with ragged ends, drawn away from the centre line.
  const len = Math.max(4, Math.round((Math.abs(value) / max) * 100));
  const w = `${len / 2}%`;
  return <span className="stroke" data-dir={value < 0 ? 'less' : 'more'} style={{ width: w }}><i /><i /><i /></span>;
}

export function Leaning({ judge }) {
  const { rows, speeches } = judge.leaning;
  const lead = leaningOf(judge.leaning);
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.value)));
  return (
    <div className="pj pj-leaning">
      <h2 className="say in">What earns a little extra from you?</h2>
      <div className="msheet">
        <div className="msheet-head"><span>Marking sheet</span><span><NumberText>{speeches}</NumberText> speeches</span></div>
        <div className="msheet-scale" aria-hidden="true"><span>You give less</span><span>You give more</span></div>
        {rows.map((r, i) => (
          <div className="trait" key={r.key} data-lead={r === lead || undefined} style={{ '--i': i }}>
            <span className="trait-name">{r.label}</span>
            <strong>{signed(r.value)}</strong>
            <div className="trait-line"><Stroke value={r.value} max={max} /></div>
          </div>
        ))}
        <div className="msheet-foot">
          <div className="stamp"><span>{lead ? `${lead.label} first` : 'No favourites'}</span></div>
          <RedPen className="pen" />
        </div>
      </div>
      <p className="note">Points above or below other judges for the same speakers, once your overall marking level is set aside.</p>
    </div>
  );
}

/* 5. The card ----------------------------------------------------------------- */
export function Card({ judge, toast }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const lead = judge.leaning && leaningOf(judge.leaning);
  const { total, rank, judges } = judge.rounds;
  const run = async (mode) => {
    setBusy(true);
    try {
      toast(await shareCard(ref.current, { filename: 'dc-wrapped-2026-judge-prototype.png', title: 'DC Wrapped 2026', mode }));
    } catch (err) {
      console.error(err);
      toast('Couldn’t make the image. Try a screenshot instead.');
    } finally {
      setBusy(false);
    }
  };
  const facts = [
    [total, total === 1 ? 'round judged' : 'rounds judged'],
    [listening(total).text, 'of listening'],
    rank <= judges / 4
      ? [ordinal(rank), `most active of ${judges}`]
      : [judge.rounds.tournaments, judge.rounds.tournaments === 1 ? 'tournament' : 'tournaments'],
    judge.average != null && [fmt1(judge.average), 'average mark given'],
  ].filter(Boolean);
  return (
    <div className="pj pj-card">
      <div className="strap" aria-hidden="true" />
      <div className="badge" ref={ref}><div className="badge-paper">
        <div className="badge-head"><i aria-hidden="true" /><span>DC Wrapped <b>2026</b></span><PixelLogo size={26} circle="#F5E2CE" slash="#B53324" /></div>
        <div className="badge-id">
          <div className="badge-face"><Student /></div>
          <div><h2>{judge.name}</h2><p>Adjudicator</p></div>
        </div>
        <dl>
          {facts.map(([value, label]) => <div key={label}><dt><NumberText>{label}</NumberText></dt><dd>{value}</dd></div>)}
        </dl>
        <div className="badge-foot">
          <div className="stamp"><span>{lead ? `${lead.label} first` : 'On the panel'}</span></div>
          <span className="org">#DCWrapped2026</span>
        </div>
      </div></div>
      <div className="card-buttons">
        <button type="button" className="press hot" disabled={busy} onClick={() => run('share')}>Share card</button>
        <button type="button" className="press" disabled={busy} onClick={() => run('save')}>Save image</button>
      </div>
    </div>
  );
}
