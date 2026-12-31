import { NumberText } from '../ui/NumberText';
import './rivals.css';

export function RivalsSlide({ slide }) {
  const { speaker, rows, more } = slide.data;
  const [{ name, count, wins, losses }] = rows;
  const tied = rows.length > 1;
  const total = wins + losses;
  const hasRecord = Number.isInteger(wins) && Number.isInteger(losses) && total > 0 && total <= count;
  const pct = Math.round(100 * wins / total);
  return <div className="s rivals-story" data-tied={tied || undefined}>
    <header className="rival-intro">
      <p className="eyebrow">Across the floor</p>
      <h2 className="headline">{count === 1 ? 'First encounter' : 'Sworn rivals'}</h2>
    </header>
    <div className="rival-stage">
      <section className="rival-player rival-nameplate">
        <span className="rival-label">You</span>
        <h3>{speaker}</h3>
      </section>
      <span className="rival-versus" aria-hidden="true">VS</span>
      <section className="rival-opponent rival-nameplate">
        <span className="rival-label">{tied ? 'Your rivals' : 'Your rival'}</span>
        {rows.map(row => <h3 key={row.id}>{row.name}</h3>)}
        {more > 0 && <p className="rival-more">and <NumberText>{more}</NumberText> more</p>}
      </section>
    </div>
    {hasRecord ? <div className="head-to-head-records">
      <section className="head-to-head">
        <div className="matchup-labels"><span>You <b>{pct}%</b></span><span className="matchup-rounds"><strong>{count}</strong> round{count === 1 ? '' : 's'}</span><span>Rival <b>{100 - pct}%</b></span></div>
        <div className="matchup-meter">
          <div className="matchup-bar" role="img" aria-label={count + ' encounters. ' + speaker + ' won ' + wins + ' and ' + name + ' won ' + losses + ' of ' + total + ' recorded results'}>
            <i style={{ width: 100 * wins / total + '%' }}/><i style={{ width: 100 * losses / total + '%' }}/>
          </div>
        </div>
        {total < count && <p className="matchup-coverage">Based on {total} recorded results from {count} encounters</p>}
      </section>
    </div> : <div className="rival-payoff">
      <strong>{count}</strong><p>round{count === 1 ? '' : 's'} across the floor{tied ? ' with each' : ''}</p>
    </div>}
  </div>;
}
