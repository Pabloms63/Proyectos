package com.biblioteca;

/**
 * Punto de entrada para el .jar/.exe.
 * JavaFX no arranca desde un "fat jar" si la clase principal extiende Application,
 * por eso este lanzador simplemente llama a Main.
 */
public class Launcher {
    public static void main(String[] args) {
        Main.main(args);
    }
}
