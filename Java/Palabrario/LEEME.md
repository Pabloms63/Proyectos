# Mis palabras: proyecto Android (Capacitor)

## Abrirlo en Android Studio
1. Descomprime el .zip.
2. En Android Studio: **File > Open** y elige la carpeta **`android`** (no la carpeta raíz).
3. Deja que Gradle sincronice (la primera vez tarda unos minutos).
4. **Build > Build App Bundle(s) / APK(s) > Build APK(s)**. El APK queda en
   `android/app/build/outputs/apk/debug/app-debug.apk`.
   También puedes conectar el móvil por USB y pulsar ▶ Run.

Para un APK firmado (para compartir o Google Play): **Build > Generate Signed App Bundle / APK**.

## Conectar Firebase
La app usa el SDK web de Firebase (ya incluido en `www/firebase.js`, funciona sin conexión).
**No hace falta `google-services.json`.** Solo hay que pegar la configuración web:

1. En https://console.firebase.google.com crea el proyecto.
2. **Authentication** > Comenzar > activa **Correo electrónico/contraseña**.
3. **Firestore Database** > Crear base de datos (Europa, modo producción). En **Reglas** pega `firestore.rules`.
4. **Configuración del proyecto** > Tus apps > icono web `</>` > registra la app y copia `firebaseConfig`.
5. Pega ese bloque en **dos sitios** (o solo en el primero y ejecuta `npx cap sync android`):
   - `www/firebase-config.js`
   - `android/app/src/main/assets/public/firebase-config.js`  ← el que usa Android Studio

Mientras esté en `null`, la app funciona en "modo prueba" y guarda en el móvil.

## Datos
Firestore: `users/{uid}/words/{id}` con `word`, `definition`, `source`, `image` (JPEG reducido a 640 px), `createdAt`, `updatedAt`.
Cada cuenta solo ve sus palabras (ver `firestore.rules`).

## Si cambias la app (www/)
Necesitas Node.js 24 o superior: `npm install` y luego `npx cap sync android`.

Datos del proyecto: id de la app `com.pablo.palabras`, nombre "Mis palabras", Android 8.0 o superior.
