package com.fci.eventos.controller;

import com.fci.eventos.dto.request.EspacoRequest;
import com.fci.eventos.dto.response.EspacoResponse;
import com.fci.eventos.service.EspacoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

@RestController
@RequestMapping("/api/espacos")
@RequiredArgsConstructor
public class EspacoController {

    private final EspacoService espacoService;

    @PreAuthorize("hasAnyRole('ADMIN','ORGANIZADOR')")
    @PostMapping
    public ResponseEntity<EspacoResponse> criar(@Valid @RequestBody EspacoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(espacoService.criar(request));
    }

    @GetMapping
    public ResponseEntity<List<EspacoResponse>> listar() {
        return ResponseEntity.ok(espacoService.listar());
    }

    @GetMapping("/{id}")
    public ResponseEntity<EspacoResponse> buscar(@PathVariable Long id) {
        return ResponseEntity.ok(espacoService.buscarPorId(id));
    }

    @PreAuthorize("hasAnyRole('ADMIN','ORGANIZADOR')")
    @PutMapping("/{id}")
    public ResponseEntity<EspacoResponse> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody EspacoRequest request) {
        return ResponseEntity.ok(espacoService.atualizar(id, request));
    }

    @PreAuthorize("hasAnyRole('ADMIN','ORGANIZADOR')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> desativar(@PathVariable Long id) {
        espacoService.desativar(id);
        return ResponseEntity.noContent().build();
    }
}
