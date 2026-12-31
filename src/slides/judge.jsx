import { NumberText } from '../ui/NumberText';
import { CellGrid, PercentileStrip } from '../ui/Charts';
import { RankNumber } from '../ui/RankNumber';
import { ClassroomScene } from '../ui/ClassroomScene';
import { RedPen } from '../ui/JudgeArt';
import { JUDGE_ROUND_MINUTES } from '../constants';
import { fmt1, plural, signed, topShare } from '../utils/format';

export function JudgeWelcomeSlide({ slide }) {
  const { firstName, rounds, tournaments } = slide.data;
  return (
    <div className="s" style={{ position: 'relative' }}>
      <ClassroomScene/>
      <p className="eyebrow rise">Adjudicator · 2026 season</p>
      <h1 className="headline rise d1" style={{ fontSize: 'clamp(44px, 14vw, 56px)', marginTop: 10 }}>
        Ayubowan,<br /><span className="red">{firstName}.</span>
      </h1>
      <p className="body rise d2" style={{ marginTop: 16, maxWidth: 260 }}>
        <NumberText>{plural(rounds, 'round')}</NumberText> across <NumberText>{plural(tournaments, 'tournament')}</NumberText>. Here’s how you judged them.
      </p>
    </div>
  );
}

export function JudgeRoundsSlide({ slide }) {
  const { prelims, outRounds: elims, total, tournaments, chaired } = slide.data;
  return (
    <div className="s">
      <p className="eyebrow rise">This season you judged</p>
      <div className="hero-num rise d1">
        <span className="big-num">{total}</span>
        <span className="unit">{total === 1 ? 'round' : 'rounds'}</span>
      </div>
      <div style={{ marginTop: 28 }}>
        <CellGrid
          groups={[{ count: prelims, color: 'var(--white)' }, { count: elims, color: 'var(--red)' }]}
          label={`${plural(prelims, 'prelim')} in white and ${plural(elims, 'out-round')} in red`}
        />
      </div>
      <div className="legend" style={{ marginTop: 12 }}>
        <span><span className="sw" style={{ background: 'var(--white)' }} /><NumberText>{plural(prelims, 'prelim')}</NumberText></span>
        <span><span className="sw" style={{ background: 'var(--red)' }} /><NumberText>{plural(elims, 'out-round')}</NumberText></span>
      </div>
      <div className="stat-rows s-foot rise d4">
        <div className="stat-row"><span className="k">Tournaments</span><span className="v">{tournaments}</span></div>
        {chaired > 0 && <div className="stat-row"><span className="k">Rounds you chaired</span><span className="v red">{chaired}</span></div>}
      </div>
    </div>
  );
}

// 24 blocks on a circle, snapped to a 2px grid. Block 0 is just past twelve o'clock.
const HOUR_BLOCKS = Array.from({ length: 24 }, (_, i) => {
  const a = ((i + 0.5) / 24) * 2 * Math.PI;
  const snap = (v) => Math.round(v / 2) * 2;
  return { x: snap(130 + Math.sin(a) * 112 - 11), y: snap(130 - Math.cos(a) * 112 - 11) };
});

function HourBlock({ className, i, x, y, fill, color }) {
  const h = Math.max(2, Math.round(22 * fill));
  return (
    <g className={className} style={{ '--i': i }}>
      <rect x={x} y={y + 22 - h} width="22" height={h} fill={color} />
      {fill === 1 && <path d={`M${x} ${y}h22v3h-19v19h-3z`} fill="#F5E2CE" opacity=".55" />}
    </g>
  );
}

