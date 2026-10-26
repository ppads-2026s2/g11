package com.fci.eventos.service;

import com.fci.eventos.dto.request.EventoRequest;
import com.fci.eventos.dto.response.EventoResponse;
import com.fci.eventos.exception.ConflictException;
import com.fci.eventos.exception.ResourceNotFoundException;
import com.fci.eventos.model.Espaco;
import com.fci.eventos.model.Evento;
import com.fci.eventos.repository.EspacoRepository;
import com.fci.eventos.repository.EventoRepository;
import com.fci.eventos.repository.SessaoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EventoService {

    private final EventoRepository eventoRepository;
    private final SessaoRepository sessaoRepository;
    private final EspacoRepository espacoRepository;

    public EventoResponse criar(EventoRequest request) {
        validarDatas(request);

        Espaco espaco = buscarEspaco(request.getEspacoId());
        validarEspaco(espaco);
        validarCapacidade(request.getCapacidade(), espaco);

        if (!eventoRepository.buscarConflitosComEvento(
                espaco.getId(),
                request.getInicio(),
                request.getFim()
        ).isEmpty()) {
            throw new ConflictException(
                    "Já existe um evento nesse espaço durante esse horário."
            );
        }
        if (!sessaoRepository.buscarConflitosComSessao(espaco.getId(), request.getInicio(), request.getFim()).isEmpty()) {
            throw new ConflictException("Já existe uma sessão nesse espaço durante esse horário.");
        }

        Evento evento = Evento.builder()
                .titulo(request.getTitulo())
                .descricao(request.getDescricao())
                .categoria(request.getCategoria())
                .inicio(request.getInicio())
                .fim(request.getFim())
                .capacidade(request.getCapacidade())
                .espaco(espaco)
                .build();

        return toResponse(eventoRepository.save(evento));
    }

    public List<EventoResponse> listar() {
        return eventoRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public EventoResponse buscarPorId(Long id) {
        return toResponse(buscar(id));
    }

    public EventoResponse atualizar(Long id, EventoRequest request) {
        validarDatas(request);

        Evento evento = buscar(id);
        Espaco espaco = buscarEspaco(request.getEspacoId());

        validarEspaco(espaco);
        validarCapacidade(request.getCapacidade(), espaco);

        if (!eventoRepository.buscarConflitos(
                espaco.getId(),
                request.getInicio(),
                request.getFim(),
                id
        ).isEmpty()) {
            throw new ConflictException(
                    "Já existe outro evento nesse espaço durante esse horário."
            );
        }
        if (!sessaoRepository.buscarConflitosParaEvento(espaco.getId(), request.getInicio(), request.getFim(), id).isEmpty()) {
            throw new ConflictException("Já existe uma sessão de outro evento nesse espaço durante esse horário.");
        }

        evento.setTitulo(request.getTitulo());
        evento.setDescricao(request.getDescricao());
        evento.setCategoria(request.getCategoria());
        evento.setInicio(request.getInicio());
        evento.setFim(request.getFim());
        evento.setCapacidade(request.getCapacidade());
        evento.setEspaco(espaco);

        return toResponse(eventoRepository.save(evento));
    }

    public void excluir(Long id) {
        eventoRepository.delete(buscar(id));
    }

    private Evento buscar(Long id) {
        return eventoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Evento não encontrado"));
    }

    private Espaco buscarEspaco(Long id) {
        return espacoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Espaço não encontrado"));
    }

    private void validarEspaco(Espaco espaco) {
        if (!Boolean.TRUE.equals(espaco.getAtivo())) {
            throw new ConflictException("O espaço está desativado.");
        }
    }

    private void validarCapacidade(Integer capacidade, Espaco espaco) {
        if (capacidade > espaco.getCapacidade()) {
            throw new ConflictException(
                    "A capacidade do evento é maior que a capacidade do espaço."
            );
        }
    }

    private void validarDatas(EventoRequest request) {
        if (!request.getFim().isAfter(request.getInicio())) {
            throw new ConflictException(
                    "A data final deve ser posterior à data inicial."
            );
        }
    }

    private EventoResponse toResponse(Evento evento) {
        return EventoResponse.builder()
                .id(evento.getId())
                .titulo(evento.getTitulo())
                .descricao(evento.getDescricao())
                .categoria(evento.getCategoria())
                .inicio(evento.getInicio())
                .fim(evento.getFim())
                .capacidade(evento.getCapacidade())
                .espacoId(evento.getEspaco().getId())
                .espacoNome(evento.getEspaco().getNome())
                .build();
    }
}
