package com.biblioteca.services;

import com.biblioteca.models.Libro;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

/**
 * Copia local de los libros para mostrarlos al instante al abrir la app,
 * mientras se conecta con Firebase en segundo plano.
 * Se guarda en C:\Users\<usuario>\.biblioteca\cache-libros.dat
 */
public class CacheLibros {

    private static Path ruta() {
        return Paths.get(System.getProperty("user.home"), ".biblioteca", "cache-libros.dat");
    }

    /** Carga los libros guardados. Si no hay copia o falla, devuelve una lista vacía. */
    @SuppressWarnings("unchecked")
    public static List<Libro> cargar() {
        List<Libro> libros = new ArrayList<>();
        Path ruta = ruta();
        if (!Files.exists(ruta)) return libros;

        try (ObjectInputStream in = new ObjectInputStream(new BufferedInputStream(Files.newInputStream(ruta)))) {
            List<String[]> filas = (List<String[]>) in.readObject();
            for (String[] f : filas) {
                libros.add(new Libro(f[0], f[1], f[2], f[3], f[4]));
            }
        } catch (Exception e) {
            System.out.println("No se pudo leer la caché local: " + e.getMessage());
        }
        return libros;
    }

    /** Guarda una copia de los libros. Si falla, la app sigue funcionando igual. */
    public static void guardar(List<Libro> libros) {
        ArrayList<String[]> filas = new ArrayList<>();
        for (Libro l : libros) {
            filas.add(new String[] { l.getId(), l.getTitulo(), l.getAutor(), l.getEstado(), l.getGenero() });
        }

        try {
            Path ruta = ruta();
            Files.createDirectories(ruta.getParent());
            try (ObjectOutputStream out = new ObjectOutputStream(new BufferedOutputStream(Files.newOutputStream(ruta)))) {
                out.writeObject(filas);
            }
        } catch (IOException e) {
            System.out.println("No se pudo guardar la caché local: " + e.getMessage());
        }
    }
}
