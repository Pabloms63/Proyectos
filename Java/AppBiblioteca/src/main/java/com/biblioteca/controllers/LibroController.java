package com.biblioteca.controllers;

import com.biblioteca.models.Libro;
import com.biblioteca.services.FirebaseService;
import com.google.firebase.database.*;

import javafx.application.Platform;
import javafx.collections.FXCollections;
import javafx.collections.ObservableList;
import javafx.fxml.FXML;
import javafx.scene.control.*;
import javafx.scene.control.Alert.AlertType;

import java.util.HashSet;
import java.util.Map;
import java.util.Set;

public class LibroController {

	@FXML
	private Label numLibrosPosesion;
	@FXML
	private Label numLibrosPendiente;
    @FXML
    private ListView<Libro> listaLibros;
    @FXML
    private TextField txtBuscar;
    @FXML
    private TabPane tabGeneros;
    @FXML
    private TextField txtTitulo;
    @FXML
    private TextField txtAutor;
    @FXML
    private ComboBox<String> comboGenero;
    @FXML
    private ComboBox<String> comboEstado;
    
    private ObservableList<Libro> libros = FXCollections.observableArrayList();
    
    // 🔍 VARIABLE CLAVE: Guardamos el libro seleccionado aquí para liberar la interfaz
    private Libro libroSeleccionadoActualmente = null;

    @FXML
    public void initialize() {
    	System.out.println("LibroController inicializado");
        listaLibros.setItems(libros);
        
        listaLibros.setCellFactory(lv -> new ListCell<Libro>() {
            @Override
            protected void updateItem(Libro libro, boolean empty) {
                super.updateItem(libro, empty);

                if (empty || libro == null) {
                    setText(null);
                    setStyle("");
                } else {
                    setText(libro.getTitulo() + " - " + libro.getAutor() + " [" + libro.getEstado() + "]");

                    if ("En posesión".equals(libro.getEstado())) {
                        setStyle("-fx-text-fill: green;");
                    } else {
                        setStyle("-fx-text-fill: orange;");
                    }
                }
            }
        });
        
        numLibrosPosesion.setStyle("-fx-text-fill: green; -fx-font-weight: bold;");
        numLibrosPendiente.setStyle("-fx-text-fill: orange; -fx-font-weight: bold;");

        comboGenero.setItems(FXCollections.observableArrayList("USA", "Francés", "Grecolatino", "Esp. clásicos", "Asia", "Nordico", "Centroeuropeo", "Britanico", 
        		"Ruso", "Esp. actual", "Sudamericano", "Italiano", "África"));
        comboGenero.getSelectionModel().selectFirst();
        
        comboEstado.setItems(FXCollections.observableArrayList("En posesión", "Pendiente"));
        comboEstado.getSelectionModel().selectFirst();

        // 🔄 DETECTOR DE SELECCIÓN REPARADO: 
        // Solo pasa los datos al formulario una vez y no bloquea los TextFields.
        listaLibros.getSelectionModel().selectedItemProperty().addListener((obs, oldSeleccion, nuevaSeleccion) -> {
            if (nuevaSeleccion != null) {
                // Guardamos la referencia en nuestra variable independiente
                libroSeleccionadoActualmente = nuevaSeleccion;
                
                // Rellenamos el formulario
                txtTitulo.setText(nuevaSeleccion.getTitulo());
                txtAutor.setText(nuevaSeleccion.getAutor());
                comboGenero.getSelectionModel().select(nuevaSeleccion.getGenero());
                comboEstado.getSelectionModel().select(nuevaSeleccion.getEstado());
            }
        });

        cargarLibros();

        Platform.runLater(() -> {
            actualizarPestañasGeneros();
            filtrarLista();
        });
        
        tabGeneros.getSelectionModel().selectedItemProperty().addListener((obs, oldTab, newTab) -> filtrarLista());
        txtBuscar.textProperty().addListener((obs, oldVal, newVal) -> filtrarLista());
    }

