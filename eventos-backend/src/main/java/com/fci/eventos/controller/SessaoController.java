package com.fci.eventos.controller;

import com.fci.eventos.dto.request.SessaoRequest;
import com.fci.eventos.dto.response.SessaoResponse;
import com.fci.eventos.service.SessaoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/sessoes")
@RequiredArgsConstructor
public class SessaoController {

    private final SessaoService sessaoService;

    @PostMapping
    public ResponseEntity<SessaoResponse> criar(@Valid @RequestBody SessaoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(sessaoService.criar(request));
    }

    @GetMapping
    public ResponseEntity<List<SessaoResponse>> listar(@RequestParam(required = false) Long eventoId) {
        return ResponseEntity.ok(sessaoService.listar(eventoId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SessaoResponse> buscar(@PathVariable Long id) {
        return ResponseEntity.ok(sessaoService.buscarPorId(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SessaoResponse> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody SessaoRequest request) {
        return ResponseEntity.ok(sessaoService.atualizar(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        sessaoService.excluir(id);
        return ResponseEntity.noContent().build();
    }

    /** Organizador: código EaD exibido na transmissão (não vai na listagem pública). */
    @GetMapping("/{id}/codigo-ead")
    public ResponseEntity<Map<String, String>> codigoEad(@PathVariable Long id) {
        Map<String, String> corpo = new HashMap<>();
        corpo.put("codigo", sessaoService.codigoEad(id));
        return ResponseEntity.ok(corpo);
    }
}
