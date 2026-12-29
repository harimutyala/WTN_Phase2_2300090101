package lab;
import java.time.Instant;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import com.nimbusds.jose.jwk.source.ImmutableSecret;

@Configuration
@RestController
@io.swagger.v3.oas.annotations.security.SecurityScheme(name="jwt",type=io.swagger.v3.oas.annotations.enums.SecuritySchemeType.HTTP,scheme="bearer")
@io.swagger.v3.oas.annotations.OpenAPIDefinition(security=@io.swagger.v3.oas.annotations.security.SecurityRequirement(name="jwt"))
class Security {
 @org.springframework.beans.factory.annotation.Autowired org.springframework.core.env.Environment env;
 private final SecretKeySpec key;
 Security(@Value("${JWT_SECRET}") String secret){
   key=new SecretKeySpec(secret.getBytes(java.nio.charset.StandardCharsets.UTF_8),"HmacSHA256");
 }
 @Bean JwtDecoder decoder(){return NimbusJwtDecoder.withSecretKey(key).build();}
 @Bean SecurityFilterChain chain(HttpSecurity http)throws Exception{
 return http.csrf(c->c.disable()).sessionManagement(s->s.sessionCreationPolicy(org.springframework.security.config.http.SessionCreationPolicy.STATELESS))
 .authorizeHttpRequests(a->a.requestMatchers("/students/login","/swagger-ui/**","/swagger-ui.html","/v3/api-docs/**","/error").permitAll()
 .requestMatchers(HttpMethod.GET,"/**").authenticated()
 .requestMatchers("/marks/**","/courses/**").hasAnyAuthority("SCOPE_Admin","SCOPE_Faculty")
 .anyRequest().hasAuthority("SCOPE_Admin"))
 .oauth2ResourceServer(o->o.jwt(org.springframework.security.config.Customizer.withDefaults())).build();
 }
 
}
