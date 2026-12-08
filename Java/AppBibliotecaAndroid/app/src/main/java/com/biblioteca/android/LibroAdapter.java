package com.biblioteca.android;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.RecyclerView;

import com.biblioteca.android.logica.BibliotecaLogica;
import com.biblioteca.android.models.Libro;

import java.util.ArrayList;
import java.util.List;

/** Equivale al setCellFactory de escritorio: verde si está en posesión, naranja si está pendiente. */
public class LibroAdapter extends RecyclerView.Adapter<LibroAdapter.Fila> {

    public interface AlPulsar {
        void libroPulsado(Libro libro);
    }

    private final List<Libro> libros = new ArrayList<>();
    private final AlPulsar alPulsar;

    public LibroAdapter(AlPulsar alPulsar) {
        this.alPulsar = alPulsar;
    }

    public void mostrar(List<Libro> nuevos) {
        libros.clear();
        libros.addAll(nuevos);
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public Fila onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View v = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_libro, parent, false);
        return new Fila(v);
    }

    @Override
    public void onBindViewHolder(@NonNull Fila fila, int position) {
        Libro libro = libros.get(position);
        fila.titulo.setText(libro.getTitulo());
        fila.detalle.setText(libro.getAutor() + " · " + libro.getEstado());

        int color = BibliotecaLogica.EN_POSESION.equals(libro.getEstado())
                ? R.color.en_posesion : R.color.pendiente;
        fila.titulo.setTextColor(ContextCompat.getColor(fila.itemView.getContext(), color));

        fila.itemView.setOnClickListener(v -> alPulsar.libroPulsado(libro));
    }

    @Override
    public int getItemCount() {
        return libros.size();
    }

    static class Fila extends RecyclerView.ViewHolder {
        final TextView titulo;
        final TextView detalle;

        Fila(View v) {
            super(v);
            titulo = v.findViewById(R.id.txtTitulo);
            detalle = v.findViewById(R.id.txtDetalle);
        }
    }
}
