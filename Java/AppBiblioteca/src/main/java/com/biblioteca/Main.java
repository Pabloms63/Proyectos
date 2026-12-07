package com.biblioteca;

import com.biblioteca.services.FirebaseService;
import javafx.application.Application;
import javafx.fxml.FXMLLoader;
import javafx.scene.Parent;
import javafx.scene.Scene;
import javafx.stage.Stage;

public class Main extends Application {

	@Override
	public void start(Stage stage) {
	    try {
	        FirebaseService.init();
	    } catch (Exception e) {
	        e.printStackTrace();
	        javafx.scene.control.Alert alerta = new javafx.scene.control.Alert(
	                javafx.scene.control.Alert.AlertType.ERROR,
	                e.getMessage() + "\n\nCopia ahí tu archivo serviceAccountKey.json y vuelve a abrir la aplicación.");
	        alerta.setTitle("Biblioteca");
	        alerta.setHeaderText("No se pudo conectar con Firebase");
	        alerta.showAndWait();
	        javafx.application.Platform.exit();
	        return;
	    }

	    try {

	        FXMLLoader fxmlLoader = new FXMLLoader(getClass().getResource("/fxml/libros.fxml"));
	        Parent root = fxmlLoader.load();
	        Scene scene = new Scene(root, 875, 500);
	        stage.setTitle("Biblioteca");
	        stage.setScene(scene);
	        stage.show();

	    } catch (Exception e) {
	        e.printStackTrace();
	    }
	}

    public static void main(String[] args) {
        launch();
    }
}