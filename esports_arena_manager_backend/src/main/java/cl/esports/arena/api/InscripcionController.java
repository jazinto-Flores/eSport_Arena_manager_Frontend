package cl.esports.arena.api;
import cl.esports.arena.model.*;import cl.esports.arena.repo.*;
import org.springframework.http.*;import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.data.jpa.repository.Lock;
import jakarta.persistence.LockModeType;
import java.util.*;
@RestController @RequestMapping("/api/inscripciones")
public class InscripcionController {
 private final InscripcionRepository ins;private final TorneoRepository torneos;private final EquipoRepository equipos;private final Perfiles perfiles;
 public InscripcionController(InscripcionRepository ins,TorneoRepository torneos,EquipoRepository equipos,Perfiles perfiles){this.ins=ins;this.torneos=torneos;this.equipos=equipos;this.perfiles=perfiles;}
 public record Solicitud(String torneoId,String equipoId){}
 @DeleteMapping("/{id}")
 @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
 @Transactional
 public ResponseEntity<Void> retirar(@PathVariable String id) {
   var registro = ins.findById(id).orElseThrow(() ->
     new org.springframework.web.server.ResponseStatusException(HttpStatus.NOT_FOUND,"Inscripción inexistente"));
   torneos.findById(registro.torneoId).ifPresent(torneo -> {
     torneo.inscritos = Math.max(0, torneo.inscritos - 1);
   });
   ins.delete(registro);
   return ResponseEntity.noContent().build();
 }
 @GetMapping public List<Inscripcion> listar(JwtAuthenticationToken auth){return "ADMIN".equals(auth.getToken().getClaimAsString("rol"))?ins.findAll():ins.findByPropietarioEmail(auth.getName());}
 @PostMapping @Transactional public ResponseEntity<Inscripcion> inscribir(@RequestBody Solicitud dto,JwtAuthenticationToken auth){
  perfiles.bloquearCambios();
  perfiles.habilitado(perfiles.titular(auth.getName()));
  var t=torneos.findById(dto.torneoId()).orElseThrow(()->new NoSuchElementException("Torneo inexistente"));
  var e=equipos.findById(dto.equipoId()).orElseThrow(()->new NoSuchElementException("Equipo inexistente"));
  if(!e.propietarioEmail.equals(auth.getName())&&!"ADMIN".equals(auth.getToken().getClaimAsString("rol")))throw new org.springframework.security.access.AccessDeniedException("Equipo ajeno");
  perfiles.habilitado(perfiles.titular(e.propietarioEmail));
  perfiles.validarPlantilla(e);
  if(!"ABIERTO".equalsIgnoreCase(t.estado)||t.inscritos>=t.cuposMaximos)throw new IllegalStateException("Inscripciones cerradas o sin cupos");
  if(t.cierreInscripcion!=null && !t.cierreInscripcion.isBlank() && t.cierreInscripcion.compareTo(java.time.LocalDate.now(java.time.ZoneId.of("America/Santiago")).toString())<0)
    throw new org.springframework.web.server.ResponseStatusException(HttpStatus.CONFLICT,"Plazo de inscripción vencido");
  if(!t.juego.equalsIgnoreCase(e.juego)||e.integrantes.size()<t.integrantesMinimos)throw new IllegalArgumentException("Juego o cantidad de integrantes incorrecta");

  if(ins.existsByTorneoIdAndEquipoId(t.id,e.id))throw new IllegalStateException("Inscripción duplicada");
  var registro=new Inscripcion();registro.id=UUID.randomUUID().toString();registro.torneoId=t.id;registro.equipoId=e.id;registro.propietarioEmail=e.propietarioEmail;ins.save(registro);t.inscritos++;torneos.save(t);return ResponseEntity.status(201).body(registro);
 }
}
