package com.fci.eventos.controller;

import com.fci.eventos.dto.request.ParticipacaoPresencialRequest;
import com.fci.eventos.dto.request.ValidacaoEadRequest;
import com.fci.eventos.dto.response.ParticipacaoResponse;
import com.fci.eventos.service.ParticipacaoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ParticipacaoController {

    private final ParticipacaoService participacaoService;

    /** Organizador: registra quem compareceu sem inscrição. */
    @PostMapping("/sessoes/{sessaoId}/participacoes")
    public ResponseEntity<ParticipacaoResponse> registrarPresencial(
            @PathVariable Long sessaoId,
            @Valid @RequestBody ParticipacaoPresencialRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(participacaoService.registrarPresencial(sessaoId, request));
    }

    /** Aluno EaD: valida a participação com o código exibido na transmissão. */
    @PostMapping("/sessoes/{sessaoId}/participacoes/ead")
    public ResponseEntity<ParticipacaoResponse> validarEad(
            @PathVariable Long sessaoId,
            @Valid @RequestBody ValidacaoEadRequest request,
            Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(participacaoService.validarEad(sessaoId, request.getCodigo(), auth.getName()));
    }

    @GetMapping("/eventos/{eventoId}/participacoes")
    public ResponseEntity<List<ParticipacaoResponse>> doEvento(@PathVariable Long eventoId) {
        return ResponseEntity.ok(participacaoService.doEvento(eventoId));
    }

    @GetMapping("/participacoes/minhas")
    public ResponseEntity<List<ParticipacaoResponse>> minhas(Authentication auth) {
        return ResponseEntity.ok(participacaoService.minhas(auth.getName()));
    }

    @DeleteMapping("/participacoes/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        participacaoService.remover(id);
        return ResponseEntity.noContent().build();
    }
}
