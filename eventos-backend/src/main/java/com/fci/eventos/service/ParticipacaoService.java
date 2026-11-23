package com.fci.eventos.service;

import com.fci.eventos.config.Relogio;
import com.fci.eventos.dto.request.ParticipacaoPresencialRequest;
import com.fci.eventos.dto.response.ParticipacaoResponse;
import com.fci.eventos.exception.ConflictException;
import com.fci.eventos.exception.ResourceNotFoundException;
import com.fci.eventos.model.Inscricao;
import com.fci.eventos.model.ParticipacaoSessao;
import com.fci.eventos.model.Sessao;
import com.fci.eventos.model.Usuario;
import com.fci.eventos.model.enums.ModalidadeParticipacao;
import com.fci.eventos.model.enums.StatusInscricao;
import com.fci.eventos.repository.EventoRepository;
import com.fci.eventos.repository.InscricaoRepository;
import com.fci.eventos.repository.ParticipacaoSessaoRepository;
import com.fci.eventos.repository.SessaoRepository;
import com.fci.eventos.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static com.fci.eventos.model.enums.ModalidadeParticipacao.EAD_YOUTUBE;
import static com.fci.eventos.model.enums.ModalidadeParticipacao.PRESENCIAL_SEM_INSCRICAO;

@Service
@RequiredArgsConstructor
public class ParticipacaoService {

    /** Prazo, após o término da sessão, para o aluno EaD validar a participação. */
    static final int HORAS_PARA_VALIDAR_EAD = 24;

    private static final List<StatusInscricao> ATIVAS = List.of(StatusInscricao.CONFIRMADA, StatusInscricao.EM_ESPERA);

    private final ParticipacaoSessaoRepository participacaoRepository;
    private final InscricaoRepository inscricaoRepository;
    private final SessaoRepository sessaoRepository;
    private final EventoRepository eventoRepository;
    private final UsuarioRepository usuarioRepository;
    private final Relogio relogio;

