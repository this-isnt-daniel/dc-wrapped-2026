// Objects that carry from one slide to the next. Each entry says which element leaves, which
// element it becomes, and how it moves. Anything not listed gets the plain ground wipe.
const FLIGHTS = {
  // Every seat you filled becomes an hour on the dial.
  'rounds>hours': { from: '.seat', to: '.tick:not(.lap)', each: 14, time: 520, ink: (el) => ({ prelim: '#DFBC94', out: '#B53324', deep: '#E5A657' })[el.dataset.kind], end: '#E5A657' },
  // The top sheet of the tallest pile is picked up and becomes the marking sheet you read.
  'piles>leaning': { from: '.stack[data-top] i:last-child', to: '.msheet', each: 0, time: 620, kind: 'sheet', ink: () => '#FBF0DF', end: '#FBF0DF' },
};

export function capture(stage, from, to) {
  const flight = FLIGHTS[`${from}>${to}`];
  const pieces = flight ? [...stage.querySelectorAll(flight.from)].map((el) => ({ rect: el.getBoundingClientRect(), ink: flight.ink(el) })) : [];
  return { flight, pieces, ground: stage.dataset.ground };
}

export function clear(stage) {
  stage.querySelectorAll('.flyer,.ground-exit').forEach((el) => el.remove());
}

export function play(stage, { flight, pieces, ground }, forward) {
  const base = stage.getBoundingClientRect();
  if (ground !== stage.dataset.ground) {
    const old = document.createElement('div');
    old.className = 'ground-exit';
    old.dataset.ground = ground;
    stage.prepend(old);
    const gone = forward ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
    old.animate([{ clipPath: 'inset(0)' }, { clipPath: gone }], { duration: 420, easing: 'steps(9,end)', fill: 'both' }).onfinish = () => old.remove();
  }
  if (!flight || !pieces.length || !forward) return;
  const targets = [...stage.querySelectorAll(flight.to)];
  if (!targets.length) return;
  const n = Math.max(pieces.length, targets.length);
  for (let i = 0; i < n; i++) {
    const { rect, ink } = pieces[i % pieces.length];
    const target = targets[i % targets.length];
    const t = target.getBoundingClientRect();
    const box = (r) => ({ left: `${r.left - base.left}px`, top: `${r.top - base.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    const el = document.createElement('div');
    el.className = 'flyer';
    if (flight.kind) el.dataset.kind = flight.kind;
    stage.append(el);
    const delay = i * flight.each;
    el.animate([{ ...box(rect), backgroundColor: ink }, { ...box(t), backgroundColor: flight.end }],
      { duration: flight.time, delay, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'both' }).onfinish = () => el.remove();
    if (i < targets.length) target.animate([{ opacity: 0 }, { opacity: 0 }], { duration: flight.time + delay });
  }
}
