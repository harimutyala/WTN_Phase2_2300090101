package lab;
import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.domain.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import lombok.RequiredArgsConstructor;
import io.swagger.v3.oas.annotations.Operation;

@Entity @lombok.Getter @lombok.Setter
class Mark {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long markId;
 @NotNull @Positive public Long studentId;
 @NotNull @Positive public Long courseId;
 @NotNull @Min(0) @Max(100) public Integer score;
 
}

interface MarkRepository extends JpaRepository<Mark,Long>{

}

@Service @RequiredArgsConstructor
class MarkService {
 final MarkRepository repo;
 
 
 Mark get(Long id){
   return repo.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
 }
 @org.springframework.transaction.annotation.Transactional
 public Mark save(Mark value, Long id){
   if(id!=null)get(id);
   value.markId=id;
   
   
   var saved=repo.save(value);
   
   return saved;
 }
 void delete(Long id){ get(id); repo.deleteById(id); }
}

@RestController @RequestMapping("/marks") @RequiredArgsConstructor
class MarkController {
 final MarkService service;
 final MarkRepository repository;
 @Operation(summary="List marks") @GetMapping
 List<Mark> list(){
 return repository.findAll();
 }
 @Operation(summary="Find one Mark") @GetMapping("/{id}")
 Mark get(@PathVariable Long id){return service.get(id);}
 @Operation(summary="Create Mark") @PostMapping @ResponseStatus(HttpStatus.CREATED)
 Mark create(@Valid @RequestBody Mark value){return service.save(value,null);}
 @Operation(summary="Replace Mark") @PutMapping("/{id}")
 Mark update(@PathVariable Long id,@Valid @RequestBody Mark value){return service.save(value,id);}
 @Operation(summary="Delete Mark") @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
 void delete(@PathVariable Long id){service.delete(id);}
}
