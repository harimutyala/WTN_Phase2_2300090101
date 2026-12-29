package lab;
import org.springframework.web.bind.annotation.*;
import org.springframework.kafka.core.KafkaTemplate;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import java.util.*;

record Registered(Long id){}
@org.springframework.cloud.openfeign.FeignClient(name="course-service")
interface Catalog {
 @GetMapping("/courses") List<Map<String,Object>> courses(@RequestHeader("Authorization") String token);
}
@RestController @lombok.RequiredArgsConstructor @lombok.extern.slf4j.Slf4j
class Integration {
 final KafkaTemplate<String,String> kafka;
 final Catalog catalog;
 final CircuitBreakerRegistry registry;
 @org.springframework.context.annotation.Bean
 org.apache.kafka.clients.admin.NewTopic topic(){
 return new org.apache.kafka.clients.admin.NewTopic("student-events",1,(short)1);
 }
 @org.springframework.transaction.event.TransactionalEventListener
 public void publish(Registered event){
 kafka.send("student-events",event.id().toString(),"Student registered #"+event.id())
 .whenComplete((result,error)->{if(error!=null)log.error("Registration notification failed",error);});
 }
 @GetMapping("/students/catalog")
 Object courses(@RequestHeader("Authorization") String token){
 var breaker=registry.circuitBreaker("catalog");
 try{return breaker.executeSupplier(()->catalog.courses(token));}
 catch(RuntimeException ex){return fallback();}
 }
 Map<String,String> fallback(){return Map.of("message","Courses temporarily unavailable","state",registry.circuitBreaker("catalog").getState().name());}
 @GetMapping("/students/circuit")
 String state(){return registry.circuitBreaker("catalog").getState().name();}
}
