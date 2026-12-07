package com.biblioteca.services;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.database.DatabaseReference;
import com.google.firebase.database.FirebaseDatabase;

import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

public class FirebaseService {
	private static DatabaseReference database;

	/**
	 * La clave NO va dentro del programa: se lee de un archivo del PC.
	 * Se busca en este orden:
	 *   1. La ruta indicada en la variable de entorno BIBLIOTECA_FIREBASE_KEY
	 *   2. C:\Users\<tu usuario>\.biblioteca\serviceAccountKey.json
	 */
	public static Path rutaClave() {
		String env = System.getenv("BIBLIOTECA_FIREBASE_KEY");
		if (env != null && !env.isBlank()) {
			return Paths.get(env);
		}
		return Paths.get(System.getProperty("user.home"), ".biblioteca", "serviceAccountKey.json");
	}

	public static void init() throws Exception {
		Path ruta = rutaClave();
		if (!Files.exists(ruta)) {
			throw new FileNotFoundException(
				"No se encuentra la clave de Firebase en:\n" + ruta.toAbsolutePath());
		}

		try (InputStream serviceAccount = new FileInputStream(ruta.toFile())) {
			FirebaseOptions options = FirebaseOptions.builder()
					.setCredentials(GoogleCredentials.fromStream(serviceAccount))
					.setDatabaseUrl("https://biblioteca-personal-23e06-default-rtdb.firebaseio.com/")
					.build();

			FirebaseApp.initializeApp(options);
		}

		// Referencia a la bbdd
		database = FirebaseDatabase.getInstance().getReference();
		System.out.println("Firebase inicializado correctamente.");
	}

	public static DatabaseReference getDatabase() {
		return database;
	}
}
