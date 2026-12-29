package lab;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@org.springframework.boot.test.context.SpringBootTest(properties={"ADMIN_PASSWORD=test-only","DB_URL=jdbc:h2:mem:test","DB_PASSWORD=","JWT_SECRET=12345678901234567890123456789012"})
@org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc
class ApiTest {
 @org.springframework.beans.factory.annotation.Autowired MockMvc mvc;
 @Test void crud() throws Exception {
 mvc.perform(get("/students")).andExpect(status().isUnauthorized());
 String token="Bearer "+new com.fasterxml.jackson.databind.ObjectMapper().readTree(mvc.perform(post("/students/login").contentType("application/json").content("{\"username\":\"Admin\",\"password\":\"test-only\"}")).andReturn().getResponse().getContentAsString()).get("token").asText();
 String body="{\"studentName\":\"Ana\",\"department\":\"CS\",\"email\":\"ana@example.org\",\"marks\":80}";
 mvc.perform(post("/students").header("Authorization",token).contentType("application/json").content(body)).andExpect(status().isCreated());
 mvc.perform(post("/students").header("Authorization",token).contentType("application/json").content(body)).andExpect(status().isConflict());
 mvc.perform(put("/students/1").header("Authorization",token).contentType("application/json").content(body.replace("80","101"))).andExpect(status().isBadRequest());
 mvc.perform(put("/students/1").header("Authorization",token).contentType("application/json").content(body.replace("80","91"))).andExpect(jsonPath("$.marks").value(91));
 mvc.perform(get("/students?department=CS&sort=marks").header("Authorization",token)).andExpect(jsonPath("$[0].marks").value(91));
 mvc.perform(delete("/students/1").header("Authorization",token)).andExpect(status().isNoContent());
 mvc.perform(get("/students/1").header("Authorization",token)).andExpect(status().isNotFound());
 }
}
