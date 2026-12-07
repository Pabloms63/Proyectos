package arbolGenealogico;

import java.util.ArrayList;
import java.util.Scanner;

public class ArbolGenalogico {
    ArrayList<Persona> personas = new ArrayList<>();

    public static void main(String[] args) {
        ArbolGenalogico arbol = new ArbolGenalogico();
        Scanner sc = new Scanner(System.in);

        // Crear personas
        Persona p1 = new Persona("Gustavo Marcos");
        Persona p2 = new Persona("Irene Marcos", null, new Persona[]{new Persona("Alex")});

        Persona p3 = new Persona("Fausto Marcos", "Mercedes Martinez", new Persona[]{p1, p2});

        
        arbol.registrarPersonas(p3);

        System.out.println("¡Bienvenido a tu árbol genealógico!");

        int num;
        boolean condicional = true;

        do {
            System.out.println("\nÁrbol genealógico:\n");

            for (Persona persona : arbol.personas) {
                // Solo imprimir si la persona es un ancestro (no un descendiente listado antes)
                if (arbol.esRaiz(persona)) {
                    System.out.println(persona);
                }
            }

            System.out.println("\n1. Añadir pareja.");
            System.out.println("2. Añadir hijo");
            System.out.println("3. Salir.\n");

            System.out.println("Introduzca un número del 1 al 3\n");
            num = sc.nextInt();
            sc.nextLine();

            switch (num) {
                case 1:
                    arbol.añadirPareja();
                    break;
                case 2:
                    arbol.añadirHijo();
                    break;
                case 3:
                    System.out.println("- Hasta la próxima\n");
                    condicional = false;
                    break;
                default:
                    System.out.println("Debe introducir un número del 1 al 3");
                    break;
            }
        } while (condicional);
    }

    public void añadirPareja() {
        Scanner sc = new Scanner(System.in);
        System.out.println("\n¿A quién le añades una pareja?");
        String nombre = sc.nextLine();

        Persona personaEncontrada = null;
        for (Persona persona : personas) {
            if (persona.getNombre().equalsIgnoreCase(nombre)) {
                personaEncontrada = persona;
                break;
            }
        }

        if (personaEncontrada != null) {
            System.out.println("Introduzca el nombre de la pareja a añadir:");
            String pareja = sc.nextLine();
            personaEncontrada.setPareja(pareja);
            System.out.println("Pareja añadida con éxito.");
        } else {
            System.out.println("Introduzca una persona existente.");
        }
    }

    public void añadirHijo() {
        Scanner sc = new Scanner(System.in);
        System.out.println("\n¿A quién le añades un hijo/a? (Introduzca padre/madre)");
        String nombre = sc.nextLine();

        Persona personaEncontrada = null;
        for (Persona persona : personas) {
            if (persona.getNombre().equalsIgnoreCase(nombre)) {
                personaEncontrada = persona;
                break;
            }
        }

        if (personaEncontrada != null) {
            System.out.println("Introduzca el nombre del hijo a añadir:");
            String hijoStr = sc.nextLine();
            Persona hijo = new Persona(hijoStr);

            if (personaEncontrada.getHijos() == null) {
                personaEncontrada.setHijos(new Persona[]{hijo});
            } else {
                Persona[] hijosActuales = personaEncontrada.getHijos();
                Persona[] hijosNuevos = new Persona[hijosActuales.length + 1];
                System.arraycopy(hijosActuales, 0, hijosNuevos, 0, hijosActuales.length);
                hijosNuevos[hijosNuevos.length - 1] = hijo;
                personaEncontrada.setHijos(hijosNuevos);
            }
            System.out.println("Hijo añadido con éxito");

        } else {
            System.out.println("Introduzca una persona existente.");
        }
    }
    
    private void registrarPersonas(Persona persona) {
        if (persona == null) return;

        // Verificar si ya está en la lista para evitar duplicados
        if (!personas.contains(persona)) {
            personas.add(persona);
        }

        // Si tiene hijos, registrarlos también
        if (persona.getHijos() != null) {
            for (Persona hijo : persona.getHijos()) {
                registrarPersonas(hijo);
            }
        }
    }
    
    private boolean esRaiz(Persona persona) {
        for (Persona posiblePadre : personas) {
            if (posiblePadre.getHijos() != null) {
                for (Persona hijo : posiblePadre.getHijos()) {
                    if (hijo == persona) {
                        return false; // No es raíz porque es un hijo de alguien más
                    }
                }
            }
        }
        return true; // Si nadie la tiene como hijo, es raíz
    }

}
