package cl.esports.arena.config;

import cl.esports.arena.api.Perfiles;
import cl.esports.arena.model.*;
import cl.esports.arena.repo.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class JugadorDemo implements CommandLineRunner {
    private final UsuarioRepository usuarios;
    private final SancionRepository sanciones;
    private final PasswordEncoder encoder;
    private final Perfiles perfiles;
    private final String email, password;
    public JugadorDemo(UsuarioRepository usuarios, SancionRepository sanciones, PasswordEncoder encoder, Perfiles perfiles,
            @Value("${SEED_TOXICRAGE_EMAIL:}") String email, @Value("${SEED_TOXICRAGE_PASSWORD:}") String password) {
        this.usuarios = usuarios; this.sanciones = sanciones; this.encoder = encoder; this.perfiles = perfiles;
        this.email = email.trim().toLowerCase(java.util.Locale.ROOT); this.password = password;
    }
    @Override @Transactional
    public void run(String... args) {
        if (email.isEmpty() && password.isEmpty()) return;
        if (!email.matches("[^@\\s]+@[^@\\s]+\\.[^@\\s]+") || password.length() < 12)
            throw new IllegalStateException("Configura el correo y una clave de al menos 12 caracteres para ToxicRage.");
        perfiles.bloquearCambios();
        var existente = usuarios.findByEmailIgnoreCase(email);
        if (existente.isPresent()) {
            if (!Boolean.TRUE.equals(existente.get().demoToxicRage))
                throw new IllegalStateException("El correo de ToxicRage pertenece a otra cuenta.");
            return;
        }
        if (usuarios.findByApodoIgnoreCase("ToxicRage").isPresent())
            throw new IllegalStateException("El apodo ToxicRage ya está asignado.");
        var u = new Usuario();
        u.nombre = "ToxicRage"; u.apodo = "ToxicRage"; u.email = email; u.rol = "JUGADOR";
        u.demoToxicRage = true; u.passwordHash = encoder.encode(password);
        usuarios.save(u);
        if (!sanciones.existsByApodoIgnoreCaseAndActivaTrue(u.apodo)) {
            var sancion = new Sancion();
            sancion.apodo = u.apodo; sancion.motivo = "Sanción de prueba"; sancion.activa = true;
            sanciones.save(sancion);
        }
    }
}
