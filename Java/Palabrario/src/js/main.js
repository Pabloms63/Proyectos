import '../css/app.css';
import { $ } from './util.js';
import { S } from './state.js';
import { firebaseConfig } from './firebase-config.js';
import { localStore, firebaseStore, userStore } from './stores.js';
import { imgMem } from './images.js';
import { startApp, render } from './words.js';

/* ---------- Arranque ---------- */
const cfg = import.meta.env.VITE_LOCAL ? null : firebaseConfig; // VITE_LOCAL=1: modo prueba sin Firebase
if (!cfg) {
  startApp(localStore(), 'Modo prueba: falta la configuración de Firebase (firebase-config.js)');
} else {
  $('mode').textContent = 'Conectando…';
  firebaseStore(cfg).then(fb => {
    const { A, auth } = fb; let unsub = null;
    const msg = c => ({ 'auth/invalid-credential': 'Correo o contraseña incorrectos.', 'auth/wrong-password': 'Contraseña incorrecta.', 'auth/user-not-found': 'No hay ninguna cuenta con ese correo.', 'auth/email-already-in-use': 'Ya existe una cuenta con ese correo: pulsa Entrar.', 'auth/weak-password': 'La contraseña necesita al menos 6 caracteres.', 'auth/invalid-email': 'Ese correo no es válido.', 'auth/network-request-failed': 'Sin conexión a internet.' }[c] || 'Algo falló (' + c + ').');
    $('loginForm').onsubmit = e => { e.preventDefault(); $('loginErr').style.color = ''; $('loginErr').textContent = ''; A.signInWithEmailAndPassword(auth, $('email').value, $('pass').value).catch(er => $('loginErr').textContent = msg(er.code)); };
    $('signup').onclick = () => { if (!$('loginForm').reportValidity()) return; $('loginErr').textContent = ''; A.createUserWithEmailAndPassword(auth, $('email').value, $('pass').value).catch(er => $('loginErr').textContent = msg(er.code)); };
    $('logout').onclick = () => A.signOut(auth);
    $('forgot').onclick = () => {
      const em = $('email').value.trim(); const e = $('loginErr');
      if (!em || !$('email').checkValidity()) { e.textContent = 'Escribe arriba tu correo y vuelve a pulsar «¿Olvidaste la contraseña?».'; $('email').focus(); return; }
      A.sendPasswordResetEmail(auth, em).then(() => { e.style.color = 'var(--ink)'; e.textContent = 'Si existe una cuenta con ' + em + ', te hemos enviado un correo para cambiar la contraseña (mira también en spam).'; })
        .catch(er => { e.style.color = ''; e.textContent = msg(er.code); });
    };
    A.onAuthStateChanged(auth, u => {
      if (unsub) { unsub(); unsub = null; }
      if (u) { const s = userStore(fb, u.uid); const sub = s.subscribe.bind(s); s.subscribe = cb => { unsub = sub(cb); }; imgMem.clear(); startApp(s, 'Guardado en Firebase · ' + u.email); $('logout').hidden = false; }
      else { S.words = []; $('app').hidden = true; $('logout').hidden = true; $('addBtn').hidden = true; $('searchBox').hidden = true; $('login').hidden = false; $('mode').textContent = ''; $('count').textContent = ''; }
    });
  }).catch(() => { $('mode').textContent = 'No se pudo cargar Firebase. Revisa la conexión y firebase-config.js.'; });
  // Versión del APK (versionName y versionCode de android/app/build.gradle)
import('@capacitor/app').then(async ({ App }) => {
  try {
    const { version, build } = await App.getInfo();
    document.getElementById('appVer').textContent = `Versión ${version} (${build})`;
  } catch { /* en el navegador no hay APK: no se muestra */ }
});
}

