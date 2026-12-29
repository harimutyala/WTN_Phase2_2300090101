package lab;
import java.util.*;
import org.springframework.web.bind.annotation.*;
@RestController @lombok.extern.slf4j.Slf4j
class Notifications {
 private final Deque<String> messages=new ArrayDeque<>();
 @org.springframework.kafka.annotation.KafkaListener(topics="student-events",groupId="marks")
 public synchronized void receive(String message){
 log.info("{}",message);
 messages.addFirst(message);
 if(messages.size()>50)messages.removeLast();
 }
 @GetMapping("/marks/notifications") synchronized List<String> recent(){return List.copyOf(messages);}
}
