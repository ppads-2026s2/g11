package com.fci.eventos.controller;

import com.fci.eventos.dto.request.CampusRequest;
import com.fci.eventos.dto.response.CampusResponse;
import com.fci.eventos.service.CampusService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/campi")
@RequiredArgsConstructor
public class CampusController {

    private final CampusService campusService;

    @PostMapping
    public ResponseEntity<CampusResponse> criar(@Valid @RequestBody CampusRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(campusService.criar(request));
    }

    @GetMapping
    public ResponseEntity<List<CampusResponse>> listar() {
        return ResponseEntity.ok(campusService.listar());
    }

    @PutMapping("/{id}")
    public ResponseEntity<CampusResponse> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody CampusRequest request) {
        return ResponseEntity.ok(campusService.atualizar(id, request));
    }
}
