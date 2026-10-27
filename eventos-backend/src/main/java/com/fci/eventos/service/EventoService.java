package com.fci.eventos.service;

import com.fci.eventos.dto.request.EventoRequest;
import com.fci.eventos.dto.response.EventoResponse;
import com.fci.eventos.exception.ConflictException;
import com.fci.eventos.exception.ResourceNotFoundException;
import com.fci.eventos.model.Evento;
import com.fci.eventos.model.Sessao;
import com.fci.eventos.repository.EventoRepository;
import com.fci.eventos.repository.SessaoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EventoService {

    private final EventoRepository eventoRepository;
    private final SessaoRepository sessaoRepository;

    public EventoResponse criar(EventoRequest request) {
        validarDatas(request);

        Evento evento = Evento.builder()
                .titulo(request.getTitulo())
                .descricao(request.getDescricao())
                .categoria(request.getCategoria())
                .inicio(request.getInicio())
                .fim(request.getFim())
                .capacidade(request.getCapacidade())
                .build();

        return toResponse(eventoRepository.save(evento), List.of());
    }

    public List<EventoResponse> listar() {
        Map<Long, List<Sessao>> sessoesPorEvento = sessaoRepository.findAll()
                .stream()
                .collect(Collectors.groupingBy(s -> s.getEvento().getId()));

        return eventoRepository.findAll()
                .stream()
                .map(e -> toResponse(e, sessoesPorEvento.getOrDefault(e.getId(), List.of())))
                .toList();
    }

    public EventoResponse buscarPorId(Long id) {
        return toResponse(buscar(id), sessaoRepository.findByEventoId(id));
    }

    public EventoResponse atualizar(Long id, EventoRequest request) {
        validarDatas(request);

        Evento evento = buscar(id);
        List<Sessao> sessoes = sessaoRepository.findByEventoId(id);

        // As sessões já cadastradas precisam continuar dentro do novo período
        boolean sessaoFora = sessoes.stream().anyMatch(s ->
                s.getInicio().isBefore(request.getInicio()) || s.getFim().isAfter(request.getFim()));
        if (sessaoFora) {
            throw new ConflictException(
                    "Existem sessões fora do novo período. Ajuste as sessões antes de alterar as datas do evento."
            );
        }

        evento.setTitulo(request.getTitulo());
        evento.setDescricao(request.getDescricao());
        evento.setCategoria(request.getCategoria());
        evento.setInicio(request.getInicio());
        evento.setFim(request.getFim());
        evento.setCapacidade(request.getCapacidade());

        return toResponse(eventoRepository.save(evento), sessoes);
    }

    public void excluir(Long id) {
        eventoRepository.delete(buscar(id));
    }

    private Evento buscar(Long id) {
        return eventoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Evento não encontrado"));
    }

    private void validarDatas(EventoRequest request) {
        if (!request.getFim().isAfter(request.getInicio())) {
            throw new ConflictException(
                    "A data final deve ser posterior à data inicial."
            );
        }
    }

    private EventoResponse toResponse(Evento evento, List<Sessao> sessoes) {
        List<String> campi = sessoes.stream()
                .map(s -> s.getEspaco().getCampus())
                .filter(Objects::nonNull)
                .map(c -> c.getNome())
                .distinct()
                .sorted()
                .toList();

        return EventoResponse.builder()
                .id(evento.getId())
                .titulo(evento.getTitulo())
                .descricao(evento.getDescricao())
                .categoria(evento.getCategoria())
                .inicio(evento.getInicio())
                .fim(evento.getFim())
                .capacidade(evento.getCapacidade())
                .campi(campi)
                .totalSessoes(sessoes.size())
                .build();
    }
}