    private void cargarLibros() {
        DatabaseReference ref = FirebaseService.getDatabase().child("libros");

        ref.addValueEventListener(new ValueEventListener() {
            @Override
            public void onDataChange(DataSnapshot snapshot) {

            	Platform.runLater(() -> {
            	    libros.clear();

            	    for (DataSnapshot ds : snapshot.getChildren()) {
            	        @SuppressWarnings("unchecked")
            	        java.util.Map<String, Object> map = (java.util.Map<String, Object>) ds.getValue();

            	        String id = ds.getKey();
            	        String titulo = (String) map.get("titulo");
            	        String autor = (String) map.get("autor");
            	        String estado = (String) map.get("estado");
            	        String genero = map.get("genero") != null ? (String) map.get("genero") : "Sin género";

            	        libros.add(new Libro(id, titulo, autor, estado, genero));
            	    }

            	    int enPosesion = 0;
            	    int pendientes = 0;
            	    
            	    for(DataSnapshot ds : snapshot.getChildren()) {
            	    	@SuppressWarnings("unchecked")
						Map<String, Object> map = (Map<String, Object>) ds.getValue();
            	    	String estado = (String) map.get("estado");
            	    	
            	    	if ("En posesión".equals(estado)) {
            	    		enPosesion++;
            	    	} else if ("Pendiente".equals(estado)) {
            	    		pendientes++;
            	    	}
            	    }
            	    
            	    numLibrosPosesion.setText("📗 En posesión: " + enPosesion);
            	    numLibrosPendiente.setText("📙 Pendientes: " + pendientes);

            	    actualizarPestañasGeneros();
            	    filtrarLista();
            	});
            }

            @Override
            public void onCancelled(DatabaseError error) {
                System.out.println("ERROR FIREBASE: " + error.getMessage());
            }
        });
    }

    private void actualizarPestañasGeneros() {
        Tab tabPrevia = tabGeneros.getSelectionModel().getSelectedItem();
        String nombreTabPrevia = (tabPrevia != null) ? tabPrevia.getText() : "Todos";

        tabGeneros.getTabs().clear();

        Tab todosTab = new Tab("Todos");
        todosTab.setClosable(false);
        tabGeneros.getTabs().add(todosTab);

        Set<String> generos = new HashSet<>();
        for (Libro libro : libros) {
            String genero = libro.getGenero() != null ? libro.getGenero() : "Sin género";
            generos.add(genero);
        }

        for (String g : generos) {
            Tab tab = new Tab(g);
            tab.setClosable(false);
            tabGeneros.getTabs().add(tab);
        }

        boolean restaurada = false;
        for (Tab t : tabGeneros.getTabs()) {
            if (t.getText().equals(nombreTabPrevia)) {
                tabGeneros.getSelectionModel().select(t);
                restaurada = true;
                break;
            }
        }
        if (!restaurada && !tabGeneros.getTabs().isEmpty()) {
            tabGeneros.getSelectionModel().selectFirst();
        }
    }

    private void filtrarLista() {
        String filtroTexto = txtBuscar.getText().toLowerCase();
        Tab tabSeleccionada = tabGeneros.getSelectionModel().getSelectedItem();

        if (tabSeleccionada == null && !tabGeneros.getTabs().isEmpty()) {
            tabGeneros.getSelectionModel().selectFirst();
            tabSeleccionada = tabGeneros.getSelectionModel().getSelectedItem();
        }

        if (tabSeleccionada == null) return;

        String filtroGenero = tabSeleccionada.getText();
        ObservableList<Libro> filtrados = FXCollections.observableArrayList();

        for (Libro libro : libros) {
            boolean coincideTexto = libro.getTitulo().toLowerCase().contains(filtroTexto)
                    || libro.getAutor().toLowerCase().contains(filtroTexto);

            boolean coincideGenero = filtroGenero.equals("Todos")
                    || libro.getGenero().equalsIgnoreCase(filtroGenero);

            if (coincideTexto && coincideGenero) {
                filtrados.add(libro);
            }
        }

        listaLibros.setItems(filtrados);
    }

    @FXML
    private void handleAgregar() {
        String titulo = txtTitulo.getText().trim();
        String autor = txtAutor.getText().trim();
        String genero = comboGenero.getSelectionModel().getSelectedItem();
        String estado = comboEstado.getSelectionModel().getSelectedItem();

        if (titulo.isEmpty() || autor.isEmpty()) {
            Alert alert = new Alert(Alert.AlertType.WARNING, "Debe completar título y autor");
            alert.show();
            return;
        }

        Libro libro = new Libro(null, titulo, autor, estado, (genero == null || genero.isEmpty()) ? "Sin género" : genero);
        agregarLibro(libro);
        limpiarFormulario();
    }

