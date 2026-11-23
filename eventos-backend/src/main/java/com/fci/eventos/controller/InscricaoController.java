package com.fci.eventos.controller;

import com.fci.eventos.dto.response.InscricaoResponse;
import com.fci.eventos.service.InscricaoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class InscricaoController {

    private final InscricaoService inscricaoService;

    /** Inscreve o usuário logado: confirma a vaga ou coloca na fila de espera. */
    @PostMapping("/sessoes/{sessaoId}/inscricoes")
    public ResponseEntity<InscricaoResponse> inscrever(@PathVariable Long sessaoId, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(inscricaoService.inscrever(sessaoId, auth.getName()));
    }

    @GetMapping("/inscricoes/minhas")
    public ResponseEntity<List<InscricaoResponse>> minhas(Authentication auth) {
        return ResponseEntity.ok(inscricaoService.minhas(auth.getName()));
    }

    @PostMapping("/inscricoes/{id}/cancelar")
    public ResponseEntity<InscricaoResponse> cancelar(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(inscricaoService.cancelar(id, auth.getName(), ehOrganizador(auth)));
    }

    /** Check-in realizado pelo organizador no momento da chegada do participante. */
    @PostMapping("/inscricoes/{id}/presenca")
    public ResponseEntity<InscricaoResponse> registrarPresenca(@PathVariable Long id) {
        return ResponseEntity.ok(inscricaoService.registrarPresenca(id));
    }

    @DeleteMapping("/inscricoes/{id}/presenca")
    public ResponseEntity<InscricaoResponse> desfazerPresenca(@PathVariable Long id) {
        return ResponseEntity.ok(inscricaoService.desfazerPresenca(id));
    }

    /** Gestão (organizador): restrito a ADMIN no SecurityConfig. */
    @GetMapping("/sessoes/{sessaoId}/inscricoes")
    public ResponseEntity<List<InscricaoResponse>> daSessao(@PathVariable Long sessaoId) {
        return ResponseEntity.ok(inscricaoService.daSessao(sessaoId));
    }

    @GetMapping("/eventos/{eventoId}/inscricoes")
    public ResponseEntity<List<InscricaoResponse>> doEvento(@PathVariable Long eventoId) {
        return ResponseEntity.ok(inscricaoService.doEvento(eventoId));
    }

    private boolean ehOrganizador(Authentication auth) {
        return auth.getAuthorities().stream().anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }
}

