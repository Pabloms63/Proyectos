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
<p>
  <img src="docs/capturas/11-excel.png" width="190" alt="Menú de Excel: importar o exportar">
  <img src="docs/capturas/10-importar.png" width="190" alt="Vista previa de la importación">
</p>

<sub>Capturas con palabras e imágenes de ejemplo.</sub>

## Qué hace

**Cuaderno de palabras**
- Añadir palabras con definición corta, libro, temas e imagen (cámara, galería o pegada).
- La imagen es opcional, y cada palabra con foto tiene un interruptor **«Usar esta imagen en el juego»**: para verbos, adjetivos o ideas abstractas la foto se ve en la ficha pero no se pregunta por ella.
- Fichas con la palabra subrayada; al tocarlas se ven en grande y se pueden editar o borrar (con «Deshacer»).
- Agrupar por libro o por tema y buscar por palabra, definición, tema o libro.
- **Importar y exportar Excel** con el icono verde junto a «Jugar»: ver [Excel](#excel-importar-y-exportar).

**Juego de repaso**
- Partidas de 10 preguntas de todas las palabras o de un libro o tema.
- Tres tipos de pregunta según lo que tenga la palabra: por su **imagen** (solo si está marcada para el juego), por su **definición** o al revés (elegir la definición).
- 20 segundos por pregunta, más puntos cuanto más rápido y bonus por racha.
- Guarda aciertos y fallos de cada palabra: **las que más fallas salen más a menudo**.

**Cuentas y datos**
- Correo y contraseña (con «¿Olvidaste la contraseña?»). Cada cuenta solo ve sus palabras.
- La pantalla de inicio de sesión muestra la versión instalada (p. ej. «Versión 1.1 (2)»).
- Sincroniza entre dispositivos con Firebase y **funciona sin conexión**.
- Pensada para miles de palabras: imágenes bajo demanda, sincronización de solo los cambios y lista de 60 en 60.

## Tecnología

| Parte | Qué se usa |
|---|---|
| App | HTML, CSS y JavaScript en módulos, compilado con [Vite](https://vite.dev) |
| Android | [Capacitor](https://capacitorjs.com) 9 |
| Base de datos | Firebase Firestore (plan gratuito Spark) |
| Inicio de sesión | Firebase Authentication (correo y contraseña) |
| Excel | [read-excel-file](https://www.npmjs.com/package/read-excel-file) y [write-excel-file](https://www.npmjs.com/package/write-excel-file) |
| Complementos Android | `@capacitor/app` (versión), `@capacitor/filesystem` y `@capacitor/share` (guardar y compartir el Excel) |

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
│   ├── js/import.js          Importar y exportar Excel/CSV
│   ├── js/stores.js          Guardado: Firebase o modo prueba local
│   ├── js/images.js          Reducir y cargar imágenes
│   ├── js/state.js · util.js Estado compartido y utilidades
│   ├── js/firebase-config.js Claves del proyecto de Firebase
│   └── public/               Iconos
├── www/                      App compilada (se genera, no se sube a Git)
├── android/                  Proyecto de Android Studio
├── assets/                   Icono y pantalla de inicio originales
├── docs/capturas/            Capturas del README
├── docs/plantilla-palabrario.xlsx  Excel de ejemplo para importar
├── firestore.rules           Reglas de seguridad de Firestore
├── vite.config.js            Configuración de Vite
└── capacitor.config.json     Configuración de Capacitor (id: com.pablo.palabras)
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

## Excel: importar y exportar

<img src="docs/capturas/11-excel.png" width="190" align="right" alt="Menú de Excel">

### Importar

Toca el **icono de Excel** (junto a «Jugar») > **Importar desde Excel** y elige un `.xlsx` o `.csv`. Las palabras se guardan en la cuenta con la que has entrado.

- Se lee la **primera hoja**. Solo hacen falta dos columnas: **Palabra** y **Definición**.
- Opcionales: **Libro** y **Temas** (varios temas separados por comas).
- Los títulos no tienen que ser exactos: da igual mayúsculas o tildes, y también valen *Palabras*, *Término*, *Significado*, *Novela*, *Tema*, *Categoría*…
- Si la primera fila **no tiene títulos**, se toma la primera columna con datos como palabra y la siguiente como definición (se saltan columnas vacías u ocultas).
- Antes de importar se ve un resumen: nuevas, **repetidas** (ya las tienes o salen dos veces en el archivo; no se duplican) y filas con errores (falta la palabra o la definición).
- Las palabras escritas TODO EN MAYÚSCULAS se guardan como «Abolengo».
- Las imágenes se añaden después desde la app.
- El formato antiguo `.xls` no se lee: en Excel, *Guardar como > Libro de Excel (.xlsx)*.

Ejemplo: [`docs/plantilla-palabrario.xlsx`](docs/plantilla-palabrario.xlsx).

### Exportar

Icono de Excel > **Exportar a Excel**. Crea `palabrario-AAAA-MM-DD.xlsx` con Palabra, Definición, Libro, Temas, Aciertos, Fallos y fecha. En el móvil se abre el menú Compartir de Android (Drive, Gmail, WhatsApp, Archivos…). El archivo exportado se puede volver a importar (por ejemplo, en otra cuenta) sin tocarlo.

<br clear="right">

## Publicar una versión nueva

1. **Sube el número de versión** en `android/app/build.gradle` (*build.gradle (Module :app)* en Android Studio), dentro de `defaultConfig`:
   ```
   versionCode 3        // número entero, siempre mayor que el anterior
   versionName "1.2"    // el texto que ve el usuario
   ```
   Pulsa *Sync Now*. La versión aparece en la pantalla de inicio de sesión y en *Ajustes > Aplicaciones > Palabrario*.
2. `npm run android`.
3. Android Studio > *Build > Generate Signed App Bundle or APK > APK* > llave `.jks` > **release** > *Create*.
   Sale en `android/app/release/app-release.apk`.
4. **Compartirlo:** Gmail no deja adjuntar `.apk`. Súbelo a Google Drive y comparte el enlace (*Cualquier persona con el enlace*).
   Para no cambiar de enlace en cada versión: clic derecho sobre el APK en Drive > *Información del archivo > Gestionar versiones > Subir nueva versión*.
5. **Instalarlo:** abrir el enlace en el móvil, descargar y abrir el APK (en Xiaomi: app *Archivos > APK* o *Download*). La primera vez Android pide permitir *instalar apps de origen desconocido*. Si dice «App no instalada», desinstalar la versión anterior: las palabras están en Firebase y no se pierden.

> Firma siempre con la **misma llave**: con otra, Android no deja actualizar encima. La llave (`.jks`) y sus contraseñas **nunca** se suben a Git (ya están en `.gitignore`); guarda una copia de seguridad fuera del ordenador.

## Datos en Firestore

```
users/{uid}/words/{id}    word, definition, source, topics[], hasImage, imgV,
                          imgInGame, stats {ok, ko, last}, deleted, createdAt, updatedAt, syncAt
users/{uid}/images/{id}   data (JPEG de 480 px en base64), v
```

- Las imágenes van aparte para que la lista pese poco; se descargan al verlas.
- Borrar marca la palabra como `deleted` (permite deshacer y avisa a otros dispositivos).
- `syncAt` (hora del servidor) permite traer solo lo que cambió desde la última vez.
- `stats` guarda aciertos y fallos del juego; `imgInGame: false` hace que la foto no se use en el juego.

## Configurar Firebase (proyecto nuevo)

1. Crea un proyecto en la [consola de Firebase](https://console.firebase.google.com).
2. **Authentication** → activa *Correo electrónico/contraseña*.
3. **Firestore Database** → crea la base de datos (Europa, modo producción) y pega `firestore.rules` en *Reglas*.
4. **Configuración del proyecto** → *Tus apps* → app web `</>` → copia la configuración en `src/js/firebase-config.js`.

Las claves de `firebase-config.js` no son secretas: lo que protege los datos son las reglas de Firestore y el inicio de sesión.

## Próximos pasos

- Campo opcional de tipo de palabra (sustantivo, adjetivo, verbo…).