    // 🌟 NUEVA FUNCIÓN MODIFICAR (INMUNE AL BLOQUEO DE INTERFAZ)
    @FXML
    private void handleModificar() {
        // 1. Usamos la variable global guardada para saber qué libro se clickeó originalmente
        if (libroSeleccionadoActualmente == null) {
            Alert alert = new Alert(Alert.AlertType.WARNING, "Por favor, seleccione primero un libro de la lista.");
            alert.show();
            return;
        }

        // 2. Capturar los nuevos datos (ahora sí te dejará escribir e interactuar con los combos)
        String nuevoTitulo = txtTitulo.getText().trim();
        String nuevoAutor = txtAutor.getText().trim();
        String nuevoGenero = comboGenero.getSelectionModel().getSelectedItem();
        String nuevoEstado = comboEstado.getSelectionModel().getSelectedItem();

        if (nuevoTitulo.isEmpty() || nuevoAutor.isEmpty()) {
            Alert alert = new Alert(Alert.AlertType.WARNING, "El título y el autor no pueden estar vacíos.");
            alert.show();
            return;
        }
        
        String generoFinal = (nuevoGenero == null || nuevoGenero.isEmpty()) ? "Sin género" : nuevoGenero;

        // 3. Crear el Mapa con los cambios para Firebase
        java.util.Map<String, Object> datosActualizados = new java.util.HashMap<>();
        datosActualizados.put("titulo", nuevoTitulo);
        datosActualizados.put("autor", nuevoAutor);
        datosActualizados.put("estado", nuevoEstado); // Cambia de Pendiente a En posesión de forma reactiva
        datosActualizados.put("genero", generoFinal);

        // 4. Enviar actualización por ID a Firebase
        DatabaseReference ref = FirebaseService.getDatabase().child("libros").child(libroSeleccionadoActualmente.getId());
        ref.updateChildrenAsync(datosActualizados);

        // 5. Limpiar y resetear variables
        limpiarFormulario();
        System.out.println("Modificación guardada exitosamente.");
    }
    
    @FXML
    private void handleBorrar() {
    	if (libroSeleccionadoActualmente == null) {
			Alert alert = new Alert(
				Alert.AlertType.WARNING,
				"Por favor, seleccione primero un libro de la lista."
			);
			alert.show();
			return;
    	}
    	
    	//Confirmación antes de borrar
    	Alert confirmacion = new Alert(
    		Alert.AlertType.CONFIRMATION,
    		"¿Está seguro que desea borrar el libro \""
    		+ libroSeleccionadoActualmente.getTitulo()
    		+ "\"?",
    		ButtonType.YES,
    		ButtonType.NO
    	);
    	
    	confirmacion.setTitle("Confirmar eleminación");
    	confirmacion.setHeaderText("Eliminar libro");
    	
    	confirmacion.showAndWait().ifPresent(respuesta -> {
    		if (respuesta == ButtonType.YES) {
    			String id = libroSeleccionadoActualmente.getId();
    			
    			DatabaseReference ref = FirebaseService.getDatabase()
    				.child("libros")
    				.child(id);
    			
    			ref.removeValueAsync();
    			limpiarFormulario();
    			System.out.println("Libro elimnado: " + id);
    		}
    	});
    }

    private void limpiarFormulario() {
        txtTitulo.clear();
        txtAutor.clear();
        comboGenero.getSelectionModel().selectFirst();
        comboEstado.getSelectionModel().selectFirst();
        
        // Desvinculamos las selecciones para que la pantalla respire limpia
        listaLibros.getSelectionModel().clearSelection(); 
        libroSeleccionadoActualmente = null; 
    }

    private void agregarLibro(Libro libro) {
        DatabaseReference ref = FirebaseService.getDatabase().child("libros");

        ref.addListenerForSingleValueEvent(new ValueEventListener() {
            @Override
            public void onDataChange(DataSnapshot snapshot) {
                int max = 0;
                for (DataSnapshot ds : snapshot.getChildren()) {
                    String key = ds.getKey();
                    if (key != null && key.startsWith("libro")) {
                        try {
                            int num = Integer.parseInt(key.substring(5));
                            if (num > max) max = num;
                        } catch (NumberFormatException ignored) {}
                    }
                }

                int siguiente = max + 1;
                String id = "libro" + siguiente;
                libro.setId(id);
                ref.child(id).setValueAsync(libro);
            }

            @Override
            public void onCancelled(DatabaseError error) {
                System.out.println("Error al agregar libro: " + error.getMessage());
            }
        });
    }
}