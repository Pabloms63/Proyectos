package com.biblioteca.android;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ProgressBar;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.google.firebase.auth.FirebaseAuth;

/**
 * En el móvil no se puede usar la clave de administrador (cualquiera podría sacarla del APK),
 * así que se entra con un usuario de Firebase Authentication.
 */
public class LoginActivity extends AppCompatActivity {

    private FirebaseAuth auth;
    private EditText txtEmail;
    private EditText txtPassword;
    private Button btnEntrar;
    private ProgressBar progreso;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        auth = FirebaseAuth.getInstance();

        // Si ya había iniciado sesión antes, directo a la biblioteca
        if (auth.getCurrentUser() != null) {
            abrirBiblioteca();
            return;
        }

        setContentView(R.layout.activity_login);
        txtEmail = findViewById(R.id.txtEmail);
        txtPassword = findViewById(R.id.txtPassword);
        btnEntrar = findViewById(R.id.btnEntrar);
        progreso = findViewById(R.id.progreso);

        btnEntrar.setOnClickListener(v -> entrar());
    }

    private void entrar() {
        String email = txtEmail.getText().toString().trim();
        String password = txtPassword.getText().toString();

        if (email.isEmpty() || password.isEmpty()) {
            Toast.makeText(this, "Escribe el correo y la contraseña", Toast.LENGTH_SHORT).show();
            return;
        }

        cargando(true);
        auth.signInWithEmailAndPassword(email, password)
                .addOnSuccessListener(r -> abrirBiblioteca())
                .addOnFailureListener(e -> {
                    cargando(false);
                    Toast.makeText(this, "No se pudo entrar: " + e.getMessage(), Toast.LENGTH_LONG).show();
                });
    }

    private void cargando(boolean si) {
        progreso.setVisibility(si ? View.VISIBLE : View.GONE);
        btnEntrar.setEnabled(!si);
    }

    private void abrirBiblioteca() {
        startActivity(new Intent(this, MainActivity.class));
        finish();
    }
}
