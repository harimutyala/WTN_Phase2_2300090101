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
class Student {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long studentId;
 @NotBlank public String studentName;
 @NotBlank @Email @Column(unique=true) public String email;
 @NotBlank public String department;
 @Column(unique=true) @Pattern(regexp="[A-Za-z0-9-]+") public String rollNumber;
 public String gender;
 @NotNull @Min(0) @Max(100) public Integer marks;
 
}

interface StudentRepository extends JpaRepository<Student,Long>{
 List<Student> findByDepartment(String department);
 List<Student> findByStudentName(String studentName);
 List<Student> findByMarksGreaterThan(int marks);
 boolean existsByEmailAndStudentIdNot(String email,Long id);
 @org.springframework.data.jpa.repository.Query("select s from Student s where (:dept is null or s.department=:dept) and s.marks>:minimum")
 List<Student> search(@org.springframework.data.repository.query.Param("dept") String dept,@org.springframework.data.repository.query.Param("minimum") int minimum, Pageable page);
}

@Service @RequiredArgsConstructor
class StudentService {
 final StudentRepository repo;
 
 final org.springframework.context.ApplicationEventPublisher events;
 Student get(Long id){
   return repo.findById(id).orElseThrow(()->new StudentNotFoundException());
 }
 @org.springframework.transaction.annotation.Transactional
 public Student save(Student value, Long id){
   if(id!=null)get(id);
   value.studentId=id;
   if(value.marks==null || value.marks<0 || value.marks>100)throw new InvalidMarksException();
   if(repo.existsByEmailAndStudentIdNot(value.email,id==null?-1L:id))throw new DuplicateStudentException();
   
   var saved=repo.save(value);
   if(id==null)events.publishEvent(new Registered(saved.studentId));
   return saved;
 }
 void delete(Long id){ get(id); repo.deleteById(id); }
}

@RestController @RequestMapping("/students") @RequiredArgsConstructor
class StudentController {
 final StudentService service;
 final StudentRepository repository;
 @Operation(summary="List students") @GetMapping
 List<Student> list(@RequestParam(required=false) String department,
 @RequestParam(defaultValue="-1") int minimum,
 @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="100") int size,
 @RequestParam(defaultValue="studentId") String sort,@RequestParam(defaultValue="false") boolean desc){
 if(page<0||size<1||size>500||!List.of("studentName","marks","studentId").contains(sort))throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
 return repository.search(department,minimum,PageRequest.of(page,size,desc?Sort.Direction.DESC:Sort.Direction.ASC,sort));
 }
 @Operation(summary="Find one Student") @GetMapping("/{id}")
 Student get(@PathVariable Long id){return service.get(id);}
 @Operation(summary="Create Student") @PostMapping @ResponseStatus(HttpStatus.CREATED)
 Student create(@Valid @RequestBody Student value){return service.save(value,null);}
 @Operation(summary="Replace Student") @PutMapping("/{id}")
 Student update(@PathVariable Long id,@Valid @RequestBody Student value){return service.save(value,id);}
 @Operation(summary="Delete Student") @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
 void delete(@PathVariable Long id){service.delete(id);}
}
