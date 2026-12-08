package com.biblioteca.android;

import android.app.Application;

import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;

public class BibliotecaApp extends Application {

    /** La misma base de datos que usa la app de escritorio. Cámbiala por la tuya si usas otra. */
    public static final String DATABASE_URL =
            "https://biblioteca-personal-23e06-default-rtdb.firebaseio.com/";

    @Override
    public void onCreate() {
        super.onCreate();
        // Caché local en el móvil: los libros salen al instante y la app funciona sin conexión
        FirebaseDatabase.getInstance(DATABASE_URL).setPersistenceEnabled(true);
    }

    public static DatabaseReference libros() {
        return FirebaseDatabase.getInstance(DATABASE_URL).getReference("libros");
    }
}
