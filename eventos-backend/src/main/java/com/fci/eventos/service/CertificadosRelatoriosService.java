package com.fci.eventos.service;

import com.fci.eventos.dto.request.ParticipanteEventoRequest;
import com.fci.eventos.dto.response.RelatorioEventoResponse;
import com.fci.eventos.exception.ConflictException;
import com.fci.eventos.exception.ForbiddenException;
import com.fci.eventos.exception.ResourceNotFoundException;
import com.fci.eventos.model.*;
import com.fci.eventos.model.enums.ModalidadeParticipacao;
import com.fci.eventos.model.enums.StatusInscricao;
import com.fci.eventos.repository.*;
import com.fci.eventos.config.Relogio;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class CertificadosRelatoriosService {

    private static final Locale PT_BR = Locale.of("pt", "BR");
    private static final DateTimeFormatter DATA = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter HORA = DateTimeFormatter.ofPattern("HH:mm");
    private static final DateTimeFormatter DATA_EXTENSO = DateTimeFormatter.ofPattern("d 'de' MMMM 'de' yyyy", PT_BR);

    private final EventoRepository eventoRepository;
    private final InscricaoRepository inscricaoRepository;
    private final SessaoRepository sessaoRepository;
    private final ParticipanteEventoRepository participanteRepository;
    private final ParticipacaoSessaoRepository participacaoRepository;
    private final MaterialRepository materialRepository;
    private final Relogio relogio;
    private final PdfCertificadoService pdf = new PdfCertificadoService();

    @Transactional
    public ParticipanteEvento cadastrar(Long eventoId, ParticipanteEventoRequest req) {
        Evento evento = validarEvento(eventoId);
        return participanteRepository.save(ParticipanteEvento.builder().evento(evento)
                .nome(req.nome().trim()).email(req.email().trim().toLowerCase())
                .tipo(req.tipo()).funcao(req.funcao() == null || req.funcao().isBlank() ? null : req.funcao().trim())
                .criadoEm(relogio.agora()).build());
    }

    @Transactional(readOnly = true)
    public List<RelatorioEventoResponse.ParticipanteRelatorio> participantes(Long eventoId) {
        validarEvento(eventoId);
        return participanteRepository.findByEventoIdOrderByNomeAsc(eventoId).stream()
                .map(p -> new RelatorioEventoResponse.ParticipanteRelatorio(p.getId(), p.getNome(), p.getEmail(), p.getTipo().name(), p.getFuncao()))
                .toList();
    }

    @Transactional(readOnly = true)
    public RelatorioEventoResponse relatorio(Long eventoId) {
        Evento evento = validarEvento(eventoId);
        List<Inscricao> inscricoes = inscricaoRepository.findBySessaoEventoIdOrderByCriadaEmAscIdAsc(eventoId);
        List<ParticipacaoSessao> participacoes = participacaoRepository.findBySessaoEventoIdOrderByRegistradaEmAsc(eventoId);

        long confirmadas = contar(inscricoes, StatusInscricao.CONFIRMADA);
        long espera = contar(inscricoes, StatusInscricao.EM_ESPERA);
        long canceladas = contar(inscricoes, StatusInscricao.CANCELADA);
        long presentes = inscricoes.stream().filter(i -> i.getStatus() == StatusInscricao.CONFIRMADA && i.isPresente()).count();
        long ausentes = confirmadas - presentes;
        double percentual = confirmadas == 0 ? 0 : Math.round(presentes * 10000.0 / confirmadas) / 100.0;
        long semInscricao = participacoes.stream().filter(p -> p.getModalidade() == ModalidadeParticipacao.PRESENCIAL_SEM_INSCRICAO).count();
        long ead = participacoes.size() - semInscricao;

        List<RelatorioEventoResponse.SessaoRelatorio> sessoes = sessaoRepository.findByEventoIdOrderByInicioAsc(eventoId).stream().map(s -> {
            List<Inscricao> itens = inscricoes.stream().filter(i -> i.getSessao().getId().equals(s.getId())).toList();
            List<ParticipacaoSessao> extras = participacoes.stream().filter(p -> p.getSessao().getId().equals(s.getId())).toList();
            long c = contar(itens, StatusInscricao.CONFIRMADA);
            long pr = itens.stream().filter(i -> i.getStatus() == StatusInscricao.CONFIRMADA && i.isPresente()).count();
            long si = extras.stream().filter(p -> p.getModalidade() == ModalidadeParticipacao.PRESENCIAL_SEM_INSCRICAO).count();
            long e = extras.size() - si;
            return new RelatorioEventoResponse.SessaoRelatorio(s.getId(), s.getTitulo(), itens.size(), c, pr, c - pr, si, e, pr + si + e);
        }).toList();

        return new RelatorioEventoResponse(eventoId, evento.getTitulo(), inscricoes.size(), confirmadas, espera, canceladas,
                presentes, ausentes, percentual, semInscricao, ead, presentes + semInscricao + ead,
                materialRepository.countByEventoIdAndPublicadoTrue(eventoId), sessoes, participantes(eventoId));
    }

    /* ---------------------------------------------------------------- certificados */

    /** Organizador: certificado de um aluno inscrito que teve presença registrada. */
    @Transactional(readOnly = true)
    public byte[] certificadoInscricao(Long eventoId, Long inscricaoId) {
        Inscricao i = inscricaoRepository.findById(inscricaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscrição não encontrada"));
        if (!i.getSessao().getEvento().getId().equals(eventoId)) {
            throw new ResourceNotFoundException("Inscrição não pertence a este evento");
        }
        return certificadoDeInscricao(i);
    }

    /** O próprio aluno (ou o organizador) baixa o certificado de uma inscrição com presença. */
    @Transactional(readOnly = true)
    public byte[] certificadoInscricao(Long inscricaoId, String email, boolean organizador) {
        Inscricao i = inscricaoRepository.findById(inscricaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscrição não encontrada"));
        if (!organizador && !i.getUsuario().getEmail().equalsIgnoreCase(email)) {
            throw new ForbiddenException("Você só pode emitir os seus próprios certificados.");
        }
        return certificadoDeInscricao(i);
    }

    /** Participação sem inscrição (presencial) ou EaD: o próprio participante ou o organizador. */
    @Transactional(readOnly = true)
    public byte[] certificadoParticipacao(Long participacaoId, String email, boolean organizador) {
        ParticipacaoSessao p = participacaoRepository.findById(participacaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Participação não encontrada"));
        if (!organizador && !p.getEmail().equalsIgnoreCase(email)) {
            throw new ForbiddenException("Você só pode emitir os seus próprios certificados.");
        }
        String forma = p.getModalidade() == ModalidadeParticipacao.EAD_YOUTUBE
                ? "participou a distância, pela transmissão da TV Mackenzie no YouTube, da sessão"
                : "participou presencialmente da sessão";
        return pdf.gerar(p.getNome(), textoSessao(forma, p.getSessao()), localData());
    }

    /** Organizador: certificado de palestrante ou voluntário. */
    @Transactional(readOnly = true)
    public byte[] certificadoParticipante(Long eventoId, Long participanteId) {
        ParticipanteEvento p = participanteRepository.findById(participanteId)
                .orElseThrow(() -> new ResourceNotFoundException("Participante não encontrado"));
        if (!p.getEvento().getId().equals(eventoId)) {
            throw new ResourceNotFoundException("Participante não pertence a este evento");
        }
        Evento e = p.getEvento();
        String papel = switch (p.getTipo()) {
            case PALESTRANTE -> "palestrante";
            case VOLUNTARIO -> "voluntário(a)";
        };
        String funcao = p.getFuncao() == null ? "" : " (" + p.getFuncao() + ")";
        String periodo = e.getInicio().toLocalDate().equals(e.getFim().toLocalDate())
                ? "realizado em " + e.getInicio().format(DATA)
                : "realizado de " + e.getInicio().format(DATA) + " a " + e.getFim().format(DATA);
        String texto = "atuou como " + papel + funcao + " no evento “" + e.getTitulo() + "”, " + periodo + ".";
        return pdf.gerar(p.getNome(), texto, localData());
    }

    private byte[] certificadoDeInscricao(Inscricao i) {
        if (i.getStatus() != StatusInscricao.CONFIRMADA || !i.isPresente()) {
            throw new ConflictException("O certificado exige inscrição confirmada e presença registrada.");
        }
        return pdf.gerar(i.getUsuario().getNome(), textoSessao("participou da sessão", i.getSessao()), localData());
    }

    private String textoSessao(String forma, Sessao s) {
        String local = s.getEspaco().getNome()
                + (s.getEspaco().getCampus() == null ? "" : " – " + s.getEspaco().getCampus().getNome());
        return forma + " “" + s.getTitulo() + "”, parte do evento “" + s.getEvento().getTitulo() + "”, realizada em "
                + s.getInicio().format(DATA) + ", das " + s.getInicio().format(HORA) + " às " + s.getFim().format(HORA)
                + " (" + local + "), com carga horária de " + cargaHoraria(s) + ".";
    }

    private String cargaHoraria(Sessao s) {
        long minutos = Duration.between(s.getInicio(), s.getFim()).toMinutes();
        long h = minutos / 60, m = minutos % 60;
        if (h == 0) return m + " minutos";
        return m == 0 ? h + (h == 1 ? " hora" : " horas") : h + "h" + String.format("%02d", m);
    }

    private String localData() {
        return "São Paulo, " + relogio.agora().format(DATA_EXTENSO) + ".";
    }

    private long contar(List<Inscricao> inscricoes, StatusInscricao status) {
        return inscricoes.stream().filter(i -> i.getStatus() == status).count();
    }

    private Evento validarEvento(Long id) {
        return eventoRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Evento não encontrado"));
    }
}
