// Importar palabras desde Excel (.xlsx) o CSV.
// Columnas reconocidas por su título (sin importar mayúsculas ni tildes): palabra, definición, libro, temas.
// Si la primera fila no tiene títulos: columna 1 = palabra, columna 2 = definición.
import { $, esc, norm, toast } from './util.js';
import { S } from './state.js';

const HEAD = {
  word: ['palabra', 'palabras', 'termino', 'terminos', 'vocablo', 'word'],
  definition: ['definicion', 'definiciones', 'significado', 'significados', 'definition', 'meaning'],
  source: ['libro', 'libros', 'novela', 'obra', 'fuente', 'source', 'book'],
  topics: ['tema', 'temas', 'tematica', 'categoria', 'categorias', 'etiqueta', 'etiquetas', 'topic', 'topics']
};
const cell = v => v == null ? '' : String(v instanceof Date ? v.toLocaleDateString('es') : v).trim().replace(/\s+/g, ' ');

function parseCsv(text) {
  text = text.replace(/^﻿/, '');
  const first = text.split(/\r?\n/)[0] || '';
  const sep = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : (first.includes('\t') ? '\t' : ',');
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === sep) { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}

// Se mira el contenido del archivo, no solo su nombre: en Android los archivos de Drive, OneDrive o WhatsApp
// pueden llegar sin extensión o con otro tipo.
async function readRows(file) {
  const b = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  if (!b.length) throw new Error('vacio');
  const is = (...x) => x.every((v, i) => b[i] === v);
  if (is(0x50, 0x4b)) {                                   // ZIP: .xlsx (o .ods)
    const { readSheet } = await import('read-excel-file/browser');
    try { return await readSheet(file); }
    catch (e) { throw new Error(/\.ods$/i.test(file.name) ? 'ods' : 'xlsx: ' + (e && e.message || e)); }
  }
  if (is(0xd0, 0xcf, 0x11, 0xe0)) throw new Error('xls'); // .xls antiguo o Excel con contraseña
  if (is(0x25, 0x50, 0x44, 0x46)) throw new Error('pdf');
  return parseCsv(await file.text());
}

const WHY = {
  xls: 'Es un Excel antiguo (.xls) o está protegido con contraseña. Ábrelo en Excel y guárdalo como <b>.xlsx</b> (sin contraseña).',
  ods: 'Es una hoja de LibreOffice (.ods). Guárdala como <b>.xlsx</b>.',
  pdf: 'Es un PDF, no una hoja de cálculo.',
  vacio: 'El archivo está vacío. Si está en Drive u OneDrive, descárgalo primero al móvil.'
};

export function analyze(rows) {
  rows = rows.map(r => (r || []).map(cell));
  const h = (rows[0] || []).map(norm), col = {};
  for (const k in HEAD) { const i = h.findIndex(x => HEAD[k].includes(x)); if (i >= 0) col[k] = i; }
  const hasHead = col.word != null && col.definition != null;
  if (!hasHead) {
    // Sin títulos: las dos primeras columnas con datos (puede haber columnas vacías u ocultas entre medias).
    const fill = [];
    rows.forEach(r => r.forEach((v, i) => { if (v) fill[i] = (fill[i] || 0) + 1; }));
    const max = Math.max(0, ...fill.filter(Boolean));
    const used = fill.map((n, i) => n >= max / 3 ? i : -1).filter(i => i >= 0);
    col.word = used[0] ?? 0; col.definition = used[1] ?? col.word + 1; delete col.source; delete col.topics;
  }
  const have = new Set(S.words.map(w => norm(w.word))), seen = new Set();
  const out = { add: [], repeated: [], errors: [], hasHead, col };
  rows.slice(hasHead ? 1 : 0).forEach((r, i) => {
    const line = i + (hasHead ? 2 : 1);
    let word = r[col.word] || ''; const definition = r[col.definition] || '';
    if (word.length > 1 && word === word.toLocaleUpperCase('es') && word !== word.toLocaleLowerCase('es')) word = word[0] + word.slice(1).toLocaleLowerCase('es');
    if (!word && !definition) return;
    if (!word || !definition) { out.errors.push({ line, text: word || definition, why: word ? 'falta la definición' : 'falta la palabra' }); return; }
    const n = norm(word);
    if (have.has(n) || seen.has(n)) { out.repeated.push({ line, word, inFile: seen.has(n) }); return; }
    seen.add(n);
    const topics = col.topics != null ? (r[col.topics] || '').split(/[,;/]/).map(t => t.trim()).filter(Boolean).slice(0, 8) : [];
    out.add.push({ word: word.slice(0, 60), definition: definition.slice(0, 240), source: col.source != null ? (r[col.source] || '').slice(0, 80) : '', topics });
  });
  return out;
}