    /**
     * Pessoa sem inscrição que compareceu no dia. Só pode ser registrada no dia da sessão e
     * enquanto houver lugar físico no espaço (presentes inscritos + avulsos <= capacidade do espaço).
     */
    @Transactional
    public ParticipacaoResponse registrarPresencial(Long sessaoId, ParticipacaoPresencialRequest request) {
        Sessao sessao = sessaoRepository.buscarParaAtualizar(sessaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Sessão não encontrada"));
        LocalDateTime agora = relogio.agora();
        validarDiaDaSessao(sessao, agora);

        String email = request.getEmail().trim().toLowerCase();
        if (participacaoRepository.existsBySessaoIdAndEmailIgnoreCase(sessaoId, email)) {
            throw new ConflictException("Esta pessoa já tem participação registrada nesta sessão.");
        }

        Optional<Usuario> conta = usuarioRepository.findByEmail(email);
        if (conta.isPresent() && inscricaoRepository
                .findFirstByUsuarioIdAndSessaoIdAndStatusIn(conta.get().getId(), sessaoId, ATIVAS).isPresent()) {
            throw new ConflictException(
                    "Esta pessoa tem inscrição nesta sessão: registre a presença pela lista de inscritos.");
        }

        long presentes = inscricaoRepository.countBySessaoIdAndStatusAndPresenteTrue(sessaoId, StatusInscricao.CONFIRMADA)
                + participacaoRepository.countBySessaoIdAndModalidade(sessaoId, PRESENCIAL_SEM_INSCRICAO);
        int lotacao = sessao.getEspaco().getCapacidade();
        if (presentes >= lotacao) {
            throw new ConflictException("O espaço “" + sessao.getEspaco().getNome()
                    + "” já atingiu a lotação máxima (" + lotacao + " pessoas presentes).");
        }

        ParticipacaoSessao participacao = participacaoRepository.save(ParticipacaoSessao.builder()
                .sessao(sessao)
                .usuario(conta.orElse(null))
                .nome(request.getNome().trim())
                .email(email)
                .documento(textoOuNulo(request.getDocumento()))
                .modalidade(PRESENCIAL_SEM_INSCRICAO)
                .registradaEm(agora)
                .build());

        return toResponse(participacao);
    }

    /**
     * Aluno EaD valida que assistiu pela TV Mackenzie no YouTube informando o código exibido
     * durante a transmissão. Aceito do início da sessão até 24 horas após o término.
     */
    @Transactional
    public ParticipacaoResponse validarEad(Long sessaoId, String codigo, String email) {
        Usuario usuario = usuarioRepository.buscarParaAtualizar(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
        Sessao sessao = sessaoRepository.findById(sessaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Sessão não encontrada"));
        LocalDateTime agora = relogio.agora();

        if (sessao.getCodigoEad() == null) {
            throw new ConflictException("Esta sessão não tem participação EaD pela transmissão.");
        }
        if (agora.isBefore(sessao.getInicio())) {
            throw new ConflictException("A validação EaD abre no início da sessão.");
        }
        if (agora.isAfter(sessao.getFim().plusHours(HORAS_PARA_VALIDAR_EAD))) {
            throw new ConflictException("O prazo para validar a participação EaD terminou ("
                    + HORAS_PARA_VALIDAR_EAD + " horas após o fim da sessão).");
        }
        if (!sessao.getCodigoEad().equalsIgnoreCase(codigo.trim())) {
            throw new ConflictException("Código inválido. Confira o código exibido na transmissão da TV Mackenzie.");
        }
        if (participacaoRepository.existsBySessaoIdAndEmailIgnoreCase(sessaoId, usuario.getEmail())) {
            throw new ConflictException("Sua participação nesta sessão já foi registrada.");
        }
        Optional<Inscricao> inscricao = inscricaoRepository
                .findFirstByUsuarioIdAndSessaoIdAndStatusIn(usuario.getId(), sessaoId, List.of(StatusInscricao.CONFIRMADA));
        if (inscricao.isPresent() && inscricao.get().isPresente()) {
            throw new ConflictException("Sua presença nesta sessão já foi registrada presencialmente.");
        }

        ParticipacaoSessao participacao = participacaoRepository.save(ParticipacaoSessao.builder()
                .sessao(sessao)
                .usuario(usuario)
                .nome(usuario.getNome())
                .email(usuario.getEmail().toLowerCase())
                .modalidade(EAD_YOUTUBE)
                .registradaEm(agora)
                .build());

        return toResponse(participacao);
    }

    @Transactional(readOnly = true)
    public List<ParticipacaoResponse> doEvento(Long eventoId) {
        if (!eventoRepository.existsById(eventoId)) {
            throw new ResourceNotFoundException("Evento não encontrado");
        }
        return participacaoRepository.findBySessaoEventoIdOrderByRegistradaEmAsc(eventoId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ParticipacaoResponse> minhas(String email) {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
        return participacaoRepository.findByUsuarioIdOrderByRegistradaEmDesc(usuario.getId())
                .stream().map(this::toResponse).toList();
    }

    /** O organizador invalida um registro feito por engano (ou uma validação EaD suspeita). */
    @Transactional
    public void remover(Long id) {
        participacaoRepository.delete(participacaoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Participação não encontrada")));
    }

    private void validarDiaDaSessao(Sessao sessao, LocalDateTime agora) {
        if (agora.toLocalDate().isBefore(sessao.getInicio().toLocalDate())
                || agora.toLocalDate().isAfter(sessao.getFim().toLocalDate())) {
            throw new ConflictException("A presença só pode ser registrada no dia da sessão.");
        }
    }

    private String textoOuNulo(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }

    ParticipacaoResponse toResponse(ParticipacaoSessao p) {
        Sessao s = p.getSessao();
        return ParticipacaoResponse.builder()
                .id(p.getId())
                .modalidade(p.getModalidade().name())
                .nome(p.getNome())
                .email(p.getEmail())
                .documento(p.getDocumento())
                .usuarioId(p.getUsuario() == null ? null : p.getUsuario().getId())
                .registradaEm(p.getRegistradaEm())
                .sessaoId(s.getId())
                .sessaoTitulo(s.getTitulo())
                .sessaoInicio(s.getInicio())
                .sessaoFim(s.getFim())
                .espacoNome(s.getEspaco().getNome())
                .campusNome(s.getEspaco().getCampus() == null ? null : s.getEspaco().getCampus().getNome())
                .eventoId(s.getEvento().getId())
                .eventoTitulo(s.getEvento().getTitulo())
                .build();
    }
}
