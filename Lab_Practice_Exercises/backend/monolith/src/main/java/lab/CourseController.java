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
class Course {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long courseId;
 @NotBlank public String courseName;
 
}

interface CourseRepository extends JpaRepository<Course,Long>{

}

@Service @RequiredArgsConstructor
class CourseService {
 final CourseRepository repo;
 
 
 Course get(Long id){
   return repo.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
 }
 @org.springframework.transaction.annotation.Transactional
 public Course save(Course value, Long id){
   if(id!=null)get(id);
   value.courseId=id;
   
   
   var saved=repo.save(value);
   
   return saved;
 }
 void delete(Long id){ get(id); repo.deleteById(id); }
}

@RestController @RequestMapping("/courses") @RequiredArgsConstructor
class CourseController {
 final CourseService service;
 final CourseRepository repository;
 @Operation(summary="List courses") @GetMapping
 List<Course> list(){
 return repository.findAll();
 }
 @Operation(summary="Find one Course") @GetMapping("/{id}")
 Course get(@PathVariable Long id){return service.get(id);}
 @Operation(summary="Create Course") @PostMapping @ResponseStatus(HttpStatus.CREATED)
 Course create(@Valid @RequestBody Course value){return service.save(value,null);}
 @Operation(summary="Replace Course") @PutMapping("/{id}")
 Course update(@PathVariable Long id,@Valid @RequestBody Course value){return service.save(value,id);}
 @Operation(summary="Delete Course") @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
 void delete(@PathVariable Long id){service.delete(id);}
}