export function JudgeHoursSlide({ slide }) {
  const { rounds, minutes, h, m, text } = slide.data;
  const lap = Math.floor(h / 24);
  const inLap = (minutes % 1440) / 60;
  const line = minutes >= 1440 ? 'More than a full day of other people’s speeches.'
    : minutes >= 1440 * 0.8 ? 'Almost a whole day of other people’s speeches.'
      : 'All of it other people’s speeches.';
  return (
    <div className="s jw jw-hours">
      <p className="ask in">You sat and listened for</p>
      <div className="clock" role="img" aria-label={`${text} of speeches, drawn on a 24 hour dial`}>
        <svg viewBox="0 0 260 260" shapeRendering="crispEdges" aria-hidden="true">
          {HOUR_BLOCKS.map(({ x, y }, i) => {
            const fill = Math.max(0, Math.min(1, inLap - i));
            return (
              <g key={i}>
                <rect x={x} y={y} width="22" height="22" fill="#1F4E5A" />
                {lap > 0 && <HourBlock className="tick" i={i} x={x} y={y} fill={1} color="#E5A657" />}
                {fill > 0 && <HourBlock className={lap ? 'tick lap' : 'tick'} i={i} x={x} y={y} fill={fill} color={lap ? '#B53324' : '#E5A657'} />}
              </g>
            );
          })}
        </svg>
        <strong className="hero">{h > 0 && <span>{h}<small>h</small></span>}{m > 0 && <span>{m}<small>m</small></span>}</strong>
      </div>
      <h2 className="say in late">{line}</h2>
      <p className="note"><NumberText>{plural(rounds, 'round')}</NumberText> at <NumberText>{JUDGE_ROUND_MINUTES}</NumberText> minutes of speeches each</p>
    </div>
  );
}

export function JudgeActivitySlide({ slide }) {
  const { rank, judges, percentile } = slide.data;
  const pct = percentile ?? 100 * (1 - (rank - 1) / judges);
  return (
    <div className="s">
      <p className="eyebrow rise">Of <NumberText>{judges}</NumberText> adjudicators, you were the</p>
      <div className="hero-num rise d1"><span className="big-num"><RankNumber value={rank}/></span></div>
      <p className="body rise d2" style={{ marginTop: 8 }}>most active this season · <b className="red-ink">top <NumberText>{topShare(pct) + '%'}</NumberText></b></p>
      <div className="rise d3" style={{ marginTop: 28 }}>
        <PercentileStrip value={pct} label={`More active than ${Math.round(pct)}% of adjudicators`} />
      </div>
      <p className="body s-foot rise d4">
        {pct >= 90 ? 'Tournaments run on judges like you. Thank you.' : pct >= 60 ? 'A regular on the circuit. Thank you for showing up.' : 'Every round needs a panel. Thanks for being on it.'}
      </p>
    </div>
  );
}

/** Stands in for the activity rank in the lower half of the field. */
export function JudgeSpeechesSlide({ slide }) {
  const { speeches } = slide.data;
  return (
    <div className="s">
      <p className="eyebrow rise">This season you marked</p>
      <div className="hero-num rise d1">
        <span className="big-num">{speeches}</span>
        <span className="unit">{speeches === 1 ? 'speech' : 'speeches'}</span>
      </div>
      <p className="body s-foot rise d4">Every round needs a panel. Thanks for being on it.</p>
    </div>
  );
}

// Notices per row on the board, by how many there are. The busiest tournaments get the big ones.
const BOARD_ROWS = { 2: [2], 3: [1, 2], 4: [2, 2], 5: [2, 3], 6: [1, 2, 3], 7: [2, 2, 3], 8: [2, 3, 3], 9: [2, 3, 4] };

