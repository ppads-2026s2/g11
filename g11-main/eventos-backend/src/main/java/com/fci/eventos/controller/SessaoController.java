package com.fci.eventos.controller;

import com.fci.eventos.dto.request.SessaoRequest;
import com.fci.eventos.dto.response.SessaoResponse;
import com.fci.eventos.service.SessaoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

@RestController
@RequestMapping("/api/sessoes")
@RequiredArgsConstructor
public class SessaoController {

    private final SessaoService sessaoService;

    @PreAuthorize("hasAnyRole('ADMIN','ORGANIZADOR')")
    @PostMapping
    public ResponseEntity<SessaoResponse> criar(@Valid @RequestBody SessaoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(sessaoService.criar(request));
    }

    @GetMapping
    public ResponseEntity<List<SessaoResponse>> listar() {
        return ResponseEntity.ok(sessaoService.listar());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SessaoResponse> buscar(@PathVariable Long id) {
        return ResponseEntity.ok(sessaoService.buscarPorId(id));
    }

    @PreAuthorize("hasAnyRole('ADMIN','ORGANIZADOR')")
    @PutMapping("/{id}")
    public ResponseEntity<SessaoResponse> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody SessaoRequest request) {
        return ResponseEntity.ok(sessaoService.atualizar(id, request));
    }

    @PreAuthorize("hasAnyRole('ADMIN','ORGANIZADOR')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        sessaoService.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
