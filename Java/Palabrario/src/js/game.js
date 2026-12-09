// Palabrario · juego de repaso (preguntas rápidas con 4 opciones, tiempo y puntos)
// openGame(ctx) abre el juego a pantalla completa.
import '../css/game.css';

// ctx = { words: () => Palabra[], imageOf: w => Promise<dataURL|null>, saveStats: (w, stats) => void, norm, esc }

const ROUND = 10, SECONDS = 20, COLORS = ['#e5484d', '#2f6fdd', '#e0a400', '#159a73'], LETTERS = ['A', 'B', 'C', 'D'];

export function openGame(ctx) {
  const { norm, esc } = ctx;
  const root = document.createElement('section'); root.id = 'game'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Jugar');
  document.body.append(root); document.body.style.overflow = 'hidden';
  let timer = null, closed = false;
  const close = () => { if (closed) return; closed = true; clearInterval(timer); root.remove(); document.body.style.overflow = ''; removeEventListener('popstate', onPop); };
  const onPop = () => close();
  history.pushState({ game: 1 }, ''); addEventListener('popstate', onPop); // botón Atrás de Android cierra el juego
  const exit = () => { if (history.state && history.state.game) history.back(); else close(); };

  const topicsOf = w => Array.isArray(w.topics) ? w.topics : [];
  let pick = { kind: 'all', key: '' };

  /* ---------- Elegir partida ---------- */
  function setup() {
    const ws = ctx.words();
    if (ws.length < 4) {
      root.innerHTML = `<div class="gtop"><span></span><button class="gx" data-a="exit">Cerrar</button></div>
        <div class="gwrap"><h2>Aún no se puede jugar</h2><p class="gsub">Necesitas al menos 4 palabras guardadas para que haya 4 opciones. Ahora tienes ${ws.length}.</p></div>`;
      return;
    }
    const count = (f) => ws.filter(f).length;
    const books = [...new Set(ws.map(w => w.source).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
    const tmap = new Map(); ws.forEach(w => topicsOf(w).forEach(t => tmap.set(norm(t), tmap.get(norm(t)) || t)));
    const topics = [...tmap.values()].sort((a, b) => a.localeCompare(b, 'es'));
    const chip = (kind, key, label, n) => `<button class="gchip" data-k="${kind}" data-v="${esc(key)}" aria-pressed="${pick.kind === kind && pick.key === key}">${esc(label)}<small>${n}</small></button>`;
    root.innerHTML = `<div class="gtop"><span class="gscore">Jugar</span><button class="gx" data-a="exit">Cerrar</button></div>
      <div class="gwrap">
        <h2>¿Qué palabras repasamos?</h2>
        <p class="gsub">${ROUND} preguntas, ${SECONDS} segundos cada una. Saldrán más las que te cuestan.</p>
        <div class="gchips">${chip('all', '', 'Todas', ws.length)}</div>
        ${books.length ? `<p class="gsec">Por libro</p><div class="gchips">${books.map(b => chip('book', b, b, count(w => w.source === b))).join('')}</div>` : ''}
        ${topics.length ? `<p class="gsec">Por tema</p><div class="gchips">${topics.map(t => chip('topic', norm(t), t, count(w => topicsOf(w).some(x => norm(x) === norm(t))))).join('')}</div>` : ''}
        <button class="gbig" data-a="start">Empezar</button>
      </div>`;
  }

  /* ---------- Preparar preguntas ---------- */
  const weight = w => { const s = w.stats || {}; const ok = s.ok || 0, ko = s.ko || 0; return (ok + ko === 0 ? 2.5 : 1) + ko * 1.5 - Math.min(ok, 6) * 0.15; };
  function sample(list, n) { // al azar, con más peso para las nuevas y las falladas
    const pool = list.map(w => ({ w, k: Math.random() ** (1 / Math.max(0.2, weight(w))) }));
    return pool.sort((a, b) => b.k - a.k).slice(0, n).map(x => x.w);
  }
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  async function start() {
    const all = ctx.words();
    const inPick = pick.kind === 'book' ? all.filter(w => w.source === pick.key)
      : pick.kind === 'topic' ? all.filter(w => topicsOf(w).some(t => norm(t) === pick.key)) : all;
    const chosen = sample(inPick, Math.min(ROUND, inPick.length));
    root.innerHTML = `<div class="gwrap" style="justify-content:center;text-align:center"><h2>Preparando…</h2></div>`;
    // Solo las fotos marcadas para el juego (imgInGame); el resto se pregunta por la definición.
    const imgs = await Promise.all(chosen.map(w => (w.hasImage || w.image) && w.imgInGame !== false ? ctx.imageOf(w).catch(() => null) : null));
    if (closed) return;
    const qs = chosen.map((w, i) => {
      const types = ['def', 'word']; if (imgs[i]) types.push('img', 'img');
      const type = types[Math.floor(Math.random() * types.length)];
      const others = shuffle(all.filter(x => x.id !== w.id && norm(x.word) !== norm(w.word)
        && (type !== 'word' || norm(x.definition) !== norm(w.definition))));
      const same = others.filter(x => topicsOf(x).some(t => topicsOf(w).some(u => norm(u) === norm(t)))); // parecidas primero: más difícil
      const wrong = [...new Set([...same.slice(0, 2), ...others])].slice(0, 3);
      return { w, type, img: imgs[i], opts: shuffle([w, ...wrong]) };
    });
    play({ qs, i: 0, score: 0, streak: 0, best: 0, hits: 0, missed: [] });
  }

  /* ---------- Pregunta ---------- */
  function play(g) {
    const q = g.qs[g.i];
    const prompt = q.type === 'img' ? `<p class="gask">¿Qué palabra es?</p><img src="${esc(q.img)}" alt="">`
      : q.type === 'def' ? `<p class="gask">¿Qué palabra significa…?</p><p class="gdef">${esc(q.w.definition)}</p>`
      : `<p class="gask">¿Qué significa…?</p><p class="gword">${esc(q.w.word)}</p>`;
    const label = o => q.type === 'word' ? o.definition : o.word;
    root.innerHTML = `<div class="gtop"><button class="gx" data-a="exit" aria-label="Salir">✕</button><span>${g.i + 1} / ${g.qs.length}</span><span class="gscore">${g.score} pts</span></div>
      <div class="gwrap">
        <div class="gbar"><i id="gTime"></i></div>
        <div class="gq">${prompt}</div>
        <div class="gopts">${q.opts.map((o, k) => `<button class="gopt${q.type === 'word' ? ' long' : ''}" data-o="${k}" style="background:${COLORS[k]}"><b>${LETTERS[k]}</b>${esc(label(o))}</button>`).join('')}</div>
        <div id="gAfter"></div>
      </div>`;
    const t0 = performance.now(), bar = root.querySelector('#gTime');
    let done = false;
    const answer = k => {
      if (done) return; done = true; clearInterval(timer);
      const left = Math.max(0, SECONDS - (performance.now() - t0) / 1000);
      const ok = k !== null && q.opts[k].id === q.w.id;
      let pts = 0;
      if (ok) { g.streak++; g.best = Math.max(g.best, g.streak); g.hits++; pts = Math.round(500 + 500 * left / SECONDS) + Math.min(500, 100 * (g.streak - 1)); g.score += pts; }
      else { g.streak = 0; g.missed.push(q.w); try { navigator.vibrate && navigator.vibrate(120); } catch {} }
      const s = q.w.stats || {}; ctx.saveStats(q.w, { ok: (s.ok || 0) + (ok ? 1 : 0), ko: (s.ko || 0) + (ok ? 0 : 1), last: Date.now() });
      root.querySelectorAll('.gopt').forEach((b, i) => { b.disabled = true; if (q.opts[i].id === q.w.id) b.classList.add('ok'); else if (i === k) b.classList.add('bad'); });
      root.querySelector('.gscore').textContent = g.score + ' pts';
      const last = g.i + 1 >= g.qs.length;
      root.querySelector('#gAfter').innerHTML = `<div class="gfb ${ok ? 'ok' : 'ko'}"><strong>${ok ? `¡Correcto! +${pts}${g.streak > 1 ? ` · racha de ${g.streak}` : ''}` : k === null ? 'Se acabó el tiempo' : 'No era esa'}</strong>
        <span><b>${esc(q.w.word)}</b>: ${esc(q.w.definition)}</span></div>
        <button class="gbig" data-a="${last ? 'end' : 'next'}" style="width:100%;margin-top:12px">${last ? 'Ver resultado' : 'Siguiente'}</button>`;
      root.querySelector('#gAfter .gbig').focus();
    };
    root.onclickAnswer = answer;
    timer = setInterval(() => {
      const left = SECONDS - (performance.now() - t0) / 1000;
      bar.style.transform = `scaleX(${Math.max(0, left / SECONDS)})`;
      bar.style.background = left < 5 ? '#e5484d' : '#ffd447';
      if (left <= 0) answer(null);
    }, 100);
    root.game = g;
  }

  /* ---------- Resultado ---------- */
  function end(g) {
    const n = g.qs.length;
    const msg = g.hits === n ? '¡Perfecto!' : g.hits >= n * 0.7 ? '¡Muy bien!' : g.hits >= n * 0.4 ? 'Bien, a seguir repasando' : 'Hay que repasar';
    root.innerHTML = `<div class="gtop"><span class="gscore">Resultado</span><button class="gx" data-a="exit">Cerrar</button></div>
      <div class="gwrap">
        <h2>${msg}</h2>
        <div class="gstats"><div class="gstat"><b>${g.score}</b><span>puntos</span></div><div class="gstat"><b>${g.hits}/${n}</b><span>aciertos</span></div><div class="gstat"><b>${g.best}</b><span>mejor racha</span></div></div>
        ${g.missed.length ? `<p class="gsec">Para repasar</p><div class="gmiss">${[...new Map(g.missed.map(w => [w.id, w])).values()].map(w => `<p><b>${esc(w.word)}</b>: ${esc(w.definition)}</p>`).join('')}</div>` : ''}
        <button class="gbig" data-a="again">Jugar otra vez</button>
        <button class="gbig alt" data-a="setup" style="margin-top:0">Elegir otras palabras</button>
      </div>`;
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) { pick = { kind: b.dataset.k, key: b.dataset.v }; setup(); return; }
    if (b.dataset.o !== undefined) { root.onclickAnswer && root.onclickAnswer(+b.dataset.o); return; }
    const a = b.dataset.a;
    if (a === 'exit') exit();
    else if (a === 'start' || a === 'again') start();
    else if (a === 'setup') setup();
    else if (a === 'next') { root.game.i++; play(root.game); }
    else if (a === 'end') end(root.game);
  });
  root.addEventListener('keydown', e => { const k = ['a', 'b', 'c', 'd', '1', '2', '3', '4'].indexOf(e.key.toLowerCase()); if (k >= 0 && root.querySelector('.gopt:not([disabled])')) root.onclickAnswer(k % 4); });
  setup();
}
