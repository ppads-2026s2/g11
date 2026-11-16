package com.fci.eventos.service;

import com.fci.eventos.dto.request.ParticipanteEventoRequest;
import com.fci.eventos.dto.response.RelatorioEventoResponse;
import com.fci.eventos.exception.ConflictException;
import com.fci.eventos.exception.ResourceNotFoundException;
import com.fci.eventos.model.*;
import com.fci.eventos.model.enums.StatusInscricao;
import com.fci.eventos.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CertificadosRelatoriosService {
    private final EventoRepository eventoRepository;
    private final InscricaoRepository inscricaoRepository;
    private final SessaoRepository sessaoRepository;
    private final ParticipanteEventoRepository participanteRepository;
    private final PdfCertificadoService pdf = new PdfCertificadoService();

    @Transactional
    public ParticipanteEvento cadastrar(Long eventoId, ParticipanteEventoRequest req) {
        Evento evento = eventoRepository.findById(eventoId).orElseThrow(() -> new ResourceNotFoundException("Evento não encontrado"));
        return participanteRepository.save(ParticipanteEvento.builder().evento(evento)
                .nome(req.nome().trim()).email(req.email().trim().toLowerCase())
                .tipo(req.tipo()).funcao(req.funcao()).criadoEm(java.time.LocalDateTime.now()).build());
    }

    @Transactional(readOnly = true)
    public List<RelatorioEventoResponse.ParticipanteRelatorio> participantes(Long eventoId) {
        validarEvento(eventoId);
        return participanteRepository.findByEventoIdOrderByNomeAsc(eventoId).stream()
                .map(p -> new RelatorioEventoResponse.ParticipanteRelatorio(p.getId(),p.getNome(),p.getEmail(),p.getTipo().name(),p.getFuncao())).toList();
    }

    @Transactional(readOnly = true)
    public RelatorioEventoResponse relatorio(Long eventoId) {
        Evento evento = validarEvento(eventoId);
        List<Inscricao> inscricoes = inscricaoRepository.findBySessaoEventoIdOrderByCriadaEmAscIdAsc(eventoId);
        long confirmadas = inscricoes.stream().filter(i -> i.getStatus() == StatusInscricao.CONFIRMADA).count();
        long espera = inscricoes.stream().filter(i -> i.getStatus() == StatusInscricao.EM_ESPERA).count();
        long canceladas = inscricoes.stream().filter(i -> i.getStatus() == StatusInscricao.CANCELADA).count();
        long presentes = inscricoes.stream().filter(i -> i.getStatus() == StatusInscricao.CONFIRMADA && i.isPresente()).count();
        long ausentes = inscricoes.stream().filter(i -> i.getStatus() == StatusInscricao.CONFIRMADA && !i.isPresente()).count();
        double percentual = confirmadas == 0 ? 0 : Math.round(presentes * 10000.0 / confirmadas) / 100.0;
        List<RelatorioEventoResponse.SessaoRelatorio> sessoes = sessaoRepository.findByEventoIdOrderByInicioAsc(eventoId).stream().map(s -> {
            List<Inscricao> itens = inscricaoRepository.findBySessaoIdOrderByCriadaEmAscIdAsc(s.getId());
            long c = itens.stream().filter(i -> i.getStatus() == StatusInscricao.CONFIRMADA).count();
            long pr = itens.stream().filter(i -> i.getStatus() == StatusInscricao.CONFIRMADA && i.isPresente()).count();
            return new RelatorioEventoResponse.SessaoRelatorio(s.getId(),s.getTitulo(),itens.size(),c,pr,c-pr);
        }).toList();
        List<RelatorioEventoResponse.ParticipanteRelatorio> extras = participanteRepository.findByEventoIdOrderByNomeAsc(eventoId).stream()
                .map(p -> new RelatorioEventoResponse.ParticipanteRelatorio(p.getId(),p.getNome(),p.getEmail(),p.getTipo().name(),p.getFuncao())).toList();
        return new RelatorioEventoResponse(eventoId,evento.getTitulo(),inscricoes.size(),confirmadas,espera,canceladas,presentes,ausentes,percentual,sessoes,extras);
    }

    @Transactional(readOnly = true)
    public byte[] certificadoInscricao(Long eventoId, Long inscricaoId) {
        Inscricao i = inscricaoRepository.findById(inscricaoId).orElseThrow(() -> new ResourceNotFoundException("Inscrição não encontrada"));
        if (!i.getSessao().getEvento().getId().equals(eventoId)) throw new ResourceNotFoundException("Inscrição não pertence a este evento");
        if (i.getStatus() != StatusInscricao.CONFIRMADA || !i.isPresente()) throw new ConflictException("O certificado exige inscrição confirmada e presença registrada.");
        return pdf.gerar(i.getUsuario().getNome(),i.getSessao().getEvento().getTitulo(),"aluno/participante",LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")));
    }

    @Transactional(readOnly = true)
    public byte[] certificadoParticipante(Long eventoId, Long participanteId) {
        ParticipanteEvento p = participanteRepository.findById(participanteId).orElseThrow(() -> new ResourceNotFoundException("Participante não encontrado"));
        if (!p.getEvento().getId().equals(eventoId)) throw new ResourceNotFoundException("Participante não pertence a este evento");
        return pdf.gerar(p.getNome(),p.getEvento().getTitulo(),p.getTipo().name().toLowerCase(),LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")));
    }

    private Evento validarEvento(Long id) { return eventoRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Evento não encontrado")); }
}
