// Utilidades compartidas
export const $ = id => document.getElementById(id);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
export const newId = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

let tTimer;
export function toast(msg, undo) {
  $('toastMsg').textContent = msg; $('toastUndo').hidden = !undo; $('toast').hidden = false;
  $('toastUndo').onclick = () => { $('toast').hidden = true; undo && undo(); };
  clearTimeout(tTimer); tTimer = setTimeout(() => $('toast').hidden = true, 6000);
}
