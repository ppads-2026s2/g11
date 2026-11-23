package com.fci.eventos.controller;

import com.fci.eventos.dto.request.MaterialRequest;
import com.fci.eventos.dto.response.MaterialResponse;
import com.fci.eventos.service.MaterialService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class MaterialController {

    private final MaterialService materialService;

    @GetMapping("/eventos/{eventoId}/materiais")
    public ResponseEntity<List<MaterialResponse>> listar(@PathVariable Long eventoId, Authentication auth) {
        return ResponseEntity.ok(materialService.listar(eventoId, ehOrganizador(auth)));
    }

    /** multipart: parte "dados" (JSON) + parte "arquivo" opcional (ou um link em dados.url). */
    @PostMapping(value = "/eventos/{eventoId}/materiais", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<MaterialResponse> criar(
            @PathVariable Long eventoId,
            @Valid @RequestPart("dados") MaterialRequest dados,
            @RequestPart(value = "arquivo", required = false) MultipartFile arquivo) {
        return ResponseEntity.status(HttpStatus.CREATED).body(materialService.criar(eventoId, dados, arquivo));
    }

    @PostMapping("/materiais/{id}/publicacao")
    public ResponseEntity<MaterialResponse> alterarPublicacao(@PathVariable Long id, @RequestBody Map<String, Boolean> corpo) {
        return ResponseEntity.ok(materialService.alterarPublicacao(id, Boolean.TRUE.equals(corpo.get("publicado"))));
    }

    @DeleteMapping("/materiais/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        materialService.excluir(id);
        return ResponseEntity.noContent().build();
    }

    /** Público para materiais publicados (permite usar a URL direto em <img>); o organizador vê todos. */
    @GetMapping("/materiais/{id}/arquivo")
    public ResponseEntity<byte[]> arquivo(@PathVariable Long id, Authentication auth) {
        MaterialService.Arquivo arquivo = materialService.arquivo(id, ehOrganizador(auth));
        String tipo = arquivo.contentType() == null ? MediaType.APPLICATION_OCTET_STREAM_VALUE : arquivo.contentType();
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(tipo))
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.inline().filename(arquivo.nome(), java.nio.charset.StandardCharsets.UTF_8).build().toString())
                .header(HttpHeaders.CACHE_CONTROL, "private, max-age=300")
                .body(arquivo.conteudo());
    }

    private boolean ehOrganizador(Authentication auth) {
        return auth != null && auth.getAuthorities().stream().anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }
}
