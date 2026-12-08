package com.biblioteca.android.models;

import com.google.firebase.database.Exclude;

/**
 * Mismo modelo que en la app de escritorio.
 * El id es la clave del nodo en Firebase ("libro1", "libro2"...), por eso no se guarda como campo.
 */
public class Libro {
    private String id;
    private String titulo;
    private String autor;
    private String estado;
    private String genero;

    public Libro() {} // Necesario para Firebase

    public Libro(String id, String titulo, String autor, String estado, String genero) {
        this.id = id;
        this.titulo = titulo;
        this.autor = autor;
        this.estado = estado;
        this.genero = genero;
    }

    @Exclude
    public String getId() { return id; }
    @Exclude
    public void setId(String id) { this.id = id; }

    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }

    public String getAutor() { return autor; }
    public void setAutor(String autor) { this.autor = autor; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public String getGenero() { return genero; }
    public void setGenero(String genero) { this.genero = genero; }
}
