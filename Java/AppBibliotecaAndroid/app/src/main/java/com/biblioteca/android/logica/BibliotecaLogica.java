package com.biblioteca.android.logica;

import com.biblioteca.android.models.Libro;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.TreeSet;

/**
 * Lógica de la app de escritorio (LibroController) sin nada de interfaz,
 * para que sea la misma en Android.
 */
public final class BibliotecaLogica {

    public static final String TODOS = "Todos";
    public static final String SIN_GENERO = "Sin género";
    public static final String EN_POSESION = "En posesión";
    public static final String PENDIENTE = "Pendiente";

    public static final List<String> GENEROS = Arrays.asList(
            "USA", "Francés", "Grecolatino", "Esp. clásicos", "Asia", "Nordico", "Centroeuropeo",
            "Britanico", "Ruso", "Esp. actual", "Sudamericano", "Italiano", "África");

    public static final List<String> ESTADOS = Arrays.asList(EN_POSESION, PENDIENTE);

    private BibliotecaLogica() {}

    /** Igual que filtrarLista(): texto en título/autor + pestaña de género. */
    public static List<Libro> filtrar(List<Libro> libros, String texto, String genero) {
        String filtroTexto = texto == null ? "" : texto.toLowerCase().trim();
        List<Libro> filtrados = new ArrayList<>();

        for (Libro libro : libros) {
            String titulo = libro.getTitulo() == null ? "" : libro.getTitulo().toLowerCase();
            String autor = libro.getAutor() == null ? "" : libro.getAutor().toLowerCase();
            boolean coincideTexto = titulo.contains(filtroTexto) || autor.contains(filtroTexto);

            boolean coincideGenero = genero == null || TODOS.equals(genero)
                    || generoDe(libro).equalsIgnoreCase(genero);

            if (coincideTexto && coincideGenero) {
                filtrados.add(libro);
            }
        }
        return filtrados;
    }

    /** Igual que actualizarPestañasGeneros(): "Todos" + los géneros que tienen libros. */
    public static List<String> generosPresentes(List<Libro> libros) {
        TreeSet<String> generos = new TreeSet<>();
        for (Libro libro : libros) {
            generos.add(generoDe(libro));
        }
        List<String> resultado = new ArrayList<>();
        resultado.add(TODOS);
        resultado.addAll(generos);
        return resultado;
    }

    /** Contadores: [en posesión, pendientes]. */
    public static int[] contar(List<Libro> libros) {
        int enPosesion = 0;
        int pendientes = 0;
        for (Libro libro : libros) {
            if (EN_POSESION.equals(libro.getEstado())) {
                enPosesion++;
            } else if (PENDIENTE.equals(libro.getEstado())) {
                pendientes++;
            }
        }
        return new int[] { enPosesion, pendientes };
    }

    /** Igual que agregarLibro(): busca el mayor "libroN" y devuelve "libroN+1". */
    public static String siguienteId(Iterable<String> clavesExistentes) {
        int max = 0;
        for (String key : clavesExistentes) {
            if (key != null && key.startsWith("libro")) {
                try {
                    int num = Integer.parseInt(key.substring(5));
                    if (num > max) max = num;
                } catch (NumberFormatException ignored) {}
            }
        }
        return "libro" + (max + 1);
    }

    /** Datos que se escriben en Firebase (mismos campos que escritorio). */
    public static Map<String, Object> aMapa(String titulo, String autor, String estado, String genero) {
        Map<String, Object> datos = new java.util.HashMap<>();
        datos.put("titulo", titulo);
        datos.put("autor", autor);
        datos.put("estado", estado);
        datos.put("genero", (genero == null || genero.isEmpty()) ? SIN_GENERO : genero);
        return datos;
    }

    public static String generoDe(Libro libro) {
        return libro.getGenero() != null ? libro.getGenero() : SIN_GENERO;
    }
}
