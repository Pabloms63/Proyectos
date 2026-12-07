package arbolGenealogico;

public class Persona {

    private String nombre;
    private String pareja;
    private Persona[] hijos;

    public Persona(String nombre) {
        this.nombre = nombre;
    }

    public Persona(String nombre, String pareja) {
        this.nombre = nombre;
        this.pareja = pareja;
    }

    public Persona(String nombre, String pareja, Persona[] hijos) {
        this.nombre = nombre;
        this.pareja = pareja;
        this.hijos = hijos;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getPareja() {
        return pareja;
    }

    public void setPareja(String pareja) {
        this.pareja = pareja;
    }

    public Persona[] getHijos() {
        return hijos;
    }

    public void setHijos(Persona[] hijos) {
        this.hijos = hijos;
    }

    @Override
    public String toString() {
        return toString(0);
    }

    public String toString(int nivel) {
        StringBuilder sb = new StringBuilder();

        // Indentación para mostrar niveles
        String indent = "   ".repeat(nivel);
        sb.append(nombre).append(" ❤ ")
                .append((pareja != null) ? pareja : "Sin pareja").append("\n");

        // Si tiene hijos, los mostramos recursivamente
        if (hijos != null && hijos.length > 0) {
            for (Persona hijo : hijos) {
                sb.append(indent).append("   -> ").append(hijo.toString(nivel + 1));
            }
        } else {
            sb.append(indent).append("   -> Sin hijos\n");
        }

        return sb.toString();
    }
}
