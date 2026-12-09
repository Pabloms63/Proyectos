import { $, esc, norm, toast } from './util.js';
import { S } from './state.js';
import { imageOf, io, shrink } from './images.js';
import { initImport } from './import.js';

/* ---------- Pintar ---------- */
const NOBOOK = 'Sin libro', NOTOPIC = 'Sin tema';
let view = 'all', pick = null, tags = [], limit = 60, imgChanged = false, editing = null, image = null;
const topicsOf = w => Array.isArray(w.topics) ? w.topics : [];
const keysOf = w => view === 'book' ? [w.source || NOBOOK] : (topicsOf(w).length ? topicsOf(w) : [NOTOPIC]);
const byName = (a, b) => (a === NOBOOK || a === NOTOPIC) - (b === NOBOOK || b === NOTOPIC) || a.localeCompare(b, 'es');
function allTopics() { const m = new Map(); S.words.forEach(w => topicsOf(w).forEach(t => m.set(norm(t), m.get(norm(t)) || t))); return [...m.values()].sort((a, b) => a.localeCompare(b, 'es')); }
function allBooks() { return [...new Set(S.words.map(w => w.source).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es')); }
const cardHtml = w => `<button class="card" data-id="${esc(w.id)}">
    <div class="ph" aria-hidden="true"${w.hasImage || w.image ? ` data-img="${esc(w.id)}"` : ''}>${esc((w.word || '?')[0].toUpperCase())}</div>
    <div class="body"><h3 style="margin:0"><span class="w">${esc(w.word)}</span></h3><p class="d">${esc(w.definition)}</p>${w.source && view !== 'book' ? `<p class="src">${esc(w.source)}</p>` : ''}${topicsOf(w).length && view !== 'topic' ? `<div class="tags">${topicsOf(w).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}</div></button>`;
export function render() {
  const q = norm($('q').value);
  let list = q ? S.words.filter(w => norm(w.word).includes(q) || norm(w.source).includes(q) || norm(w.definition).includes(q) || topicsOf(w).some(t => norm(t).includes(q))) : S.words;
  $('count').textContent = S.words.length ? S.words.length + (S.words.length === 1 ? ' palabra' : ' palabras') : '';
  document.querySelectorAll('.views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === view));
  let html = '';
  let shown = 0, avail = list.length; const take = items => { const k = Math.max(0, Math.min(items.length, limit - shown)); shown += k; return items.slice(0, k); };
  if (view === 'all') { $('chips').hidden = true; html = list.length ? `<div class="grid">${take(list).map(cardHtml).join('')}</div>` : ''; }
  else {
    const groups = new Map();
    list.forEach(w => keysOf(w).forEach(k => { const n = norm(k); if (!groups.has(n)) groups.set(n, { name: k, items: [] }); groups.get(n).items.push(w); }));
    const gs = [...groups.values()].sort((a, b) => byName(a.name, b.name));
    if (pick && !groups.has(pick)) pick = null;
    $('chips').hidden = gs.length < 2;
    $('chips').innerHTML = `<button class="chip" data-k="" aria-pressed="${!pick}">Todos</button>` + gs.map(g => `<button class="chip" data-k="${esc(norm(g.name))}" aria-pressed="${pick === norm(g.name)}">${esc(g.name)}<small>${g.items.length}</small></button>`).join('');
    const vis = gs.filter(g => !pick || norm(g.name) === pick); avail = vis.reduce((a, g) => a + g.items.length, 0);
    html = vis.map(g => { const it = take(g.items); return it.length ? `<section class="group"><h2>${esc(g.name)}<small>${g.items.length} ${g.items.length === 1 ? 'palabra' : 'palabras'}</small></h2><div class="grid">${it.map(cardHtml).join('')}</div></section>` : ''; }).join('');
    list = html ? list : [];
  }
  $('grid').innerHTML = html + (shown >= limit && avail > shown ? `<div class="btns" style="justify-content:center;margin:8px 0 24px"><button class="btn" id="more">Ver más palabras</button></div>` : '');
  $('grid').querySelectorAll('[data-img]').forEach(n => io.observe(n));
  const e = $('empty');
  e.hidden = list.length > 0;
  e.innerHTML = S.words.length ? `<b>Nada con «${esc($('q').value)}»</b>Prueba con otra palabra, un tema o el nombre del libro.`
    : `<b>Tu cuaderno está vacío</b>Cuando leas una palabra nueva en una novela, pulsa «Añadir palabra» y guárdala con su definición y una imagen.`;
}
function drawTags() {
  $('tagBox').querySelectorAll('.tag').forEach(n => n.remove());
  $('fTag').insertAdjacentHTML('beforebegin', tags.map((t, i) => `<span class="tag">${esc(t)}<button type="button" data-i="${i}" aria-label="Quitar ${esc(t)}">×</button></span>`).join(''));
  const have = new Set(tags.map(norm)), typed = norm($('fTag').value);
  $('tagSugg').innerHTML = allTopics().filter(t => !have.has(norm(t)) && (!typed || norm(t).includes(typed))).slice(0, 12).map(t => `<button type="button" data-t="${esc(t)}">+ ${esc(t)}</button>`).join('');
}
function addTag(t) { t = String(t || '').replace(/,/g, ' ').trim().replace(/\s+/g, ' '); if (!t) return; const ex = allTopics().find(x => norm(x) === norm(t)); t = ex || t; if (!tags.some(x => norm(x) === norm(t)) && tags.length < 8) tags.push(t); $('fTag').value = ''; drawTags(); }

/* ---------- Formulario ---------- */
function openForm(w) {
  editing = w || null; image = null; imgChanged = false;
  if (w) imageOf(w).then(src => { if (editing === w && !imgChanged) { image = src; showImg(); } });
  $('formTitle').textContent = w ? 'Editar palabra' : 'Nueva palabra';
  $('fWord').value = w?.word || ''; $('fDef').value = w?.definition || ''; $('fSrc').value = w?.source || (S.words[0]?.source || '');
  tags = [...topicsOf(w || {})]; $('fTag').value = ''; drawTags();
  $('fImgGame').checked = w ? w.imgInGame !== false : true;
  $('books').innerHTML = allBooks().map(b => `<option value="${esc(b)}"></option>`).join('');
  $('formErr').textContent = ''; showImg(); checkDup(); countDef();
  $('edit').showModal(); setTimeout(() => $('fWord').focus(), 50);
}
function showImg() { $('imgGameRow').hidden = !image; $('prev').hidden = !image; $('dropHint').hidden = !!image; $('clearImg').hidden = !image; if (image) $('prev').src = image; else $('prev').removeAttribute('src'); }
function checkDup() {
  const n = norm($('fWord').value); const d = n && S.words.find(w => norm(w.word) === n && w.id !== editing?.id);
  $('dup').hidden = !d; if (d) $('dup').textContent = `Ya tienes «${d.word}» guardada. Puedes guardarla igualmente.`;
}
function countDef() { const n = $('fDef').value.length; $('defCount').textContent = n + ' / 240'; $('defCount').classList.toggle('over', n > 200); }

async function takeFile(f) {
  if (!f || !f.type.startsWith('image/')) return;
  try { image = await shrink(f); imgChanged = true; showImg(); } catch { $('formErr').textContent = 'No se pudo abrir esa imagen. Prueba con otra (JPG o PNG).'; }
}

/* ---------- Ver ficha ---------- */
function openView(w) {
  $('viewBody').innerHTML = `${w.hasImage || w.image ? `<img id="vImg" alt="" hidden>` : ''}
    <div class="dlg"><h2 style="margin:0"><span class="w">${esc(w.word)}</span></h2><p style="margin:0;font-size:18px">${esc(w.definition)}</p>
    ${w.source ? `<p class="src" style="margin:0">De «${esc(w.source)}»</p>` : ''}${topicsOf(w).length ? `<div class="tags" style="margin:0">${topicsOf(w).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
    <div class="btns"><button class="btn del" id="vDel">Borrar</button><button class="btn" id="vEdit">Editar</button><button class="btn pri" id="vClose">Cerrar</button></div></div>`;
  $('view').showModal();
  if ($('vImg')) imageOf(w).then(src => { if (src && $('vImg')) { $('vImg').src = src; $('vImg').hidden = false; } });
  $('vClose').onclick = () => $('view').close();
  $('vEdit').onclick = () => { $('view').close(); openForm(w); };
  $('vDel').onclick = async () => {
    $('view').close();
    try { const img = await imageOf(w); S.store.remove(w); toast(`«${w.word}» borrada`, () => S.store.restore(w, img)); } catch (e) { toast('No se pudo borrar.'); }
  };
}

/* ---------- Eventos ---------- */
$('addBtn').onclick = () => openForm();
$('playBtn').onclick = async () => {
  const { openGame } = await import('./game.js');
  openGame({ words: () => S.words, imageOf, saveStats: (w, stats) => S.store.update(w.id, { stats }), norm, esc });
};
$('cancel').onclick = () => $('edit').close();
$('q').oninput = () => { limit = 60; render(); };
document.querySelector('.views').onclick = e => { const b = e.target.closest('button'); if (b) { view = b.dataset.v; pick = null; limit = 60; render(); } };
$('chips').onclick = e => { const b = e.target.closest('.chip'); if (b) { pick = b.dataset.k || null; limit = 60; render(); } };
$('fTag').onkeydown = e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag($('fTag').value); } else if (e.key === 'Backspace' && !$('fTag').value && tags.length) { tags.pop(); drawTags(); } };
$('fTag').oninput = () => { if ($('fTag').value.includes(',')) addTag($('fTag').value); else drawTags(); };
$('tagBox').onclick = e => { const b = e.target.closest('button[data-i]'); if (b) { tags.splice(+b.dataset.i, 1); drawTags(); } else $('fTag').focus(); };
$('tagSugg').onclick = e => { const b = e.target.closest('button[data-t]'); if (b) addTag(b.dataset.t); };
$('fWord').oninput = checkDup;
$('fDef').oninput = countDef;
$('pick').onclick = $('drop').onclick = () => $('file').click();
$('file').onchange = e => { takeFile(e.target.files[0]); e.target.value = ''; };
$('clearImg').onclick = () => { image = null; imgChanged = true; showImg(); };
$('drop').ondragover = e => e.preventDefault();
$('drop').ondrop = e => { e.preventDefault(); takeFile(e.dataTransfer.files[0]); };
$('edit').addEventListener('paste', e => { const f = [...(e.clipboardData?.files || [])].find(f => f.type.startsWith('image/')); if (f) { e.preventDefault(); takeFile(f); } });
$('grid').onclick = e => { if (e.target.id === 'more') { limit += 60; render(); return; } const c = e.target.closest('.card'); const w = c && S.words.find(x => x.id === c.dataset.id); if (w) openView(w); };
$('form').onsubmit = async e => {
  e.preventDefault();
  const w = { word: $('fWord').value.trim(), definition: $('fDef').value.trim().replace(/\s+/g, ' '), source: $('fSrc').value.trim(), topics: ($('fTag').value.trim() && addTag($('fTag').value), tags.slice()), imgInGame: $('fImgGame').checked, updatedAt: Date.now() };
  if (!w.word || !w.definition) { $('formErr').textContent = 'Escribe la palabra y su definición.'; return; }
  $('save').disabled = true;
  try {
    if (editing) S.store.update(editing.id, w, imgChanged ? image : undefined); else S.store.add({ ...w, createdAt: Date.now() }, image);
    $('edit').close(); toast(editing ? 'Cambios guardados' : `«${w.word}» guardada`);
  } catch (err) { $('formErr').textContent = 'No se pudo guardar (' + (err.code || err.message) + ').'; }
  $('save').disabled = false;
};

initImport();
export function startApp(s, modeText) {
  S.store = s; $('mode').textContent = modeText;
  $('login').hidden = true; $('app').hidden = false; $('addBtn').hidden = false; $('searchBox').hidden = false;
  S.store.subscribe(list => { S.words = list; render(); });
}