function showPreview(file, res) {
  const list = (items, f) => items.slice(0, 50).map(f).join('') + (items.length > 50 ? `<li>… y ${items.length - 50} más</li>` : '');
  const L = i => String.fromCharCode(65 + i);
  const cols = res.hasHead ? ['palabra', 'definición', res.col.source != null && 'libro', res.col.topics != null && 'temas'].filter(Boolean).join(', ')
    : `sin títulos: columna ${L(res.col.word)} = palabra, columna ${L(res.col.definition)} = definición`;
  $('impBody').innerHTML = `<h2>Importar «${esc(file.name)}»</h2>
    <p style="margin:0;color:var(--muted)">Columnas: ${esc(cols)}.</p>
    <div class="impstats"><div><b>${res.add.length}</b>nuevas</div><div><b>${res.repeated.length}</b>repetidas</div><div><b>${res.errors.length}</b>con errores</div></div>
    ${res.add.length ? `<details open><summary>Se añadirán</summary><ul>${list(res.add, w => `<li><b>${esc(w.word)}</b>: ${esc(w.definition)}</li>`)}</ul></details>` : ''}
    ${res.repeated.length ? `<details><summary>Repetidas (no se añaden)</summary><ul>${list(res.repeated, w => `<li>Fila ${w.line}: <b>${esc(w.word)}</b> ${w.inFile ? '(repetida en el archivo)' : '(ya la tienes)'}</li>`)}</ul></details>` : ''}
    ${res.errors.length ? `<details><summary>Filas con errores (no se añaden)</summary><ul>${list(res.errors, e => `<li>Fila ${e.line}: ${esc(e.text)}, ${e.why}</li>`)}</ul></details>` : ''}
    <div class="btns"><button class="btn" id="impCancel">Cancelar</button>${res.add.length ? `<button class="btn pri" id="impGo">Importar ${res.add.length} ${res.add.length === 1 ? 'palabra' : 'palabras'}</button>` : ''}</div>`;
  $('impCancel').onclick = () => $('imp').close();
  if ($('impGo')) $('impGo').onclick = () => {
    const now = Date.now();
    S.store.addMany(res.add.map((w, i) => ({ ...w, createdAt: now - i, updatedAt: now })));
    $('imp').close(); toast(`${res.add.length} ${res.add.length === 1 ? 'palabra importada' : 'palabras importadas'}`);
  };
  if (!$('imp').open) $('imp').showModal();
}

