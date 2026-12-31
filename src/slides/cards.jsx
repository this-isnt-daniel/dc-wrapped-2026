import { SkillRadar } from '../ui/SkillRadar';
import { useRef, useState } from 'react';
import { HASHTAG, ORG_NAME, SEASON } from '../constants';
import { Student, PixelScene } from '../ui/Arcade';
import { ClassroomScene } from '../ui/ClassroomScene';
import { NumberText } from '../ui/NumberText';
import { PixelLogo } from '../ui/Pixel';
import { FINISH_LABEL, fmt1, ordinal } from '../utils/format';
import { shareCard } from '../utils/shareCard';

function useShare(filename, title, toast) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const run = async (mode) => {
    if (!ref.current || busy) return;
    setBusy(true);
    try {
      const msg = await shareCard(ref.current, { filename, title, mode });
      if (msg) toast(msg);
    } catch (err) {
      console.error(err);
      toast('Couldn’t make the image. Try a screenshot instead.');
    } finally {
      setBusy(false);
    }
  };
  return { ref, busy, run };
}

function CardShell({ cardRef, role, children }) {
  return (
    <div ref={cardRef} className="card">
      <div className="card-head">
        <span className="px">DC Wrapped {SEASON}</span>
        <PixelLogo size={30} circle="var(--white)" slash="var(--red)" />
      </div>
      {children}
      <div className="card-foot"><span>{ORG_NAME} · {role}</span><span>{HASHTAG}</span></div>
    </div>
  );
}

function Actions({ share, replayIndex, actions }) {
  return (
    <div className="s-foot" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="card-actions">
        <button type="button" className="cta center" disabled={share.busy} onClick={() => share.run('share')}>Share card</button>
        <button type="button" className="ghost center" disabled={share.busy} onClick={() => share.run('save')}>Save image</button>
      </div>
      <div className="card-links">
        <button type="button" className="link-btn" onClick={() => actions.onJump(replayIndex)}>Replay</button>
        <button type="button" className="link-btn" onClick={actions.onStartQuiz}>Take the quiz</button>
      </div>
    </div>
  );
}

const cardStatIcons = {
  rounds: 'M6 0h4v1h1v7h-1v1H6V8H5V1h1zM3 6h1v3h1v1h6V9h1V6h1v4h-1v1H9v3h3v2H4v-2h3v-3H4v-1H3z',
  tournaments: 'M4 1h8v2h3v5h-2v1h-2v2H9v3h3v2H4v-2h3v-3H5V9H3V8H1V3h3zM2 4v3h2V4zM12 4v3h2V4z',
  average: 'M7 0h2v4h2v2h5v2h-2v2h-3v2h1v4H9v-2H7v2H4v-4h1v-2H2V8H0V6h5V4h2z',
  skill: 'M1 11h3v5H1zM6 6h3v10H6zM11 1h3v15h-3z',
  rank: 'M3 1h10v9h-2v2H5v-2H3zM5 12h2v4H5zM9 12h2v4H9zM6 4v3h4V4z',
  finish: 'M2 0h2v16H2zM4 1h9v2h2v7h-6V8H4z',
};

function CardStatIcon({ field }) {
  return <svg className="card-stat-icon" viewBox="0 0 16 16" shapeRendering="crispEdges" fill="currentColor" aria-hidden="true">
    <path d={cardStatIcons[field]}/>
  </svg>;
}

export function DebaterCardSlide({ slide, actions }) {
  const c = slide.data;
  const share = useShare('dc-wrapped-' + SEASON + '-' + c.firstName.toLowerCase() + '.png', c.firstName + "'s DC Wrapped " + SEASON, actions.toast);
  const finishBadges = { champion: 'Champion', finalist: 'Finalist', semi: 'Semifinalist', quarter: 'Quarterfinalist', octo: 'Octofinalist', broke: 'Break qualifier' };
  const badge = finishBadges[c.furthest] ?? (c.breaks ? 'Break qualifier' : 'Circuit Debater');
  const selected = ['rounds', 'tournaments', c.belowAverage && c.strongest ? 'skill' : 'average'];
  const fields = [
    { key: 'rounds', label: 'Rounds debated', value: c.rounds },
    { key: 'tournaments', label: 'Tournaments', value: c.tournaments },
    { key: 'average', label: 'Speaker average', value: c.average != null ? fmt1(c.average) : null },
    { key: 'skill', label: 'Strongest skill', value: c.strongest?.label },
    { key: 'rank', label: 'Circuit rank', value: c.rank ? ordinal(c.rank) + ' of ' + c.rankedSpeakers : null },
    { key: 'finish', label: 'Best finish', value: c.furthest && c.furthest !== 'broke' ? FINISH_LABEL[c.furthest] : null },
  ].filter(field => field.value != null);
  return (
    <div className="s" style={{ paddingTop: 12 }}>
      <CardShell cardRef={share.ref} role="Debater">
        <div className="card-body">
          <div className="card-identity">
            <div className="portrait"><img src="/art/debater-portrait.png" alt="Illustrated student avatar"/></div>
            <div>
              <p className="card-name">{c.name}</p>
              {c.school && <div className="card-sub">{c.school}</div>}
              <div className="card-role">
                <span className="finish-badge">
                  <svg viewBox="0 0 12 14" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
                    <path d="M1 0h3l2 4 2-4h3L8 6H4zM3 6h6v1h1v5H9v1H3v-1H2V7h1z"/>
                    <path fill="#352a55" d="M5 8h2v1h1v1H7v1H5v-1H4V9h1z"/>
                  </svg>{badge}
                </span>
              </div>
            </div>
          </div>
          {c.bestTheme && <div className="card-theme">
            <span>Best theme</span><strong>{c.bestTheme.label}</strong>
          </div>}
          <div className="stat-rows">
            {selected.map((key, index) => {
              const field = fields.find(option => option.key === key);
              const shortLabels = { rounds: c.rounds === 1 ? 'round' : 'rounds', tournaments: c.tournaments === 1 ? 'tournament' : 'tournaments', average: 'average', skill: 'top skill', rank: 'rank', finish: 'best finish' };
              return field ? <div key={index} className="stat-row" data-field={key}>
                <CardStatIcon field={key}/>
                <span className="card-stat-copy"><span className="v">{field.value}</span><span className="k">{shortLabels[key]}</span></span>
              </div> : null;
            })}
          </div>
          {(c.categories || c.topTournaments?.length > 0) && <div className="card-bottom">
            {c.categories && <div className="card-radar-panel"><SkillRadar categories={c.categories}/></div>}
            {c.topTournaments?.length > 0 && <section className="card-tournament-panel">
              <h3>Top tournament averages</h3>
              <ol>
                {c.topTournaments.map(entry => <li key={entry.tournament.id ?? entry.tournament.name}>
                  <span title={entry.tournament.name}>{entry.tournament.abbr || entry.tournament.name}</span>
                  <strong>{fmt1(entry.average)}</strong>
                </li>)}
              </ol>
            </section>}
          </div>}
        </div>
      </CardShell>
      <Actions share={share} replayIndex={0} actions={actions}/>
    </div>
  );
}

