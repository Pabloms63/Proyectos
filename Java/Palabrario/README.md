# Palabrario

App Android para guardar las **palabras nuevas que encuentras leyendo novelas** (con su definición, una imagen, el libro y sus temas) y **repasarlas jugando**: preguntas rápidas con 4 opciones, tiempo y puntos.

<p>
  <img src="docs/capturas/01-palabras.png" width="190" alt="Lista de palabras">
  <img src="docs/capturas/03-por-tema.png" width="190" alt="Palabras agrupadas por tema">
  <img src="docs/capturas/04-ficha.png" width="190" alt="Ficha de una palabra">
  <img src="docs/capturas/05-editar.png" width="190" alt="Editar una palabra">
</p>
<p>
  <img src="docs/capturas/06-juego-elegir.png" width="190" alt="Elegir qué palabras repasar">
  <img src="docs/capturas/07-juego-pregunta.png" width="190" alt="Pregunta del juego">
  <img src="docs/capturas/08-juego-respuesta.png" width="190" alt="Respuesta del juego">
  <img src="docs/capturas/09-juego-resultado.png" width="190" alt="Resultado de la partida">
</p>

<sub>Capturas con palabras e imágenes de ejemplo.</sub>

## Qué hace

**Cuaderno de palabras**
- Añadir palabras con definición corta, libro, temas e imagen (cámara, galería o pegada).
- Fichas con la palabra subrayada; al tocarlas se ven en grande y se pueden editar o borrar (con «Deshacer»).
- Agrupar por libro o por tema y buscar por palabra, definición, tema o libro.

**Juego de repaso**
- Partidas de 10 preguntas de todas las palabras o de un libro o tema.
- Tres tipos de pregunta según lo que tenga la palabra: por su **imagen**, por su **definición** o al revés (elegir la definición).
- 20 segundos por pregunta, más puntos cuanto más rápido y bonus por racha.
- Guarda aciertos y fallos de cada palabra: **las que más fallas salen más a menudo**.

**Cuentas y datos**
- Correo y contraseña (con «¿Olvidaste la contraseña?»). Cada cuenta solo ve sus palabras.
- Sincroniza entre dispositivos con Firebase y **funciona sin conexión**.
- Pensada para miles de palabras: imágenes bajo demanda, sincronización de solo los cambios y lista de 60 en 60.

## Tecnología

| Parte | Qué se usa |
|---|---|
| App | HTML, CSS y JavaScript en módulos, compilado con [Vite](https://vite.dev) |
| Android | [Capacitor](https://capacitorjs.com) 9 |
| Base de datos | Firebase Firestore (plan gratuito Spark) |
| Inicio de sesión | Firebase Authentication (correo y contraseña) |

La parte Android es una «carcasa» (un navegador interno a pantalla completa) que carga la app compilada en `www/`.

## Estructura

```
Palabrario/
├── src/                      Código de la app (lo que se edita)
│   ├── index.html            Estructura de las pantallas
│   ├── css/app.css           Estilos del cuaderno
│   ├── css/game.css          Estilos del juego
│   ├── js/main.js            Arranque e inicio de sesión
│   ├── js/words.js           Lista, grupos, formulario y ficha
│   ├── js/game.js            Juego de repaso
│   ├── js/stores.js          Guardado: Firebase o modo prueba local
│   ├── js/images.js          Reducir y cargar imágenes
│   ├── js/state.js · util.js Estado compartido y utilidades
│   ├── js/firebase-config.js Claves del proyecto de Firebase
│   └── public/               Iconos
├── www/                      App compilada (se genera, no se sube a Git)
├── android/                  Proyecto de Android Studio
├── assets/                   Icono y pantalla de inicio originales
├── docs/capturas/            Capturas del README
├── firestore.rules           Reglas de seguridad de Firestore
├── vite.config.js            Configuración de Vite
└── capacitor.config.ts       Configuración de Capacitor (id: com.pablo.palabras)
```

## Puesta en marcha

Necesitas [Node.js](https://nodejs.org) 24 o superior y Android Studio.

```
npm install          # solo la primera vez
npm run android      # compila la app y la copia al proyecto Android
```

Después abre **la carpeta `android`** en Android Studio y pulsa ▶ (o *Build > Build APK(s)*).
El APK queda en `android/app/build/outputs/apk/debug/app-debug.apk`.

**Cada vez que cambies algo en `src/`**, vuelve a ejecutar `npm run android` y luego ▶.

Para probar en el navegador del ordenador: `npm run dev` y abre la dirección que muestra.

## Datos en Firestore

```
users/{uid}/words/{id}    word, definition, source, topics[], hasImage, imgV,
                          stats {ok, ko, last}, deleted, createdAt, updatedAt, syncAt
users/{uid}/images/{id}   data (JPEG de 480 px en base64), v
```

- Las imágenes van aparte para que la lista pese poco; se descargan al verlas.
- Borrar marca la palabra como `deleted` (permite deshacer y avisa a otros dispositivos).
- `syncAt` (hora del servidor) permite traer solo lo que cambió desde la última vez.
- `stats` guarda aciertos y fallos del juego.

## Configurar Firebase (proyecto nuevo)

1. Crea un proyecto en la [consola de Firebase](https://console.firebase.google.com).
2. **Authentication** → activa *Correo electrónico/contraseña*.
3. **Firestore Database** → crea la base de datos (Europa, modo producción) y pega `firestore.rules` en *Reglas*.
4. **Configuración del proyecto** → *Tus apps* → app web `</>` → copia la configuración en `src/js/firebase-config.js`.

Las claves de `firebase-config.js` no son secretas: lo que protege los datos son las reglas de Firestore y el inicio de sesión.

## Próximos pasos

- Campos opcionales: tipo de palabra, emoji, frase de ejemplo, sinónimos y antónimos (y preguntas con ellos).
- Pregunta de «frase con hueco».