// Exportar todas las palabras a un .xlsx con las mismas columnas que entiende la importación.
async function exportXlsx() {
  const { default: writeXlsxFile } = await import('write-excel-file/browser');
  const H = t => ({ value: t, fontWeight: 'bold' });
  const words = [...S.words].sort((a, b) => a.word.localeCompare(b.word, 'es'));
  const data = [[H('Palabra'), H('Definición'), H('Libro'), H('Temas'), H('Aciertos'), H('Fallos'), H('Añadida')]];
  words.forEach(w => data.push([w.word, w.definition, w.source || '', (w.topics || []).join(', '),
    w.stats?.ok || 0, w.stats?.ko || 0, w.createdAt ? { value: new Date(w.createdAt), type: Date, format: 'dd/mm/yyyy' } : '']));
  const opts = { sheet: 'Palabras', columns: [{ width: 20 }, { width: 60 }, { width: 24 }, { width: 24 }, { width: 10 }, { width: 10 }, { width: 12 }], stickyRowsCount: 1 };
  const name = `palabrario-${new Date().toISOString().slice(0, 10)}.xlsx`;
  const { Capacitor } = await import('@capacitor/core');
  if (!Capacitor.isNativePlatform()) { await writeXlsxFile(data, opts, { worker: false }).toFile(name); return name; }
  // En el APK no hay «Descargas» del navegador: se guarda en la caché y se abre el menú Compartir de Android
  // (Guardar en Drive, Gmail, WhatsApp, Archivos…).
  const buf = new Uint8Array(await writeXlsxFile(data, opts, { worker: false }).toArrayBuffer());
  let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  const { Filesystem, Directory } = await import('@capacitor/filesystem');
  const { Share } = await import('@capacitor/share');
  const { uri } = await Filesystem.writeFile({ path: name, data: btoa(bin), directory: Directory.Cache });
  await Share.share({ title: 'Mis palabras (Palabrario)', files: [uri], dialogTitle: 'Guardar o enviar el Excel' });
  return name;
}

function showMenu() {
  const n = S.words.length;
  $('impBody').innerHTML = `<h2>Excel</h2>
    <div class="xlsmenu">
      <button id="xImp"><span class="ic">📥</span><span><b>Importar desde Excel</b><small>Añadir palabras desde un .xlsx o .csv (columnas Palabra y Definición).</small></span></button>
      <button id="xExp" ${n ? '' : 'disabled'}><span class="ic">📤</span><span><b>Exportar a Excel</b><small>${n ? `Guardar o enviar tus ${n} ${n === 1 ? 'palabra' : 'palabras'} en un .xlsx.` : 'Aún no tienes palabras.'}</small></span></button>
    </div>
    <div class="btns"><button class="btn" id="impCancel">Cerrar</button></div>`;
  $('impCancel').onclick = () => $('imp').close();
  $('xImp').onclick = () => $('impFile').click();
  $('xExp').onclick = async () => {
    $('xExp').disabled = true; $('xExp').querySelector('small').textContent = 'Preparando el archivo…';
    try { const name = await exportXlsx(); $('imp').close(); toast(`Exportado: ${name}`); }
    catch (err) {
      if (/cancel/i.test(err && err.message || '')) { $('imp').close(); return; }  // cerró el menú Compartir
      $('xExp').disabled = false; $('xExp').querySelector('small').textContent = 'No se pudo exportar: ' + (err && err.message || err);
    }
  };
  if (!$('imp').open) $('imp').showModal();
}

export function initImport() {
  $('excelBtn').onclick = showMenu;
  $('impFile').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    console.log('importar', f.name, f.type, f.size);
    $('impBody').innerHTML = '<h2>Leyendo el archivo…</h2>'; if (!$('imp').open) $('imp').showModal();
    try { showPreview(f, analyze(await readRows(f))); }
    catch (err) {
      $('impBody').innerHTML = `<h2>No se pudo leer el archivo</h2><p style="margin:0">${WHY[err.message] || 'Comprueba que es un Excel (.xlsx) o un CSV. Si es una hoja de Google, descárgala antes: <i>Archivo &gt; Descargar &gt; Microsoft Excel</i>.'}</p>
        <p style="margin:0;color:var(--muted);font-size:13px">Detalle: ${esc(f.name || 'sin nombre')} · ${esc(f.type || 'tipo desconocido')} · ${Math.round(f.size / 1024)} KB · ${esc(String(err && err.message || err))}</p><div class="btns"><button class="btn pri" id="impCancel">Cerrar</button></div>`;
      $('impCancel').onclick = () => $('imp').close();
    }
  };
}
