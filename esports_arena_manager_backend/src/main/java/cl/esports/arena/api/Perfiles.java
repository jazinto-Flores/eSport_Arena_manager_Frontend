package cl.esports.arena.api;

import cl.esports.arena.model.*;
import cl.esports.arena.repo.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;

@Service
public class Perfiles {
    private final UsuarioRepository usuarios;
    private final SancionRepository sanciones;
    private final JdbcTemplate db;
    public Perfiles(UsuarioRepository usuarios, SancionRepository sanciones, JdbcTemplate db) {
        this.usuarios = usuarios;
        this.sanciones = sanciones;
        this.db = db;
    }
    // El apodo también identifica registros anteriores de integrantes y sanciones.
    // Serializar sus escrituras evita perder esas referencias durante un cambio de apodo.
    public void bloquearCambios() { db.execute("select pg_advisory_xact_lock(7246183)"); }
    public Usuario titular(String email) {
        return usuarios.findByEmailIgnoreCase(email).orElseThrow();
    }
    public Usuario integrante(String apodo) {
        return usuarios.findByApodoIgnoreCase(apodo == null ? "" : apodo.trim()).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "No existe un usuario con ese apodo: " + apodo));
    }
    public boolean sancionado(Usuario u) {
        return u.apodo != null && sanciones.existsByApodoIgnoreCaseAndActivaTrue(u.apodo);
    }
    public void habilitado(Usuario u) {
        if (sancionado(u)) throw new ResponseStatusException(HttpStatus.FORBIDDEN,
            "La cuenta " + u.apodo + " tiene una sanción activa y no puede participar.");
    }
    public void validarPlantilla(Equipo equipo) {
        for (var miembro : equipo.integrantes) {
            var usuario = integrante(miembro.apodo);
            habilitado(usuario);
            miembro.apodo = usuario.apodo;
        }
    }
    public void mostrarAvatares(List<Equipo> equipos) {
        var cache = new HashMap<String,Optional<Usuario>>();
        for (var equipo : equipos) for (var miembro : equipo.integrantes) {
            var jugador = cache.computeIfAbsent(miembro.apodo, usuarios::findByApodoIgnoreCase);
            miembro.avatar = jugador.map(u -> u.avatar).orElse(null);
        }
    }
    public void cambiarApodo(Usuario usuario, String valor) {
        String nuevo = valor == null ? "" : valor.trim();
        if (!nuevo.matches("[\\p{L}0-9_.-]{3,20}")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
            "Usa de 3 a 20 letras, números, puntos, guiones o guiones bajos.");
        String anterior = usuario.apodo;
        if (nuevo.equals(anterior)) return;
        if (usuarios.findByApodoIgnoreCase(nuevo).filter(u -> !u.id.equals(usuario.id)).isPresent()
                || ("ToxicRage".equalsIgnoreCase(nuevo) && !"ToxicRage".equalsIgnoreCase(anterior))
                || (!nuevo.equalsIgnoreCase(anterior) && sanciones.existsByApodoIgnoreCaseAndActivaTrue(nuevo)))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ese apodo no está disponible.");
        if (anterior != null) {
            db.update("update equipo_integrantes set apodo=? where lower(apodo)=lower(?)", nuevo, anterior);
            db.update("update sanciones set apodo=? where lower(apodo)=lower(?)", nuevo, anterior);
        }
        usuario.apodo = nuevo;
    }
}
