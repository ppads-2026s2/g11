package com.fci.eventos.service;

import com.fci.eventos.dto.request.SessaoRequest;
import com.fci.eventos.dto.response.SessaoResponse;
import com.fci.eventos.exception.ConflictException;
import com.fci.eventos.exception.ResourceNotFoundException;
import com.fci.eventos.model.Espaco;
import com.fci.eventos.model.Evento;
import com.fci.eventos.model.Sessao;
import com.fci.eventos.repository.EspacoRepository;
import com.fci.eventos.model.enums.StatusInscricao;
import com.fci.eventos.repository.EventoRepository;
import com.fci.eventos.repository.InscricaoRepository;
import com.fci.eventos.repository.SessaoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SessaoService {

    private final SessaoRepository sessaoRepository;
    private final EventoRepository eventoRepository;
    private final EspacoRepository espacoRepository;
    private final InscricaoRepository inscricaoRepository;
    private final InscricaoService inscricaoService;

    public SessaoResponse criar(SessaoRequest request) {
        validarDatas(request);

        Evento evento = buscarEvento(request.getEventoId());
        Espaco espaco = buscarEspaco(request.getEspacoId());

        validarEspaco(espaco);
        validarCapacidade(request.getCapacidade(), espaco);
        validarDentroDoEvento(request, evento);
        validarConflitoComSessoes(request, espaco);

        Sessao sessao = Sessao.builder()
                .titulo(request.getTitulo())
                .descricao(request.getDescricao())
                .inicio(request.getInicio())
                .fim(request.getFim())
                .capacidade(request.getCapacidade())
                .evento(evento)
                .espaco(espaco)
                .transmissaoUrl(textoOuNulo(request.getTransmissaoUrl()))
                .codigoEad(codigoOuNulo(request.getCodigoEad()))
                .build();

        return toResponse(sessaoRepository.save(sessao));
    }

    public List<SessaoResponse> listar(Long eventoId) {
        List<Sessao> sessoes = eventoId == null ? sessaoRepository.findAll() : sessaoRepository.findByEventoId(eventoId);

        // Uma única consulta agregada para o quadro de vagas de todas as sessões
        Map<Long, long[]> contagens = new HashMap<>();
        for (Object[] linha : inscricaoRepository.contarAtivasPorSessao()) {
            long[] c = contagens.computeIfAbsent((Long) linha[0], id -> new long[2]);
            c[linha[1] == StatusInscricao.CONFIRMADA ? 0 : 1] = (Long) linha[2];
        }

        return sessoes.stream()
                .map(s -> {
                    long[] c = contagens.getOrDefault(s.getId(), new long[2]);
                    return toResponse(s, c[0], c[1]);
                })
                .toList();
    }

    public SessaoResponse buscarPorId(Long id) {
        return toResponse(buscar(id));
    }

    @Transactional
    public SessaoResponse atualizar(Long id, SessaoRequest request) {
        validarDatas(request);

        Sessao sessao = sessaoRepository.buscarParaAtualizar(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sessão não encontrada"));
        Evento evento = buscarEvento(request.getEventoId());
        Espaco espaco = buscarEspaco(request.getEspacoId());

        validarEspaco(espaco);
        validarCapacidade(request.getCapacidade(), espaco);
        validarDentroDoEvento(request, evento);

        if (!sessaoRepository.buscarConflitos(
                espaco.getId(),
                request.getInicio(),
                request.getFim(),
                id
        ).isEmpty()) {
            throw new ConflictException(
                    "Já existe outra sessão nesse espaço durante esse horário."
            );
        }

        long confirmadas = inscricaoRepository.countBySessaoIdAndStatus(id, StatusInscricao.CONFIRMADA);
        if (request.getCapacidade() < confirmadas) {
            throw new ConflictException(
                    "A capacidade não pode ser menor que o número de inscritos confirmados (" + confirmadas + ")."
            );
        }

        sessao.setTitulo(request.getTitulo());
        sessao.setDescricao(request.getDescricao());
        sessao.setInicio(request.getInicio());
        sessao.setFim(request.getFim());
        sessao.setCapacidade(request.getCapacidade());
        sessao.setEvento(evento);
        sessao.setEspaco(espaco);
        sessao.setTransmissaoUrl(textoOuNulo(request.getTransmissaoUrl()));
        sessao.setCodigoEad(codigoOuNulo(request.getCodigoEad()));

        Sessao salva = sessaoRepository.save(sessao);

        // Se a capacidade aumentou, a fila de espera é promovida automaticamente
        inscricaoService.preencherVagas(salva);

        return toResponse(salva);
    }

    @Transactional
    public void excluir(Long id) {
        Sessao sessao = buscar(id);
        inscricaoRepository.excluirDaSessao(id);
        sessaoRepository.delete(sessao);
    }

    private void validarConflitoComSessoes(SessaoRequest request, Espaco espaco) {
        if (!sessaoRepository.buscarConflitosComSessao(
                espaco.getId(),
                request.getInicio(),
                request.getFim()
        ).isEmpty()) {
            throw new ConflictException(
                    "Já existe uma sessão nesse espaço durante esse horário."
            );
        }
    }

    private void validarDentroDoEvento(SessaoRequest request, Evento evento) {
        if (request.getInicio().isBefore(evento.getInicio())
                || request.getFim().isAfter(evento.getFim())) {
            throw new ConflictException(
                    "A sessão deve ocorrer dentro do período do evento."
            );
        }
    }

    private void validarDatas(SessaoRequest request) {
        if (!request.getFim().isAfter(request.getInicio())) {
            throw new ConflictException(
                    "A data final deve ser posterior à data inicial."
            );
        }
    }

    private void validarCapacidade(Integer capacidade, Espaco espaco) {
        if (capacidade > espaco.getCapacidade()) {
            throw new ConflictException(
                    "A capacidade da sessão é maior que a capacidade do espaço."
            );
        }
    }

    private void validarEspaco(Espaco espaco) {
        if (!Boolean.TRUE.equals(espaco.getAtivo())) {
            throw new ConflictException("O espaço está desativado.");
        }
    }

    private Evento buscarEvento(Long id) {
        return eventoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Evento não encontrado"));
    }

    private Espaco buscarEspaco(Long id) {
        return espacoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Espaço não encontrado"));
    }

    private Sessao buscar(Long id) {
        return sessaoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sessão não encontrada"));
    }

    private SessaoResponse toResponse(Sessao sessao) {
        if (sessao.getId() == null) {
            return toResponse(sessao, 0, 0);
        }
        return toResponse(sessao,
                inscricaoRepository.countBySessaoIdAndStatus(sessao.getId(), StatusInscricao.CONFIRMADA),
                inscricaoRepository.countBySessaoIdAndStatus(sessao.getId(), StatusInscricao.EM_ESPERA));
    }

    private SessaoResponse toResponse(Sessao sessao, long inscritos, long emEspera) {
        return SessaoResponse.builder()
                .id(sessao.getId())
                .titulo(sessao.getTitulo())
                .descricao(sessao.getDescricao())
                .inicio(sessao.getInicio())
                .fim(sessao.getFim())
                .capacidade(sessao.getCapacidade())
                .eventoId(sessao.getEvento().getId())
                .eventoTitulo(sessao.getEvento().getTitulo())
                .espacoId(sessao.getEspaco().getId())
                .espacoNome(sessao.getEspaco().getNome())
                .espacoTipo(sessao.getEspaco().getTipo() == null ? null : sessao.getEspaco().getTipo().name())
                .campusId(sessao.getEspaco().getCampus() == null ? null : sessao.getEspaco().getCampus().getId())
                .campusNome(sessao.getEspaco().getCampus() == null ? null : sessao.getEspaco().getCampus().getNome())
                .inscritos(inscritos)
                .emEspera(emEspera)
                .vagasDisponiveis(Math.max(0, sessao.getCapacidade() - inscritos))
                .transmissaoUrl(sessao.getTransmissaoUrl())
                .eadHabilitado(sessao.getCodigoEad() != null)
                .build();
    }

    /** Código EaD da sessão (somente organizador; restrito a ADMIN no SecurityConfig). */
    public String codigoEad(Long id) {
        return buscar(id).getCodigoEad();
    }

    private String textoOuNulo(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }

    private String codigoOuNulo(String codigo) {
        return codigo == null || codigo.isBlank() ? null : codigo.trim().toUpperCase();
    }
}
