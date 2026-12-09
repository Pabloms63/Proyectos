import { newId, toast } from './util.js';
import { imgMem } from './images.js';

/* ---------- Almacenes: Firebase (real) o local (modo prueba) ----------
   Todas las tiendas: subscribe(cb), add(w, img), addMany(lista), update(id, w, img), remove(w), restore(w, img), getImage(w).
   img: undefined = sin cambios, null = quitar, texto = nueva imagen (data URL). */
export const byCreated = (a, b) => (b.createdAt || 0) - (a.createdAt || 0);
export function localStore() {
  const KEY = 'palabras.v1'; let mem = [], cb = () => {};
  try { mem = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { mem = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { toast('No cabe más en este dispositivo: prueba con imágenes más pequeñas.'); } cb(mem.filter(w => !w.deleted).sort(byCreated)); };
  const withImg = (w, img) => img === undefined ? w : { ...w, image: img || '', hasImage: !!img };
  return {
    subscribe(f) { cb = f; save(); return () => {}; },
    add(w, img) { mem.push(withImg({ ...w, id: newId() }, img || null)); save(); },
    update(id, w, img) { mem = mem.map(x => x.id === id ? withImg({ ...x, ...w }, img) : x); save(); },
    addMany(list) { list.forEach(w => mem.push({ ...w, id: newId() })); save(); },
    remove(w) { mem = mem.filter(x => x.id !== w.id); save(); },
    restore(w, img) { mem.push(withImg(w, img || null)); save(); },
    async getImage(w) { return w.image || null; }
  };
}

export async function firebaseStore(cfg) {
  if (import.meta.env.VITE_FIREBASE_EMULATOR) cfg = { apiKey: 'demo-key', authDomain: 'demo-palabras.firebaseapp.com', projectId: 'demo-palabras', appId: '1:1:web:1' }; // solo para pruebas
  const [{ initializeApp }, A, F] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]);
  const app = initializeApp(cfg);
  const auth = A.getAuth(app);
  let db;
  try { db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ cacheSizeBytes: 400 * 1024 * 1024, tabManager: F.persistentMultipleTabManager() }) }); }
  catch { db = F.getFirestore(app); }
  if (import.meta.env.VITE_FIREBASE_EMULATOR) { A.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8090); } // solo para pruebas
  return { A, F, auth, db };
}
/* Firestore:
   users/{uid}/words/{id}  -> palabra sin imagen (ligera): word, definition, source, topics, hasImage, imgV, deleted, createdAt, updatedAt, syncAt
   users/{uid}/images/{id} -> { data: imagen, v }  (se lee solo cuando la palabra aparece en pantalla)
   Al abrir: lo guardado en el móvil + solo lo que cambió en el servidor desde la última vez (syncAt). */
export function userStore(fb, uid) {
  const { F, db } = fb;
  const col = F.collection(db, 'users', uid, 'words'), imgs = F.collection(db, 'users', uid, 'images');
  const MARK = 'palabras.sync.' + uid;
  const map = new Map(); let cb = () => {}, unsub = null, stopped = false, since = 0;
  const emit = () => cb([...map.values()].filter(w => !w.deleted).sort(byCreated));
  const ms = t => (t && t.toMillis) ? t.toMillis() : 0;
  const put = d => {
    const w = { id: d.id, ...d.data() }; map.set(d.id, w);
    if (!d.metadata.hasPendingWrites) since = Math.max(since, ms(w.syncAt));
    if (w.image && !d.metadata.hasPendingWrites) migrate(w);
  };
  const mark = () => { try { localStorage.setItem(MARK, JSON.stringify({ since, n: map.size })); } catch {} };
  const fail = e => toast('No se pudo guardar en Firebase (' + (e.code || e.message) + ').');
  const migrating = new Set();
  function migrate(w) { // palabras del formato anterior, con la imagen dentro
    if (migrating.has(w.id)) return; migrating.add(w.id);
    const v = Date.now(), b = F.writeBatch(db);
    b.set(F.doc(imgs, w.id), { data: w.image, v });
    b.update(F.doc(col, w.id), { image: F.deleteField(), hasImage: true, imgV: v, syncAt: F.serverTimestamp() });
    b.commit().catch(() => migrating.delete(w.id));
  }
  const local = (id, data) => { map.set(id, { ...(map.get(id) || {}), ...data, id, syncAt: null }); emit(); };
  function write(id, data, img) {
    const b = F.writeBatch(db), v = Date.now();
    if (img === null) { b.delete(F.doc(imgs, id)); data = { ...data, hasImage: false, imgV: 0 }; }
    else if (img) { b.set(F.doc(imgs, id), { data: img, v }); data = { ...data, hasImage: true, imgV: v }; imgMem.set(id, { v, data: img }); }
    local(id, data);
    b.set(F.doc(col, id), { ...data, image: F.deleteField(), syncAt: F.serverTimestamp() }, { merge: true });
    b.commit().catch(fail); // sin "await": sin conexión se guarda en el móvil y se sube después
  }
  async function start() {
    let m = {}; try { m = JSON.parse(localStorage.getItem(MARK) || '{}'); } catch {}
    let snap = null;
    try { snap = await F.getDocsFromCache(col); } catch {}
    if (!snap || snap.empty || snap.size < (m.n || 0)) {
      try { snap = await F.getDocs(col); } catch (e) { toast('Sin conexión: no se pudieron cargar tus palabras.'); }
    }
    if (stopped) return;
    if (snap) { snap.docs.forEach(put); mark(); }
    emit();
    const q = F.query(col, F.where('syncAt', '>', F.Timestamp.fromMillis(since)));
    unsub = F.onSnapshot(q, s => { s.docChanges().forEach(c => { if (c.type !== 'removed') put(c.doc); }); mark(); emit(); }, e => toast('Error al leer: ' + e.code));
  }
  return {
    subscribe(f) { cb = f; start(); return () => { stopped = true; unsub && unsub(); }; },
    add(w, img) { write(F.doc(col).id, { ...w, deleted: false, hasImage: false, imgV: 0 }, img || undefined); },
    update(id, w, img) { write(id, w, img); },
    addMany(list) { // importación: en lotes de 400 escrituras (Firestore admite 500 por lote)
      for (let i = 0; i < list.length; i += 400) {
        const b = F.writeBatch(db);
        list.slice(i, i + 400).forEach(w => {
          const ref = F.doc(col), data = { ...w, deleted: false, hasImage: false, imgV: 0 };
          map.set(ref.id, { ...data, id: ref.id, syncAt: null });
          b.set(ref, { ...data, syncAt: F.serverTimestamp() });
        });
        b.commit().catch(fail);
      }
      emit();
    },
    remove(w) { write(w.id, { deleted: true, updatedAt: Date.now() }, w.hasImage ? null : undefined); },
    restore(w, img) { const { id, syncAt, ...rest } = w; write(id, { ...rest, deleted: false }, img || undefined); },
    async getImage(w) {
      if (w.image) return w.image;
      if (!w.hasImage) return null;
      const ref = F.doc(imgs, w.id);
      try { const c = await F.getDocFromCache(ref); if (c.exists() && c.data().v === w.imgV) return c.data().data; } catch {}
      try { const d = await F.getDoc(ref); return d.exists() ? d.data().data : null; } catch { return null; }
    }
  };
}

