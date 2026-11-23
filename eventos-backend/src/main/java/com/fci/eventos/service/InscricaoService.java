package com.fci.eventos.service;

import com.fci.eventos.config.Relogio;
import com.fci.eventos.dto.response.InscricaoResponse;
import com.fci.eventos.exception.ConflictException;
import com.fci.eventos.exception.ForbiddenException;
import com.fci.eventos.exception.ResourceNotFoundException;
import com.fci.eventos.model.Inscricao;
import com.fci.eventos.model.Sessao;
import com.fci.eventos.model.Usuario;
import com.fci.eventos.model.enums.StatusInscricao;
import com.fci.eventos.repository.EventoRepository;
import com.fci.eventos.repository.InscricaoRepository;
import com.fci.eventos.repository.SessaoRepository;
import com.fci.eventos.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static com.fci.eventos.model.enums.StatusInscricao.*;

@Service
@RequiredArgsConstructor
public class InscricaoService {

    private static final List<StatusInscricao> ATIVAS = List.of(CONFIRMADA, EM_ESPERA);
    private static final DateTimeFormatter DATA = DateTimeFormatter.ofPattern("dd/MM");
    private static final DateTimeFormatter HORA = DateTimeFormatter.ofPattern("HH:mm");

    private final InscricaoRepository inscricaoRepository;
    private final SessaoRepository sessaoRepository;
    private final EventoRepository eventoRepository;
    private final UsuarioRepository usuarioRepository;
    private final Relogio relogio;

