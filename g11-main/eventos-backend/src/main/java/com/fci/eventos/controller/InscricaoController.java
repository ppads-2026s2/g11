package com.fci.eventos.controller;
import com.fci.eventos.dto.response.InscricaoResponse;
import com.fci.eventos.service.InscricaoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/inscricoes") @RequiredArgsConstructor
public class InscricaoController {
 private final InscricaoService service;
 @PostMapping("/sessoes/{sessaoId}") public ResponseEntity<InscricaoResponse> inscrever(@PathVariable Long sessaoId, Authentication auth) { return ResponseEntity.status(HttpStatus.CREATED).body(service.inscrever(auth.getName(), sessaoId)); }
 @GetMapping("/minhas") public List<InscricaoResponse> minhas(Authentication auth) { return service.minhas(auth.getName()); }
 @DeleteMapping("/{id}") public InscricaoResponse cancelar(@PathVariable Long id, Authentication auth) { return service.cancelar(auth.getName(), id); }
 @GetMapping("/eventos/{eventoId}") @PreAuthorize("hasAnyRole('ADMIN','ORGANIZADOR')") public List<InscricaoResponse> listarEvento(@PathVariable Long eventoId) { return service.listarEvento(eventoId); }
 @GetMapping("/sessoes/{sessaoId}") @PreAuthorize("hasAnyRole('ADMIN','ORGANIZADOR')") public List<InscricaoResponse> listarSessao(@PathVariable Long sessaoId) { return service.listarSessao(sessaoId); }
}
