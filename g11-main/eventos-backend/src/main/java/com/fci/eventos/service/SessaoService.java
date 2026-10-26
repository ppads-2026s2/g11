package com.fci.eventos.service;

import com.fci.eventos.dto.request.SessaoRequest;
import com.fci.eventos.dto.response.SessaoResponse;
import com.fci.eventos.exception.ConflictException;
import com.fci.eventos.exception.ResourceNotFoundException;
import com.fci.eventos.model.Espaco;
import com.fci.eventos.model.Evento;
import com.fci.eventos.model.Sessao;
import com.fci.eventos.repository.EspacoRepository;
import com.fci.eventos.repository.EventoRepository;
import com.fci.eventos.repository.SessaoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SessaoService {

    private final SessaoRepository sessaoRepository;
    private final EventoRepository eventoRepository;
    private final EspacoRepository espacoRepository;

    public SessaoResponse criar(SessaoRequest request) {
        validarDatas(request);

        Evento evento = buscarEvento(request.getEventoId());
        Espaco espaco = buscarEspaco(request.getEspacoId());

        validarEspaco(espaco);
        validarCapacidade(request.getCapacidade(), espaco);
        validarDentroDoEvento(request, evento);
        validarConflitos(request, espaco, evento);

        Sessao sessao = Sessao.builder()
                .titulo(request.getTitulo())
                .descricao(request.getDescricao())
                .inicio(request.getInicio())
                .fim(request.getFim())
                .capacidade(request.getCapacidade())
                .evento(evento)
                .espaco(espaco)
                .build();

        return toResponse(sessaoRepository.save(sessao));
    }

    public List<SessaoResponse> listar() {
        return sessaoRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public SessaoResponse buscarPorId(Long id) {
        return toResponse(buscar(id));
    }

    public SessaoResponse atualizar(Long id, SessaoRequest request) {
        validarDatas(request);

        Sessao sessao = buscar(id);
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

        validarConflitoComEvento(espaco, request, evento);

        sessao.setTitulo(request.getTitulo());
        sessao.setDescricao(request.getDescricao());
        sessao.setInicio(request.getInicio());
        sessao.setFim(request.getFim());
        sessao.setCapacidade(request.getCapacidade());
        sessao.setEvento(evento);
        sessao.setEspaco(espaco);

        return toResponse(sessaoRepository.save(sessao));
    }

    public void excluir(Long id) {
        sessaoRepository.delete(buscar(id));
    }

    private void validarConflitos(SessaoRequest request, Espaco espaco, Evento evento) {
        if (!sessaoRepository.buscarConflitosComSessao(
                espaco.getId(),
                request.getInicio(),
                request.getFim()
        ).isEmpty()) {
            throw new ConflictException(
                    "Já existe uma sessão nesse espaço durante esse horário."
            );
        }

        validarConflitoComEvento(espaco, request, evento);
    }

    private void validarConflitoComEvento(Espaco espaco, SessaoRequest request, Evento eventoPai) {
        if (!eventoRepository.buscarConflitosParaSessao(
                espaco.getId(),
                request.getInicio(),
                request.getFim(),
                eventoPai.getId()
        ).isEmpty()) {
            throw new ConflictException(
                    "O espaço já está reservado por um evento nesse horário."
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
                .build();
    }
}
