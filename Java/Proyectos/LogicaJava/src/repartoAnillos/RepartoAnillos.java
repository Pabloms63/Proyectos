package repartoAnillos;

import java.util.ArrayList;
import java.util.Scanner;

public class RepartoAnillos {
	ArrayList<Integer> primos = new ArrayList<Integer>();
	int restoTotal;
	
	public static void main(String[] args) {
		RepartoAnillos ra = new RepartoAnillos();
		int numeroHombre;
		int numeroSauron;
		int numeroElfo;
		
		Scanner sc = new Scanner(System.in);
		System.out.println("Teniendo en cuenta que:");
		System.out.println("* 1. Los Elfos recibirán un número impar.");
		System.out.println("* 2. Los Enanos un número primo.");
		System.out.println("* 3. Los Hombres un número par.");
		System.out.println("* 4. Sauron siempre uno.");
		System.out.println("\n - Introduzca el número de anillos a distribuir (mayor de 25):");
		int numeroAnillos = sc.nextInt();
		
		boolean condicion = true;
		
		do {
			if(numeroAnillos > 25) {
				ra.obtenerPrimos(numeroAnillos);
				
				int primoMayor = ra.primos.get(ra.primos.size()-1);
				System.out.println(primoMayor);
				int resto = numeroAnillos - primoMayor;
				System.out.println(resto);
				
				if(resto%2 == 0) {
					numeroHombre = resto - 10;
					numeroElfo = 9;
					numeroSauron = 1;
				}else {
					numeroElfo = resto - 11;
					numeroHombre = 10;
					numeroSauron = 1;
				}
				
				System.out.println("Elfos: " + numeroElfo);
				System.out.println("Enanos: " + primoMayor);
				System.out.println("Hombres: " + numeroHombre);
				System.out.println("Sauron: " + numeroSauron);
				
				condicion = false;
				
			}else {
				System.out.println("El número debe ser mayor de 25");
				break;
			}
			
		} while (condicion);

	}
	
	public void obtenerPrimos(int numeroAnillos) {
		//Obtenemos todos los primos hasta la mitad del numero de anillos.
		for(int num = 2; num < numeroAnillos/2; num++) {
			boolean esPrimo = true;
			for(int a = 2; a*a <= num; a++) {
				if (num % a == 0) { // Si es divisible por i, no es primo
		            esPrimo = false;
		            break; // No es necesario seguir revisando
		        }
			}
			if(esPrimo) {
				primos.add(num);
			}
		}
	}
}
