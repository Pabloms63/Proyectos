*Proyecto creado por Pablo Marcos Sánchez.*

# 📚 Biblioteca personal — Android

Versión Android de la [app de escritorio](../AppBiblioteca). Usa la **misma base de datos de Firebase**, así que los cambios hechos en el móvil aparecen en el PC y al revés.

## Capturas

<p align="center">
  <img src="capturas/login.jpg" alt="Pantalla de inicio de sesión" width="250">
  &nbsp;
  <img src="capturas/lista.jpg" alt="Lista de libros con pestañas por género y contadores" width="250">
  &nbsp;
  <img src="capturas/anadir-libro.jpg" alt="Formulario para añadir un libro" width="250">
</p>
<p align="center">
  <em>Inicio de sesión · Lista de libros · Añadir libro</em>
</p>

## Funcionalidades

- **Lista de libros**: los que están en posesión salen en verde y los pendientes en naranja.
- **Contadores** de libros en posesión y pendientes.
- **Pestañas por género** y **buscador** por título o autor.
- **Añadir** libros con el botón **+**. Para **modificar o borrar** uno, pulsa sobre él.
- **Cerrar sesión** con el botón ⏻ junto al buscador.
- **Funciona sin conexión**: los libros se guardan en el móvil y los cambios se sincronizan al volver a tener internet.
- **Inicio de sesión** con Firebase Authentication.

## Tecnologías

- Java 17 · Android (minSdk 24 / Android 7.0)
- Material Design 3 · RecyclerView
- Firebase Realtime Database + Firebase Authentication

## Estructura

```
app/src/main/java/com/biblioteca/android/
├── BibliotecaApp.java            # Inicia Firebase (URL de la base de datos y caché offline)
├── LoginActivity.java            # Pantalla de inicio de sesión
├── MainActivity.java             # Lista, pestañas, buscador y formulario (equivale a LibroController)
├── LibroAdapter.java             # Cada fila de la lista (colores por estado)
├── models/Libro.java             # Mismo modelo que en escritorio
└── logica/BibliotecaLogica.java  # Lógica compartida con escritorio: filtros, contadores, IDs
```

## Configurar tu propio Firebase

### 1. Añadir la app Android a tu proyecto de Firebase
1. Entra en la [consola de Firebase](https://console.firebase.google.com/) y abre tu proyecto (el mismo que usa la app de escritorio).
2. Pulsa ⚙️ **Configuración del proyecto → Tus apps → Añadir app → Android**.
3. En **Nombre del paquete** escribe `com.biblioteca.android` y pulsa **Registrar app**.
4. Descarga **`google-services.json`** y cópialo en la carpeta **`app/`** de este proyecto.

> ⚠️ `google-services.json` está en el `.gitignore`. No lo subas a GitHub.

### 2. Activar el inicio de sesión
1. En Firebase, ve a **Compilación → Authentication → Comenzar**.
2. En **Método de inicio de sesión**, activa **Correo electrónico/contraseña**.
3. En la pestaña **Usuarios**, pulsa **Agregar usuario** y crea tu cuenta. La app no permite registrarse: solo entran las cuentas que crees aquí.
4. Copia el **UID de usuario** que aparece en la lista.

### 3. Reglas de seguridad
En **Realtime Database → Reglas**, deja que solo tu usuario pueda leer y escribir (cambia `TU_UID` por el UID copiado):

```json
{
  "rules": {
    ".read": "auth != null && auth.uid === 'TU_UID'",
    ".write": "auth != null && auth.uid === 'TU_UID'"
  }
}
```

La app de escritorio sigue funcionando igual, porque usa la clave de administrador, que se salta las reglas.

### 4. URL de la base de datos
Si usas tu propia base de datos, cambia la URL en `BibliotecaApp.java`:

```java
public static final String DATABASE_URL = "https://TU-PROYECTO-default-rtdb.firebaseio.com/";
```

## Ejecutar

1. Abre la carpeta del proyecto en **Android Studio** (**File → Open**). Espera a que termine de sincronizar Gradle.
2. Conecta tu móvil con la **depuración USB** activada, o crea un emulador en **Device Manager**.
3. Pulsa ▶️ **Run**.

## Próximas actualizaciones
- Mejoras estéticas.
