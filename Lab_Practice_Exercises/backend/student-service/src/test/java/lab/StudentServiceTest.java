package lab;
import org.junit.jupiter.api.Test;
import org.mockito.*;
import java.util.Optional;
import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;
@org.junit.jupiter.api.extension.ExtendWith(org.mockito.junit.jupiter.MockitoExtension.class)
class StudentServiceTest {
 @Mock StudentRepository repo;
 @Mock org.springframework.context.ApplicationEventPublisher events;
 @InjectMocks StudentService service;
 @Test void create(){
 var s=new Student();s.marks=80;
 when(repo.save(s)).thenReturn(s);
 assertSame(s,service.save(s,null));verify(events).publishEvent(any(Registered.class));
 }
 @Test void find(){var s=new Student();when(repo.findById(1L)).thenReturn(Optional.of(s));assertSame(s,service.get(1L));}
 @Test void missing(){assertThrows(StudentNotFoundException.class,()->service.get(1L));}
 @Test void delete(){when(repo.findById(1L)).thenReturn(Optional.of(new Student()));service.delete(1L);verify(repo).deleteById(1L);}
}