export function JudgeTournamentsSlide({ slide }) {
  const { top, tied, notices, more } = slide.data;
  const rows = [];
  let at = 0;
  for (const n of BOARD_ROWS[notices.length]) rows.push(notices.slice(at, at += n));
  const size = (row) => row.reduce((n, t) => n + t.rounds, 0);
  return (
    <div className="s jw jw-tournaments">
      <h2 className="say in">{tied > 1 ? 'You had more than one home from home.' : 'Your home from home'}</h2>
      <div className="lead">
        <span className="hero in">{top.rounds}</span>
        <span className="lead-text in">{top.rounds === 1 ? 'round' : 'rounds'} {tied > 1 ? <>at each of<br /><NumberText>{tied}</NumberText> tournaments</> : <>at<br />{top.name}</>}</span>
      </div>
      <ul className="board" aria-label="Rounds judged at each tournament">
        {rows.map((row, r) => (
          <li key={r} style={{ flexGrow: size(row) / row.length }}>
            <ul>
              {row.map((t, i) => (
                <li className="notice" key={t.id} data-top={t.rounds === top.rounds || undefined} style={{ flexGrow: t.rounds, '--i': r * 2 + i }}>
                  <strong>{t.rounds}</strong><span><NumberText>{t.name}</NumberText></span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      {more > 0 && <p className="note">And <NumberText>{more}</NumberText> more.</p>}
    </div>
  );
}

export function JudgeScoresSlide({ slide }) {
  const { rows, average, fieldAverage, lo, hi } = slide.data;
  const at = (v) => `${(100 * (v - lo)) / (hi - lo)}%`;
  const gap = fieldAverage == null ? null : average - fieldAverage;
  return (
    <div className="s jw jw-scores">
      <h2 className="say in">A typical speech from you earned</h2>
      <span className="hero in">{fmt1(average)}</span>
      {gap != null && (
        <p className="ask">
          {Math.abs(gap) < 0.15 ? 'Right on the circuit average.' : <><NumberText>{fmt1(Math.abs(gap))}</NumberText> {gap > 0 ? 'above' : 'below'} the circuit average of <NumberText>{fmt1(fieldAverage)}</NumberText>.</>}
        </p>
      )}
      <div className="slip">
        {rows.map((r, i) => (
          <div className="slip-row" key={r.label} role="img" aria-label={`${r.label} speaker: you gave ${fmt1(r.value)}${r.field != null ? `, circuit average ${fmt1(r.field)}` : ''}`}>
            <span>{r.label} speaker</span><strong>{fmt1(r.value)}</strong>
            <div className="scale">
              {r.field != null && <i className="them" style={{ left: at(r.field) }} />}
              <i className="you" style={{ left: at(r.value), '--from': at(r.field ?? lo), '--i': i }} />
            </div>
          </div>
        ))}
        <div className="slip-ends" aria-hidden="true"><NumberText>{lo}</NumberText><NumberText>{hi}</NumberText></div>
      </div>
      <p className="key"><span><i className="you" />You</span><span><i className="them" />Circuit average</span></p>
    </div>
  );
}

export function JudgeLeaningSlide({ slide }) {
  const { rows, speeches, lead, stamp } = slide.data;
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.value)));
  return (
    <div className="s jw jw-leaning">
      <h2 className="say in">What earns a little extra from you?</h2>
      <div className="msheet">
        <div className="msheet-head"><span>Marking sheet</span><span><NumberText>{speeches}</NumberText> speeches</span></div>
        <div className="msheet-scale" aria-hidden="true"><span>You give less</span><span>You give more</span></div>
        {rows.map((r, i) => (
          <div className="trait" key={r.key} data-lead={r.key === lead || undefined} style={{ '--i': i }}>
            <span className="trait-name">{r.label}</span>
            <strong>{signed(r.value)}</strong>
            <div className="trait-line">
              <span className="stroke" data-dir={r.value < 0 ? 'less' : 'more'} style={{ width: `${Math.max(2, (50 * Math.abs(r.value)) / max)}%` }}><i /><i /><i /></span>
            </div>
          </div>
        ))}
        <div className="msheet-foot">
          <div className="stamp"><span>{stamp}</span></div>
          <RedPen className="pen" />
        </div>
      </div>
      <p className="note">Points above or below other judges for the same speakers, once your overall marking level is set aside.</p>
    </div>
  );
}

export function JudgeVotesSlide({ slide }) {
  const { prop, opp } = slide.data;
  const gap = Math.abs(prop - opp);
  const max = Math.max(prop, opp);
  const cols = max <= 9 ? 3 : max <= 20 ? 4 : 5;
  const benches = [
    { key: 'prop', label: 'Proposition', n: prop },
    { key: 'opp', label: 'Opposition', n: opp },
  ];
  return (
    <div className="s jw jw-votes">
      <h2 className="say in">Which bench won your vote?</h2>
      <div className="hero in"><span>{prop}</span><i>–</i><span>{opp}</span></div>
      <p className="say answer in late">{gap === 0 ? 'Dead even.' : <>{prop > opp ? 'Proposition' : 'Opposition'}, by <NumberText>{gap}</NumberText>.</>}</p>
      <div className="benches" role="img" aria-label={`${plural(prop, 'vote')} for Proposition, ${opp} for Opposition`} style={{ '--cols': cols, '--rows': Math.ceil(max / cols) }}>
        {benches.map((b) => (
          <div className="bench" data-side={b.key} key={b.key}>
            <div className="votes">{Array.from({ length: b.n }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
            <div className="bench-front">{b.label}</div>
          </div>
        ))}
      </div>
      <p className="note">One card for every ballot you cast</p>
    </div>
  );
}
