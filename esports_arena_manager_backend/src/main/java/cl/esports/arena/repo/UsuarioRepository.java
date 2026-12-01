package cl.esports.arena.repo;

import cl.esports.arena.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmailIgnoreCase(String email);
    Optional<Usuario> findByApodoIgnoreCase(String apodo);

    interface EntradaDirectorio {
        Long getId();
        String getNombre();
        String getApodo();
    }

    @Query("select u.id as id, u.nombre as nombre, u.apodo as apodo from Usuario u order by lower(u.nombre), u.id")
    List<EntradaDirectorio> directorio();
}
