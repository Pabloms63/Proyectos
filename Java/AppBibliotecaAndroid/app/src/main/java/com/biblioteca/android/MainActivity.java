package com.biblioteca.android;

import android.content.Intent;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.EditText;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.DividerItemDecoration;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.biblioteca.android.logica.BibliotecaLogica;
import com.biblioteca.android.models.Libro;
import com.google.android.material.floatingactionbutton.FloatingActionButton;
import com.google.android.material.tabs.TabLayout;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.database.DataSnapshot;
import com.google.firebase.database.DatabaseError;
import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.ValueEventListener;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** Versión Android de LibroController. */
public class MainActivity extends AppCompatActivity {

    private final List<Libro> libros = new ArrayList<>();
    private DatabaseReference ref;
    private ValueEventListener escucha;

    private EditText txtBuscar;
    private TabLayout tabGeneros;
    private TextView numLibrosPosesion;
    private TextView numLibrosPendiente;
    private TextView txtVacio;
    private LibroAdapter adaptador;

    private String generoSeleccionado = BibliotecaLogica.TODOS;
    private boolean reconstruyendoPestanas = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        txtBuscar = findViewById(R.id.txtBuscar);
        tabGeneros = findViewById(R.id.tabGeneros);
        numLibrosPosesion = findViewById(R.id.numLibrosPosesion);
        numLibrosPendiente = findViewById(R.id.numLibrosPendiente);
        txtVacio = findViewById(R.id.txtVacio);

        RecyclerView lista = findViewById(R.id.listaLibros);
        lista.setLayoutManager(new LinearLayoutManager(this));
        lista.addItemDecoration(new DividerItemDecoration(this, DividerItemDecoration.VERTICAL));
        adaptador = new LibroAdapter(this::abrirFormulario);
        lista.setAdapter(adaptador);

        findViewById(R.id.btnCerrarSesion).setOnClickListener(v -> confirmarCerrarSesion());

        FloatingActionButton btnAgregar = findViewById(R.id.btnAgregar);
        btnAgregar.setOnClickListener(v -> abrirFormulario(null));

