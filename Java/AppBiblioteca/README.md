*Proyecto creado por Pablo Marcos Sánchez.*

# 📚 Biblioteca personal

Aplicación de escritorio en **Java + JavaFX** para gestionar una biblioteca personal.
Los libros se guardan en **Firebase Realtime Database**, así que se sincronizan en tiempo real.

![Captura de la aplicación](src/main/resources/Captura.PNG)

## Funcionalidades

- **Lista de libros** con título, autor y estado. Los libros en posesión salen en verde y los pendientes en naranja.
- **Contadores** de libros en posesión y pendientes.
- **Pestañas por género o procedencia**: USA, Francés, Grecolatino, Esp. clásicos, Asia, Nórdico, Centroeuropeo, Británico, Ruso, Esp. actual, Sudamericano, Italiano y África.
- **Buscador** por título o autor, que se combina con la pestaña seleccionada.
- **Añadir, modificar y borrar** libros. Al borrar se pide confirmación.
- **Sincronización en tiempo real**: cualquier cambio en la base de datos aparece al momento en la app.

## Tecnologías

- Java 17
- JavaFX 21 (interfaz en FXML)
- Firebase Admin SDK (Realtime Database)
- Maven

## Estructura del proyecto

```
src/main/java/com/biblioteca/
├── Main.java                     # Arranca Firebase y carga la ventana
├── Launcher.java                 # Punto de entrada (evita problemas de JavaFX al ejecutar)
├── models/Libro.java             # Modelo: id, título, autor, estado, género
├── services/FirebaseService.java # Conexión con Firebase
└── controllers/LibroController.java # Lógica de la interfaz (lista, filtros, CRUD)
src/main/resources/fxml/libros.fxml  # Diseño de la ventana
```

## Vincular tu propia base de datos de Firebase

El repositorio **no incluye ninguna clave de acceso**. Para usar la app necesitas tu propio proyecto de Firebase.

### 1. Crear el proyecto y la base de datos
1. Entra en la [consola de Firebase](https://console.firebase.google.com/) y crea un proyecto nuevo.
2. En el menú lateral, abre **Compilación → Realtime Database** y pulsa **Crear base de datos**.
3. Copia la **URL** de la base de datos. Tiene esta forma: `https://TU-PROYECTO-default-rtdb.firebaseio.com/`.

### 2. Cerrar las reglas de seguridad
En **Realtime Database → Reglas**, deja la base de datos cerrada al público y pulsa **Publicar**:

```json
{
  "rules": {
    ".read": false,
    ".write": false
  }
}
```

La app no se ve afectada, porque se conecta con una clave de administrador que se salta estas reglas.

### 3. Generar la clave de acceso
1. Ve a ⚙️ **Configuración del proyecto → Cuentas de servicio**.
2. Pulsa **Generar nueva clave privada**. Se descargará un archivo `.json`.
3. Renómbralo a `serviceAccountKey.json` y guárdalo en esta ruta:

   - **Windows:** `C:\Users\<tu usuario>\.biblioteca\serviceAccountKey.json`
   - **macOS / Linux:** `~/.biblioteca/serviceAccountKey.json`

   Si prefieres otra ubicación, indica la ruta completa en la variable de entorno `BIBLIOTECA_FIREBASE_KEY`.

> ⚠️ Esta clave da acceso total a tu base de datos. **No la subas nunca a GitHub** (ya está incluida en el `.gitignore`).

### 4. Poner la URL de tu base de datos
En `src/main/java/com/biblioteca/services/FirebaseService.java`, sustituye la URL por la tuya:

```java
.setDatabaseUrl("https://TU-PROYECTO-default-rtdb.firebaseio.com/")
```

### Estructura de los datos
La app crea y lee los libros en el nodo `libros`. No hace falta crearlo a mano:

```json
{
  "libros": {
    "<id-automático>": {
      "titulo": "Crimen y castigo",
      "autor": "Fiódor Dostoyevski",
      "estado": "En posesión",
      "genero": "Ruso"
    }
  }
}
```

`estado` puede ser `"En posesión"` o `"Pendiente"`.

## Ejecutar la aplicación

**Desde Eclipse:** importa el proyecto (**File → Import → Maven → Existing Maven Projects**). Después haz clic derecho en `Launcher.java` y elige **Run As → Java Application**.

**Desde consola:**
```bash
mvn javafx:run
```

Si la app no encuentra la clave, muestra un aviso con la ruta exacta donde debe estar.




## Proximas actualizaciones:
- Versión Android.
- Mejoras estéticas.

