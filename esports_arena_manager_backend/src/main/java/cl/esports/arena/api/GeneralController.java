package cl.esports.arena.api;
import cl.esports.arena.repo.*;
import org.springframework.web.bind.annotation.*;import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.http.*;import org.springframework.web.bind.annotation.ExceptionHandler;
import java.util.*;
@RestController public class GeneralController {
 private final SancionRepository repo;public GeneralController(SancionRepository repo){this.repo=repo;}
 @GetMapping("/api/health")public Map<String,String> health(){return Map.of("estado","ok","servicio","esports-arena-springboot");}
 @GetMapping("/api/jugadores/{apodo}")public Map<String,Object> jugador(@PathVariable String apodo){return Map.of("apodo",apodo,"sancionado",repo.existsByApodoIgnoreCaseAndActivaTrue(apodo));}
 @GetMapping("/api/auth/me")public Map<String,String> me(JwtAuthenticationToken token){return Map.of("email",token.getName(),"rol",token.getToken().getClaimAsString("rol"));}
}
