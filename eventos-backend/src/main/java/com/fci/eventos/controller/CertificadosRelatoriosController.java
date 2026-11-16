package com.fci.eventos.controller;

import com.fci.eventos.dto.request.ParticipanteEventoRequest;
import com.fci.eventos.dto.response.RelatorioEventoResponse;
import com.fci.eventos.model.ParticipanteEvento;
import com.fci.eventos.service.CertificadosRelatoriosService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/eventos/{eventoId}")
@RequiredArgsConstructor
public class CertificadosRelatoriosController {
    private final CertificadosRelatoriosService service;

    @GetMapping("/relatorios")
    public RelatorioEventoResponse relatorio(@PathVariable Long eventoId) { return service.relatorio(eventoId); }

    @GetMapping("/participantes")
    public List<RelatorioEventoResponse.ParticipanteRelatorio> participantes(@PathVariable Long eventoId) { return service.participantes(eventoId); }

    @PostMapping("/participantes")
    public ResponseEntity<Map<String,Object>> cadastrar(@PathVariable Long eventoId, @Valid @RequestBody ParticipanteEventoRequest request) {
        ParticipanteEvento p = service.cadastrar(eventoId,request);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("id",p.getId(),"nome",p.getNome(),"email",p.getEmail(),"tipo",p.getTipo().name(),"funcao",p.getFuncao() == null ? "" : p.getFuncao()));
    }

    @GetMapping(value="/certificados/inscricoes/{inscricaoId}", produces=MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> certificadoInscricao(@PathVariable Long eventoId, @PathVariable Long inscricaoId) {
        return pdf(service.certificadoInscricao(eventoId,inscricaoId),"certificado-aluno-"+inscricaoId+".pdf");
    }

    @GetMapping(value="/certificados/participantes/{participanteId}", produces=MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> certificadoParticipante(@PathVariable Long eventoId, @PathVariable Long participanteId) {
        return pdf(service.certificadoParticipante(eventoId,participanteId),"certificado-participante-"+participanteId+".pdf");
    }

    private ResponseEntity<byte[]> pdf(byte[] bytes,String nome) {
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,ContentDisposition.attachment().filename(nome).build().toString())
                .body(bytes);
    }
}
