package cl.esports.arena.api;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import java.util.*;
@RestControllerAdvice
public class ErroresApi {
 @ExceptionHandler({IllegalArgumentException.class,IllegalStateException.class})public ResponseEntity<?> bad(RuntimeException e){return ResponseEntity.badRequest().body(Map.of("mensaje",e.getMessage()));}
 @ExceptionHandler(SecurityException.class)public ResponseEntity<?> unauthorized(SecurityException e){return ResponseEntity.status(401).body(Map.of("mensaje",e.getMessage()));}
 @ExceptionHandler(NoSuchElementException.class)public ResponseEntity<?> missing(NoSuchElementException e){return ResponseEntity.status(404).body(Map.of("mensaje","Recurso no encontrado"));}
}
