package cl.esports.arena.api;

import cl.esports.arena.model.Usuario;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.security.Principal;
import java.util.Base64;
import java.io.*;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;

@RestController @RequestMapping("/api")
public class PerfilController {
    private final Perfiles perfiles;
    public PerfilController(Perfiles perfiles) { this.perfiles = perfiles; }
    public record Perfil(String apodo, String avatar, boolean sancionado) {}
    public record Cambios(String apodo, String avatar) {}
    public record Integrante(String apodo, String avatar) {}
    private Perfil vista(Usuario u) { return new Perfil(u.apodo, u.avatar, perfiles.sancionado(u)); }

    @GetMapping("/perfil")
    public Perfil perfil(Principal sesion) { return vista(perfiles.titular(sesion.getName())); }

    @GetMapping("/integrantes/{apodo}")
    public Integrante buscar(@PathVariable String apodo) {
        var u = perfiles.integrante(apodo);
        return new Integrante(u.apodo, u.avatar);
    }

    @PutMapping("/perfil") @Transactional
    public Perfil guardar(Principal sesion, @RequestBody Cambios cambios) {
        perfiles.bloquearCambios();
        var u = perfiles.titular(sesion.getName());
        perfiles.cambiarApodo(u, cambios.apodo());
        if (cambios.avatar() != null)
            u.avatar = cambios.avatar().isEmpty() ? null : validarImagen(cambios.avatar());
        return vista(u);
    }

    private String validarImagen(String valor) {
        String prefijo = "data:image/jpeg;base64,";
        var error = new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selecciona una foto JPEG de hasta 256 × 256 píxeles.");
        if (!valor.startsWith(prefijo) || valor.length() > 120000) throw error;
        try (var entrada = ImageIO.createImageInputStream(new ByteArrayInputStream(
                Base64.getDecoder().decode(valor.substring(prefijo.length()))))) {
            var lectores = ImageIO.getImageReaders(entrada);
            if (!lectores.hasNext()) throw error;
            var lector = lectores.next();
            try {
                lector.setInput(entrada);
                if (!"JPEG".equalsIgnoreCase(lector.getFormatName()) || lector.getWidth(0)>256 || lector.getHeight(0)>256) throw error;
                BufferedImage imagen = lector.read(0);
                var salida = new ByteArrayOutputStream();
                ImageIO.write(imagen, "jpeg", salida);
                return prefijo + Base64.getEncoder().encodeToString(salida.toByteArray());
            } finally { lector.dispose(); }
        } catch (IOException | IllegalArgumentException e) { throw error; }
    }
}
