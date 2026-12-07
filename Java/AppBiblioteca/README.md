# Biblioteca personal
*Proyecto creado por Pablo Marcos Sánchez.*

App de escritorio (JavaFX + Firebase Realtime Database) para gestionar mis libros.

## Generar el .exe (Windows)

### Paso 1 – .jar completo + Biblioteca.exe (desde Eclipse)
1. Clic derecho en el proyecto → **Run As → Maven build...**
2. **Goals:** `clean package` · **Profiles:** `exe` → **Run**
3. En `target/` aparecen:
   - `biblioteca-app-0.0.1-SNAPSHOT-completo.jar` (todo en un solo .jar)
   - `Biblioteca.exe` → funciona en cualquier PC que tenga **Java 17 o superior** instalado.
     Si no lo tiene, el propio .exe ofrece el enlace para descargarlo.

(Por consola sería: `mvn clean package -Pexe`)

### Paso 2 (opcional) – .exe que no necesita Java instalado
Doble clic en `crear-exe.bat`. Genera `dist\Biblioteca\Biblioteca.exe` con Java incluido.
Copia **la carpeta `dist\Biblioteca` entera** (no solo el .exe) al PC donde la quieras usar.

## Aviso de seguridad
`src/main/resources/serviceAccountKey.json` es la clave de administrador de Firebase y queda
**dentro** del .jar/.exe. Úsalo solo para ti: no compartas el .exe ni subas la clave a GitHub.