        txtBuscar.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int a, int b, int c) {}
            @Override public void onTextChanged(CharSequence s, int a, int b, int c) {}
            @Override public void afterTextChanged(Editable s) { filtrarLista(); }
        });

        tabGeneros.addOnTabSelectedListener(new TabLayout.OnTabSelectedListener() {
            @Override
            public void onTabSelected(TabLayout.Tab tab) {
                if (reconstruyendoPestanas) return;
                generoSeleccionado = String.valueOf(tab.getText());
                filtrarLista();
            }
            @Override public void onTabUnselected(TabLayout.Tab tab) {}
            @Override public void onTabReselected(TabLayout.Tab tab) {}
        });

        cargarLibros();
    }

    // ---------- Carga de datos (igual que cargarLibros() en escritorio) ----------

    private void cargarLibros() {
        ref = BibliotecaApp.libros();
        ref.keepSynced(true);

        escucha = new ValueEventListener() {
            @Override
            public void onDataChange(@NonNull DataSnapshot snapshot) {
                libros.clear();
                for (DataSnapshot ds : snapshot.getChildren()) {
                    Libro libro = ds.getValue(Libro.class);
                    if (libro == null) continue;
                    libro.setId(ds.getKey());
                    if (libro.getGenero() == null) libro.setGenero(BibliotecaLogica.SIN_GENERO);
                    libros.add(libro);
                }

                int[] cuenta = BibliotecaLogica.contar(libros);
                numLibrosPosesion.setText("📗 En posesión: " + cuenta[0]);
                numLibrosPendiente.setText("📙 Pendientes: " + cuenta[1]);

                actualizarPestanasGeneros();
                filtrarLista();
            }

            @Override
            public void onCancelled(@NonNull DatabaseError error) {
                txtVacio.setVisibility(View.VISIBLE);
                txtVacio.setText("Error de Firebase: " + error.getMessage());
            }
        };
        ref.addValueEventListener(escucha);
    }

    private void actualizarPestanasGeneros() {
        reconstruyendoPestanas = true;
        tabGeneros.removeAllTabs();

        List<String> generos = BibliotecaLogica.generosPresentes(libros);
        if (!generos.contains(generoSeleccionado)) {
            generoSeleccionado = BibliotecaLogica.TODOS;
        }
        for (String g : generos) {
            TabLayout.Tab tab = tabGeneros.newTab().setText(g);
            tabGeneros.addTab(tab, g.equals(generoSeleccionado));
        }
        reconstruyendoPestanas = false;
    }

    private void filtrarLista() {
        List<Libro> filtrados = BibliotecaLogica.filtrar(
                libros, txtBuscar.getText().toString(), generoSeleccionado);
        adaptador.mostrar(filtrados);

        txtVacio.setText(R.string.sin_libros);
        txtVacio.setVisibility(filtrados.isEmpty() ? View.VISIBLE : View.GONE);
    }

    // ---------- Añadir / modificar / borrar ----------

    /** libro == null → añadir; si no → modificar o borrar ese libro. */
    private void abrirFormulario(Libro libro) {
        View vista = getLayoutInflater().inflate(R.layout.dialog_libro, null);
        EditText dlgTitulo = vista.findViewById(R.id.dlgTitulo);
        EditText dlgAutor = vista.findViewById(R.id.dlgAutor);
        Spinner dlgGenero = vista.findViewById(R.id.dlgGenero);
        Spinner dlgEstado = vista.findViewById(R.id.dlgEstado);

        dlgGenero.setAdapter(new ArrayAdapter<>(this,
                android.R.layout.simple_spinner_dropdown_item, BibliotecaLogica.GENEROS));
        dlgEstado.setAdapter(new ArrayAdapter<>(this,
                android.R.layout.simple_spinner_dropdown_item, BibliotecaLogica.ESTADOS));

        if (libro != null) {
            dlgTitulo.setText(libro.getTitulo());
            dlgAutor.setText(libro.getAutor());
            int g = BibliotecaLogica.GENEROS.indexOf(libro.getGenero());
            if (g >= 0) dlgGenero.setSelection(g);
            int e = BibliotecaLogica.ESTADOS.indexOf(libro.getEstado());
            if (e >= 0) dlgEstado.setSelection(e);
        }

        AlertDialog.Builder builder = new AlertDialog.Builder(this)
                .setTitle(libro == null ? R.string.anadir_libro : R.string.modificar_libro)
                .setView(vista)
                .setPositiveButton(R.string.guardar, null)
                .setNegativeButton(R.string.cancelar, null);
        if (libro != null) {
            builder.setNeutralButton(R.string.borrar, (d, w) -> confirmarBorrado(libro));
        }

        AlertDialog dialogo = builder.create();
        dialogo.setOnShowListener(d -> dialogo.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v -> {
            String titulo = dlgTitulo.getText().toString().trim();
            String autor = dlgAutor.getText().toString().trim();
            if (titulo.isEmpty() || autor.isEmpty()) {
                Toast.makeText(this, "Debe completar título y autor", Toast.LENGTH_SHORT).show();
                return; // el diálogo sigue abierto
            }

            Map<String, Object> datos = BibliotecaLogica.aMapa(titulo, autor,
                    (String) dlgEstado.getSelectedItem(), (String) dlgGenero.getSelectedItem());

            if (libro == null) {
                agregarLibro(datos);
            } else {
                ref.child(libro.getId()).updateChildren(datos);
            }
            dialogo.dismiss();
        }));
        dialogo.show();
    }

    private void agregarLibro(Map<String, Object> datos) {
        List<String> claves = new ArrayList<>();
        for (Libro l : libros) claves.add(l.getId());
        String id = BibliotecaLogica.siguienteId(claves);
        ref.child(id).setValue(datos);
    }

    private void confirmarBorrado(Libro libro) {
        new AlertDialog.Builder(this)
                .setTitle("Eliminar libro")
                .setMessage("¿Está seguro que desea borrar el libro \"" + libro.getTitulo() + "\"?")
                .setPositiveButton("Sí", (d, w) -> ref.child(libro.getId()).removeValue())
                .setNegativeButton("No", null)
                .show();
    }

    // ---------- Cerrar sesión ----------

    private void confirmarCerrarSesion() {
        new AlertDialog.Builder(this)
                .setTitle(R.string.cerrar_sesion)
                .setMessage("¿Quieres cerrar la sesión?")
                .setPositiveButton("Sí", (d, w) -> {
                    FirebaseAuth.getInstance().signOut();
                    startActivity(new Intent(this, LoginActivity.class));
                    finish();
                })
                .setNegativeButton("No", null)
                .show();
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (ref != null && escucha != null) ref.removeEventListener(escucha);
    }
}