    /**
     * Confirma a vaga enquanto houver capacidade; depois disso o participante entra na fila.
     * Usuário e sessão ficam bloqueados (SELECT ... FOR UPDATE), sempre nessa ordem, até o fim
     * da transação: duas pessoas nunca disputam a mesma última vaga, e a mesma pessoa não
     * consegue entrar ao mesmo tempo em duas sessões de horários concomitantes.
     */
    @Transactional
    public InscricaoResponse inscrever(Long sessaoId, String email) {
        Usuario usuario = usuarioRepository.buscarParaAtualizar(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
        Sessao sessao = bloquearSessao(sessaoId);
        LocalDateTime agora = relogio.agora();

        if (!agora.isBefore(sessao.getInicio())) {
            throw new ConflictException("As inscrições para esta sessão estão encerradas.");
        }

        inscricaoRepository.findFirstByUsuarioIdAndSessaoIdAndStatusIn(usuario.getId(), sessaoId, ATIVAS)
                .ifPresent(existente -> {
                    throw new ConflictException(existente.getStatus() == CONFIRMADA
                            ? "Você já está inscrito nesta sessão."
                            : "Você já está na fila de espera desta sessão.");
                });

        validarChoqueDeHorario(usuario, sessao);

        long confirmadas = inscricaoRepository.countBySessaoIdAndStatus(sessaoId, CONFIRMADA);
        StatusInscricao status = confirmadas < sessao.getCapacidade() ? CONFIRMADA : EM_ESPERA;

        Inscricao inscricao = inscricaoRepository.save(Inscricao.builder()
                .usuario(usuario)
                .sessao(sessao)
                .status(status)
                .criadaEm(agora)
                .atualizadaEm(agora)
                .build());

        return toResponse(inscricao, posicoesNaFila(sessaoId), agora);
    }

    /** O participante cancela a própria inscrição; o organizador pode cancelar qualquer uma. */
    @Transactional
    public InscricaoResponse cancelar(Long inscricaoId, String email, boolean organizador) {
        Inscricao inscricao = inscricaoRepository.findById(inscricaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscrição não encontrada"));

        if (!organizador && !inscricao.getUsuario().getEmail().equalsIgnoreCase(email)) {
            throw new ForbiddenException("Você só pode cancelar as suas próprias inscrições.");
        }

        Sessao sessao = bloquearSessao(inscricao.getSessao().getId());
        LocalDateTime agora = relogio.agora();

        if (inscricao.getStatus() == CANCELADA) {
            throw new ConflictException("Esta inscrição já está cancelada.");
        }
        if (!organizador && !agora.isBefore(sessao.getInicio())) {
            throw new ConflictException("Não é possível cancelar depois do início da sessão.");
        }

        boolean liberouVaga = inscricao.getStatus() == CONFIRMADA;
        inscricao.setStatus(CANCELADA);
        inscricao.setAtualizadaEm(agora);
        inscricaoRepository.save(inscricao);

        if (liberouVaga) {
            preencherVagas(sessao);
        }

        return toResponse(inscricao, Map.of(), agora);
    }

    /**
     * Promove a fila de espera, por ordem de chegada, enquanto houver vagas.
     * Chamado quando uma vaga é liberada e quando a capacidade da sessão aumenta.
     * A sessão deve estar bloqueada pela transação de quem chama.
     */
    @Transactional
    public int preencherVagas(Sessao sessao) {
        LocalDateTime agora = relogio.agora();
        if (!agora.isBefore(sessao.getInicio())) {
            return 0;
        }

        long confirmadas = inscricaoRepository.countBySessaoIdAndStatus(sessao.getId(), CONFIRMADA);
        int promovidas = 0;

        for (Inscricao naFila : inscricaoRepository.findBySessaoIdAndStatusOrderByCriadaEmAscIdAsc(sessao.getId(), EM_ESPERA)) {
            if (confirmadas >= sessao.getCapacidade()) {
                break;
            }
            naFila.setStatus(CONFIRMADA);
            naFila.setAtualizadaEm(agora);
            confirmadas++;
            promovidas++;
        }

        return promovidas;
    }

    /** Registra o check-in de uma inscrição confirmada. Operação exclusiva do organizador. */
    @Transactional
    public InscricaoResponse registrarPresenca(Long inscricaoId) {
        Inscricao inscricao = inscricaoRepository.findById(inscricaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscrição não encontrada"));

        if (inscricao.getStatus() != CONFIRMADA) {
            throw new ConflictException("Somente participantes com inscrição confirmada podem ter presença registrada.");
        }
        if (inscricao.isPresente()) {
            throw new ConflictException("A presença deste participante já foi registrada.");
        }

        LocalDateTime agora = relogio.agora();
        Sessao sessao = inscricao.getSessao();
        if (agora.toLocalDate().isBefore(sessao.getInicio().toLocalDate())
                || agora.toLocalDate().isAfter(sessao.getFim().toLocalDate())) {
            throw new ConflictException("A presença só pode ser registrada no dia da sessão.");
        }

        inscricao.setPresente(true);
        inscricao.setPresenteEm(agora);
        inscricao.setAtualizadaEm(agora);
        inscricaoRepository.save(inscricao);
        return toResponse(inscricao, Map.of(), agora);
    }

    /** Desfaz um check-in registrado por engano. Operação exclusiva do organizador. */
    @Transactional
    public InscricaoResponse desfazerPresenca(Long inscricaoId) {
        Inscricao inscricao = inscricaoRepository.findById(inscricaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscrição não encontrada"));
        if (!inscricao.isPresente()) {
            throw new ConflictException("Este participante não tem presença registrada.");
        }

        LocalDateTime agora = relogio.agora();
        inscricao.setPresente(false);
        inscricao.setPresenteEm(null);
        inscricao.setAtualizadaEm(agora);
        inscricaoRepository.save(inscricao);
        return toResponse(inscricao, Map.of(), agora);
    }

    @Transactional(readOnly = true)
    public List<InscricaoResponse> minhas(String email) {
        Usuario usuario = buscarUsuario(email);
        return listar(inscricaoRepository.findByUsuarioIdOrderByCriadaEmDesc(usuario.getId()));
    }

    @Transactional(readOnly = true)
    public List<InscricaoResponse> daSessao(Long sessaoId) {
        if (!sessaoRepository.existsById(sessaoId)) {
            throw new ResourceNotFoundException("Sessão não encontrada");
        }
        return listar(inscricaoRepository.findBySessaoIdOrderByCriadaEmAscIdAsc(sessaoId));
    }

    @Transactional(readOnly = true)
    public List<InscricaoResponse> doEvento(Long eventoId) {
        if (!eventoRepository.existsById(eventoId)) {
            throw new ResourceNotFoundException("Evento não encontrado");
        }
        return listar(inscricaoRepository.findBySessaoEventoIdOrderByCriadaEmAscIdAsc(eventoId));
    }

    private List<InscricaoResponse> listar(List<Inscricao> inscricoes) {
        LocalDateTime agora = relogio.agora();
        Map<Long, Map<Long, Integer>> filas = new HashMap<>();

        return inscricoes.stream()
                .map(i -> toResponse(i,
                        i.getStatus() == EM_ESPERA
                                ? filas.computeIfAbsent(i.getSessao().getId(), this::posicoesNaFila)
                                : Map.of(),
                        agora))
                .toList();
    }

    /**
     * Não é possível ter inscrição ativa (confirmada ou na fila) em duas sessões que se sobrepõem.
     * A fila também conta: se a pessoa fosse promovida, ficaria em dois lugares ao mesmo tempo.
     */
    private void validarChoqueDeHorario(Usuario usuario, Sessao sessao) {
        List<Inscricao> choques = inscricaoRepository.buscarChoquesDeHorario(
                usuario.getId(), sessao.getId(), sessao.getInicio(), sessao.getFim(), ATIVAS);

        if (!choques.isEmpty()) {
            Inscricao choque = choques.getFirst();
            Sessao outra = choque.getSessao();
            throw new ConflictException(String.format(
                    "Choque de horário: você %s “%s” (%s), em %s das %s às %s. Cancele essa inscrição para se inscrever nesta sessão.",
                    choque.getStatus() == CONFIRMADA ? "já está inscrito em" : "está na fila de espera de",
                    outra.getTitulo(),
                    outra.getEvento().getTitulo(),
                    outra.getInicio().format(DATA),
                    outra.getInicio().format(HORA),
                    outra.getFim().format(HORA)));
        }
    }

    /** id da inscrição -> posição (1, 2, 3...) na fila de espera da sessão. */
    private Map<Long, Integer> posicoesNaFila(Long sessaoId) {
        Map<Long, Integer> posicoes = new HashMap<>();
        List<Inscricao> fila = inscricaoRepository.findBySessaoIdAndStatusOrderByCriadaEmAscIdAsc(sessaoId, EM_ESPERA);
        for (int i = 0; i < fila.size(); i++) {
            posicoes.put(fila.get(i).getId(), i + 1);
        }
        return posicoes;
    }

    private Sessao bloquearSessao(Long sessaoId) {
        return sessaoRepository.buscarParaAtualizar(sessaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Sessão não encontrada"));
    }

    private Usuario buscarUsuario(String email) {
        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado"));
    }

    private InscricaoResponse toResponse(Inscricao inscricao, Map<Long, Integer> filaDaSessao, LocalDateTime agora) {
        Sessao sessao = inscricao.getSessao();
        Usuario usuario = inscricao.getUsuario();

        String situacao = inscricao.getStatus().name();
        if (inscricao.getStatus() == CONFIRMADA && agora.isAfter(sessao.getFim())) {
            situacao = "CONCLUIDA";
        } else if (inscricao.getStatus() == EM_ESPERA && !agora.isBefore(sessao.getInicio())) {
            situacao = "FILA_ENCERRADA";
        }

        return InscricaoResponse.builder()
                .id(inscricao.getId())
                .status(inscricao.getStatus().name())
                .situacao(situacao)
                .posicaoFila(inscricao.getStatus() == EM_ESPERA ? filaDaSessao.get(inscricao.getId()) : null)
                .criadaEm(inscricao.getCriadaEm())
                .atualizadaEm(inscricao.getAtualizadaEm())
                .presente(inscricao.isPresente())
                .presenteEm(inscricao.getPresenteEm())
                .sessaoId(sessao.getId())
                .sessaoTitulo(sessao.getTitulo())
                .sessaoInicio(sessao.getInicio())
                .sessaoFim(sessao.getFim())
                .espacoNome(sessao.getEspaco().getNome())
                .campusNome(sessao.getEspaco().getCampus() == null ? null : sessao.getEspaco().getCampus().getNome())
                .eventoId(sessao.getEvento().getId())
                .eventoTitulo(sessao.getEvento().getTitulo())
                .usuarioId(usuario.getId())
                .usuarioNome(usuario.getNome())
                .usuarioEmail(usuario.getEmail())
                .build();
    }
}

