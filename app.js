{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const small = matchMedia('(max-width:760px)');

/* ---------- opening strip ---------- */
const dial = `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="500" fill="#17213f"/><path d="M20 330a180 180 0 0 1 360 0z" fill="#f3ead0"/>${
  [[-4,'#ffdf80'],[8,'#ffb033'],[20,'#ff5a6e'],[32,'#ffb033'],[44,'#ffdf80']].map(([a, c]) => {
    const p = d => { const r = (d - 90) * Math.PI / 180; return `${200 + 172 * Math.cos(r)} ${330 + 172 * Math.sin(r)}`; };
    return `<path d="M200 330 ${p(a)}A172 172 0 0 1 ${p(a + 12)}z" fill="${c}"/>`;
  }).join('')}<path d="M200 330 158 172" stroke="#3fd4bb" stroke-width="11" stroke-linecap="round"/><circle cx="200" cy="330" r="30" fill="#ff5a6e" stroke="#0c1226" stroke-width="6"/></svg>`;
const tiles = [
  ['pipe', 'Pipe Racer', 'Game', '#9c3c10', 'pipe'],
  ['tuned', 'Tuned In', 'Party game', '#17213f', null, dial],
  ['spotter', 'Spotter', 'Gym app', '#160a05', 'spotter'],
  ['sift', 'Sift', 'Voice planner', '#c6fb68', 'sift'],
  ['hellovo', 'Hellovo', 'AI voice agent', '#002440', null, '<img src="media/hellovo.jpg" alt="" style="--p:82% 50%">'],
  ['films', 'Films', 'Corvo and Ferrow', '#f39a6b', 'corvo'],
  ['gurgaon', 'Grand Traffic', 'Coming 31 December', '#0b0a14', null, '<img src="media/gurgaon-hub.jpg" alt="" style="--p:59% 50%">'],
];
const reel = $('#reel');
reel.innerHTML = tiles.map(([id, name, line, c, clip, art]) =>
  `<a class="tile" href="#${id}" style="--c:${c}">${art || `<video muted loop playsinline preload="none" poster="media/${clip}.jpg" src="media/${clip}-loop.mp4"></video>`}<span>${name}<small>${line}</small></span></a>`).join('');
const T = $$('.tile', reel);
let at = 0, held = false;
const pick = i => {
  at = i;
  T.forEach((t, n) => {
    t.classList.toggle('on', n === i);
    const v = $('video', t);
    if (v) n === i && !calm ? v.play().catch(() => {}) : v.pause();
  });
};
T.forEach((t, i) => { t.addEventListener('pointerenter', () => { held = true; pick(i); }); t.addEventListener('focus', () => { held = true; pick(i); }); });
reel.addEventListener('pointerleave', () => held = false);
pick(0);
let heroSeen = true;
const heroWatch = new IntersectionObserver(([e]) => { heroSeen = e.isIntersecting; if (!heroSeen) $$('video', reel).forEach(v => v.pause()); });
heroWatch.observe(reel);
if (!calm) setInterval(() => { if (!held && heroSeen && !small.matches && !document.hidden) pick((at + 1) % T.length); }, 3600);
reel.addEventListener('scroll', () => { if (small.matches) { const i = Math.min(T.length - 1, Math.round(reel.scrollLeft / T[0].offsetWidth)); if (i !== at) pick(i); } }, { passive: true });

/* ---------- live apps ---------- */
const run = box => {
  const view = $('.view', box);
  view.innerHTML = '';
  const f = document.createElement('iframe');
  f.title = box.dataset.name;
  f.allow = 'camera; microphone; autoplay; fullscreen; gamepad; clipboard-write; screen-wake-lock';
  // the game gets its own browser process: sharing one with the other apps could crash the tab
  if (box.dataset.stop !== undefined) f.sandbox = 'allow-scripts';
  f.src = box.dataset.src;
  view.append(f);
  box.classList.add('ran');
  return f;
};
const grow = (box, on) => {
  box.classList.toggle('max', on);
  document.body.classList.toggle('locked', on);
  $(on ? '.less' : '.more', box).focus({ preventScroll: true });
};
const cover = box => {
  const b = document.createElement('button');
  b.className = 'cover';
  b.innerHTML = `<img src="${box.dataset.cover}" alt="" loading="lazy"><span>${box.dataset.cta}</span>`;
  b.onclick = () => { if (small.matches) grow(box, true); const f = run(box); f.onload = () => f.focus({ preventScroll: true }); };
  $('.view', box).replaceChildren(b);
  box.classList.remove('ran');
};
const near = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting || small.matches) return;
  near.unobserve(e.target);
  if (!e.target.classList.contains('ran')) run(e.target);
}), { rootMargin: '300px' });
$$('.live').forEach(box => {
  box.innerHTML = `<div class="view"></div><div class="bar"><b>${box.dataset.name}</b><button class="again">Restart</button><button class="more">Full screen</button><button class="less">Close</button></div>`;
  cover(box);
  $('.again', box).onclick = () => run(box).focus({ preventScroll: true });
  $('.more', box).onclick = () => { if (!box.classList.contains('ran')) run(box); grow(box, true); };
  $('.less', box).onclick = () => { grow(box, false); if (small.matches) cover(box); };
  if (box.dataset.start !== 'click') near.observe(box);
});
// a game left behind stops, so it doesn't keep playing sound or using the graphics card
const left = new IntersectionObserver(es => es.forEach(({ target: b, isIntersecting: on }) => {
  if (!on && b.classList.contains('ran') && !b.classList.contains('max')) cover(b);
}));
$$('.live[data-stop]').forEach(b => left.observe(b));
addEventListener('keydown', e => { const m = $('.live.max'); if (e.key === 'Escape' && m) $('.less', m).click(); });

/* ---------- films ---------- */
const cinema = $('#cinema'), screen = $('video', cinema);
$$('.film').forEach(b => b.onclick = () => {
  screen.src = `media/${b.dataset.film}.mp4`;
  cinema.setAttribute('aria-label', b.dataset.name);
  cinema.showModal();
  screen.play().catch(() => {});
});
$('#shut').onclick = () => cinema.close();
cinema.addEventListener('close', () => { screen.pause(); screen.removeAttribute('src'); screen.load(); });
const loops = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
  if (on && !calm) { if (!v.src) v.src = v.dataset.loop; v.play().catch(() => {}); } else v.pause();
}));
$$('video[data-loop]').forEach(v => loops.observe(v));
}
