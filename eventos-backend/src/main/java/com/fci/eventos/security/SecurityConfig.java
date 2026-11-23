package com.fci.eventos.security;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final CustomUserDetailsService userDetailsService;
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Value("${app.cors.allowed-origins}")
    private String allowedOrigins;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(Customizer.withDefaults())
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers("/actuator/health", "/actuator/health/**").permitAll()
                        // Sem isso, um 400/409 lançado na requisição vira 403 ao ser redirecionado para /error
                        .requestMatchers("/error").permitAll()
                        // Materiais publicados podem ser abertos direto (ex.: <img>); o serviço esconde os não publicados
                        .requestMatchers(HttpMethod.GET, "/api/materiais/*/arquivo").permitAll()
                        .requestMatchers("/api/materiais/**").hasRole("ADMIN")
                        // Organizador (ADMIN). Estas regras vêm ANTES das genéricas de participante:
                        // o Spring Security aplica a primeira regra que casar com a URL.
                        .requestMatchers("/api/inscricoes/*/presenca").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/sessoes/*/participacoes").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/eventos/*/participacoes", "/api/sessoes/*/codigo-ead").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/participacoes/**").hasRole("ADMIN")
                        // Certificados, relatórios e cadastro de palestrantes/voluntários: somente ADMIN
                        .requestMatchers("/api/eventos/*/relatorios", "/api/eventos/*/participantes", "/api/eventos/*/certificados/**").hasRole("ADMIN")
                        // Organizador (ADMIN): lista de inscritos por sessão e por evento
                        .requestMatchers(HttpMethod.GET, "/api/sessoes/*/inscricoes", "/api/eventos/*/inscricoes").hasRole("ADMIN")
                        // Participante: inscrever-se, cancelar, consultar inscrições e validar participação EaD
                        .requestMatchers(HttpMethod.POST, "/api/sessoes/*/inscricoes", "/api/sessoes/*/participacoes/ead").authenticated()
                        .requestMatchers("/api/inscricoes/**", "/api/participacoes/minhas", "/api/participacoes/*/certificado").authenticated()
                        // Catálogo: leitura para qualquer usuário logado, escrita só para o organizador
                        .requestMatchers(HttpMethod.GET, "/api/eventos/**", "/api/sessoes/**", "/api/espacos/**", "/api/campi/**").authenticated()
                        .requestMatchers("/api/eventos/**", "/api/sessoes/**", "/api/espacos/**", "/api/campi/**").hasRole("ADMIN")
                        .anyRequest().authenticated())
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(Arrays.stream(allowedOrigins.split(","))
                .map(String::trim)
                .filter(origin -> !origin.isEmpty())
                .toList());
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}

