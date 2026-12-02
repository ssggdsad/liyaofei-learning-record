// 李垚飞 · 24001010723 · 2026-12-01 整理
package cn.campus.motion.config;

import cn.campus.motion.auth.UserAccount;
import cn.campus.motion.auth.UserMapper;
import cn.campus.motion.auth.UserService;
import cn.campus.motion.web.ApiResult;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Base64;
import java.util.List;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {
    @Bean SecretKey motionKey(@Value("${motion.jwt-secret}") String secret) {
        byte[] bytes=Base64.getDecoder().decode(secret);
        if (bytes.length<32) throw new IllegalArgumentException("MOTION_JWT_SECRET must contain at least 32 random bytes, Base64-encoded");
        return new SecretKeySpec(bytes,"HmacSHA256");
    }
    @Bean PasswordEncoder passwords() { return new BCryptPasswordEncoder(12); }
    @Bean JwtEncoder jwtEncoder(SecretKey motionKey) { return new NimbusJwtEncoder(new ImmutableSecret<>(motionKey)); }
    @Bean JwtDecoder jwtDecoder(SecretKey motionKey) {
        var decoder=NimbusJwtDecoder.withSecretKey(motionKey).macAlgorithm(MacAlgorithm.HS256).build();
        OAuth2TokenValidator<Jwt> audience=jwt->jwt.getAudience().contains(UserService.ISSUER)
            ? OAuth2TokenValidatorResult.success() : OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token"));
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(JwtValidators.createDefaultWithIssuer(UserService.ISSUER),audience));
        return decoder;
    }
    @Bean SecurityFilterChain motionSecurity(HttpSecurity http,UserMapper users,ObjectMapper json) throws Exception {
        var entry=(org.springframework.security.web.AuthenticationEntryPoint)(req,res,ex)->error(json,res,401,"请重新登录后继续");
        var denied=(org.springframework.security.web.access.AccessDeniedHandler)(req,res,ex)->error(json,res,403,"你没有操作权限");
        return http.csrf(x->x.disable()).formLogin(x->x.disable()).httpBasic(x->x.disable())
            .sessionManagement(x->x.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(x->x.authenticationEntryPoint(entry).accessDeniedHandler(denied))
            .authorizeHttpRequests(x->x
                .requestMatchers(HttpMethod.POST,"/api/auth/register","/api/auth/login").permitAll()
                .requestMatchers(HttpMethod.GET,"/api/config","/api/venues","/api/venues/*","/api/availability","/api/activities","/api/activities/*").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .requestMatchers("/api/venues","/api/venues/**").hasRole("ADMIN")
                .requestMatchers("/api/**").authenticated()
                .anyRequest().permitAll())
            .oauth2ResourceServer(x->x.authenticationEntryPoint(entry).accessDeniedHandler(denied)
                .jwt(c->c.jwtAuthenticationConverter(jwt->{
                    UserAccount u;
                    try { u=users.selectById(Long.parseLong(jwt.getSubject())); }
                    catch (NumberFormatException ex) { throw invalid(); }
                    if (u==null || !u.isEnabled() || u.isDeleted() ||
                        !(jwt.getClaim("v") instanceof Number v) || v.intValue()!=u.getAuthVersion()) throw invalid();
                    return new JwtAuthenticationToken(jwt,List.of(new SimpleGrantedAuthority("ROLE_"+u.getAccountRole())),u.getUsername());
                }))).build();
    }
    private static OAuth2AuthenticationException invalid() { return new OAuth2AuthenticationException(new OAuth2Error("invalid_token")); }
    private static void error(ObjectMapper json,HttpServletResponse res,int code,String message) throws IOException {
        res.setStatus(code); res.setContentType("application/json;charset=UTF-8");
        if (code==401) res.setHeader("WWW-Authenticate","Bearer");
        json.writeValue(res.getOutputStream(),ApiResult.error(code,message));
    }
}