const JUDGE_MARKING_BADGES = { harsh: 'The Red Pen', lenient: 'The Golden Pen', neutral: 'The Even Hand' };

export function JudgeCardSlide({ slide, actions }) {
  const c = slide.data;
  const { ref, busy, run } = useShare(`dc-wrapped-${SEASON}-${c.firstName.toLowerCase()}-judge.png`, `${c.firstName}'s DC Wrapped ${SEASON}`, actions.toast);
  const facts = [
    [c.rounds, c.rounds === 1 ? 'round judged' : 'rounds judged'],
    c.listening && [c.listening, 'of listening'],
    c.rank ? [ordinal(c.rank), `most active of ${c.judges}`] : [c.tournaments, c.tournaments === 1 ? 'tournament' : 'tournaments'],
    c.average != null && [fmt1(c.average), 'average mark given'],
  ].filter(Boolean);
  return (
    <div className="s jw jw-card">
      <div className="strap" aria-hidden="true" />
      <div className="badge" ref={ref}>
        <div className="badge-head"><i aria-hidden="true" /><span>DC Wrapped <b>{SEASON}</b></span><PixelLogo size={26} circle="#F5E2CE" slash="#B53324" /></div>
        <div className="badge-id">
          <div className="badge-face"><Student /></div>
          <div className="badge-person">
            <h2>{c.name}</h2><p>Adjudicator</p>
            {c.markingBadge && <span className="judge-marking-badge" data-tone={c.markingBadge}>
              <svg viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true"><path d="M12 0h3v1h1v3h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v1H5v1H4v1H0v-4h1v-1h1v-1h1V9h1V8h1V7h1V6h1V5h1V4h1V3h1V2h1V1h1zM1 13h2v2H1z"/></svg>
              {JUDGE_MARKING_BADGES[c.markingBadge]}
            </span>}
          </div>
        </div>
        <dl>
          {facts.map(([value, label]) => <div key={label}><dt><NumberText>{label}</NumberText></dt><dd>{value}</dd></div>)}
        </dl>
        <div className="badge-foot">
          <div className="stamp"><span>{c.stamp}</span></div>
          <span className="org">{HASHTAG}</span>
        </div>
      </div>
      <Actions share={{ busy, run }} replayIndex={0} actions={actions} />
    </div>
  );
}

export function ClosingSlide({ slide, actions }) {
  const { firstName, judge } = slide.data;
  return (
    <div className="s">
      {judge ? <PixelScene dusk/> : <ClassroomScene/>}
      <h2 className="headline rise" style={{ marginTop: 28, fontSize: 'clamp(44px, 14vw, 56px)' }}>That’s a wrap{firstName ? ',' : '.'}<br />{firstName && <span className="red">{firstName}.</span>}</h2>
      <p className="body rise d1" style={{ marginTop: 16 }}>
        {judge
          ? 'Thank you for every ballot, every oral and every early morning. See you on the panel in 2027.'
          : 'Thank you for every speech this season. See you on the circuit in 2027.'}
      </p>
      <div className="s-foot rise d2" style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 4 }}>
        <button type="button" className="cta" onClick={actions.onStartQuiz}>Take the quiz <span aria-hidden="true">▸</span></button>
        <button type="button" className="ghost" onClick={() => actions.onJump(actions.total - 2)}>View my card <span aria-hidden="true">▸</span></button>
        <button type="button" className="link-btn" style={{ alignSelf: 'flex-start' }} onClick={actions.onHome}>Start over</button>
      </div>
    </div>
  );
}
