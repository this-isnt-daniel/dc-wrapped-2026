import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import '../../src/localFonts.css';
import '../../src/theme.css';
import '../../src/index.css';
import '../../src/slides/slides.css';
import '../../src/arcade.css';
import '../../src/slides/paprikaPalette.css';
import { NavBar, ProgressSegments, SlideMeta } from '../../src/ui/Chrome';
import { Card, Hours, Leaning, Piles, Rounds } from './slides';
import { judge } from './data';
import { capture, clear, play } from './handoff';
import './proto.css';

// `when` is the proposed minimum sample; a slide below it is left out, never shown empty.
const SLIDES = [
  { id: 'rounds', label: 'On the bench', ground: 'hall', Component: Rounds },
  { id: 'hours', label: 'Listening time', ground: 'night', Component: Hours },
  { id: 'piles', label: 'How you mark', ground: 'paper', Component: Piles, when: (j) => j.marks.lower + j.marks.par + j.marks.higher >= 12 },
  { id: 'leaning', label: 'What you reward', ground: 'desk', Component: Leaning, when: (j) => Boolean(j.leaning) },
  { id: 'card', label: 'Your card', ground: 'honey', Component: Card, hold: true },
].filter((s) => !s.when || s.when(judge));
const DURATION = 9000;
const params = new URLSearchParams(window.location.search);
const still = params.get('still') === '1';
const reduced = () => still || matchMedia('(prefers-reduced-motion: reduce)').matches;
if (still) document.documentElement.classList.add('still');

export function Deck() {
  const [index, setIndex] = useState(Math.min(SLIDES.length, Math.max(1, Number(params.get('slide')) || 1)) - 1);
  // With reduced motion nothing moves on its own, including the deck.
  const [paused, setPaused] = useState(() => reduced() || params.get('paused') === '1');
  const [holding, setHolding] = useState(false);
  const [animate, setAnimate] = useState(() => !reduced());
  const [toast, setToast] = useState(null);
  const stage = useRef(null);
  const press = useRef(null);
  const remaining = useRef(DURATION);
  const slide = SLIDES[index];
  const atEnd = index === SLIDES.length - 1;
  const stopped = paused || holding;

  const go = useCallback((target) => {
    const next = Math.max(0, Math.min(SLIDES.length - 1, target));
    if (next === index) return;
    const move = !paused && !reduced();
    clear(stage.current);
    const left = capture(stage.current, SLIDES[index].id, SLIDES[next].id);
    remaining.current = DURATION;
    flushSync(() => { setAnimate(move); setIndex(next); });
    if (move) play(stage.current, left, next === index + 1);
  }, [index, paused]);

  // Pause freezes the reveals, the hand-off and the ambient motion where they are.
  useEffect(() => {
    for (const a of stage.current.getAnimations({ subtree: true })) {
      if (stopped && a.playState === 'running') a.pause();
      else if (!stopped && a.playState === 'paused') a.play();
    }
  }, [stopped]);

  useEffect(() => {
    if (stopped || slide.hold || atEnd) return undefined;
    const started = Date.now();
    const timer = setTimeout(() => go(index + 1), remaining.current);
    return () => { clearTimeout(timer); remaining.current = Math.max(0, remaining.current - (Date.now() - started)); };
  }, [index, stopped, slide.hold, atEnd, go]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') go(index + 1);
      else if (e.key === 'ArrowLeft') go(index - 1);
      else if (e.key === ' ' && !e.target.closest?.('button,a')) { e.preventDefault(); setPaused((p) => !p); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, index]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const down = (e) => {
    if (e.target.closest('button,a')) return;
    press.current = { x: e.clientX, y: e.clientY, t: Date.now(), rect: e.currentTarget.getBoundingClientRect() };
    setHolding(true);
  };
  const up = (e) => {
    const p = press.current;
    press.current = null;
    setHolding(false);
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (Math.hypot(dx, dy) < 10 && Date.now() - p.t < 250) go(index + (p.x - p.rect.left < p.rect.width / 3 ? -1 : 1));
    else if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(index + (dx > 0 ? -1 : 1));
  };
  const cancel = () => { press.current = null; setHolding(false); };

  const { Component } = slide;
  return (
    <div className="app proto">
      <main className="stage" ref={stage} data-ground={slide.ground} data-animate={animate} style={{ '--slide-duration': `${DURATION}ms` }} aria-roledescription="slideshow">
        <ProgressSegments count={SLIDES.length} current={index} paused={stopped} held={slide.hold} onJump={go} />
        <SlideMeta label={slide.label} index={index} total={SLIDES.length} onHome={() => { window.location.href = './storyboard.html'; }} />
        <section className="slide-area" aria-live="polite" aria-label={`${slide.label}, slide ${index + 1} of ${SLIDES.length}`} onPointerDown={down} onPointerUp={up} onPointerCancel={cancel} onPointerLeave={cancel}>
          <Component key={slide.id} judge={judge} toast={setToast} />
        </section>
        <NavBar onPrev={() => go(index - 1)} onNext={() => go(index + 1)} paused={paused} onTogglePause={() => setPaused((p) => !p)} atStart={index === 0} atEnd={atEnd} held={slide.hold} />
        {toast && <div className="toast" role="status">{toast}</div>}
      </main>
    </div>
  );
}
