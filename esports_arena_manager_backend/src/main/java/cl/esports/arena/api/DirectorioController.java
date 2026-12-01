package cl.esports.arena.api;

import cl.esports.arena.repo.UsuarioRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
public class DirectorioController {
    private final UsuarioRepository usuarios;

    public DirectorioController(UsuarioRepository usuarios) {
        this.usuarios = usuarios;
    }

    @GetMapping("/api/admin/usuarios")
    public List<UsuarioRepository.EntradaDirectorio> listar() {
        return usuarios.directorio();
    }
}
