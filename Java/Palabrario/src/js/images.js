import { S } from './state.js';

/* Imágenes: se piden solo al aparecer en pantalla y se recuerdan en memoria. */
export const imgMem = new Map();
export async function imageOf(w) {
  if (!w.hasImage && !w.image) return null;
  const m = imgMem.get(w.id); if (m && m.v === (w.imgV || 0)) return m.data;
  const data = await S.store.getImage(w); if (data) imgMem.set(w.id, { v: w.imgV || 0, data }); return data;
}
export const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; io.unobserve(e.target);
  const w = S.words.find(x => x.id === e.target.dataset.img); if (!w) return;
  imageOf(w).then(src => { if (src && e.target.isConnected) { const i = new Image(); i.className = 'pic'; i.alt = ''; i.src = src; e.target.replaceWith(i); } });
}), { rootMargin: '400px' });


// Reduce la imagen a 480 px y JPEG para que quepa bien en la base de datos.
export function shrink(file) {
  return new Promise((ok, ko) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const max = 480, r = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = () => { URL.revokeObjectURL(url); ko(new Error('img')); };
    img.src = url;
  });
}
