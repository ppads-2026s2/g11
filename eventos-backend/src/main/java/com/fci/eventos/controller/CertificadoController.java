package com.fci.eventos.controller;

import com.fci.eventos.service.CertificadosRelatoriosService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Certificados que o próprio participante pode baixar (o organizador também pode). */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CertificadoController {

    private final CertificadosRelatoriosService service;

    @GetMapping(value = "/inscricoes/{id}/certificado", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> daInscricao(@PathVariable Long id, Authentication auth) {
        return pdf(service.certificadoInscricao(id, auth.getName(), ehOrganizador(auth)), "certificado-inscricao-" + id + ".pdf");
    }

    @GetMapping(value = "/participacoes/{id}/certificado", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> daParticipacao(@PathVariable Long id, Authentication auth) {
        return pdf(service.certificadoParticipacao(id, auth.getName(), ehOrganizador(auth)), "certificado-participacao-" + id + ".pdf");
    }

    private ResponseEntity<byte[]> pdf(byte[] bytes, String nome) {
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename(nome).build().toString())
                .body(bytes);
    }

    private boolean ehOrganizador(Authentication auth) {
        return auth.getAuthorities().stream().anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }
}
