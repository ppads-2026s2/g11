package com.fci.eventos.service;

import com.fci.eventos.dto.request.EspacoRequest;
import com.fci.eventos.dto.response.EspacoResponse;
import com.fci.eventos.exception.ResourceNotFoundException;
import com.fci.eventos.model.Espaco;
import com.fci.eventos.repository.EspacoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EspacoService {

    private final EspacoRepository espacoRepository;
    private final CampusService campusService;

    public EspacoResponse criar(EspacoRequest request) {
        Espaco espaco = Espaco.builder()
                .nome(request.getNome().trim())
                .capacidade(request.getCapacidade())
                .tipo(request.getTipo())
                .campus(campusService.buscar(request.getCampusId()))
                .ativo(true)
                .build();

        return EspacoResponse.from(espacoRepository.save(espaco));
    }

    public List<EspacoResponse> listar() {
        return espacoRepository.findAll()
                .stream()
                .map(EspacoResponse::from)
                .toList();
    }

    public EspacoResponse buscarPorId(Long id) {
        return EspacoResponse.from(buscar(id));
    }

    public EspacoResponse atualizar(Long id, EspacoRequest request) {
        Espaco espaco = buscar(id);

        espaco.setNome(request.getNome().trim());
        espaco.setCapacidade(request.getCapacidade());
        espaco.setTipo(request.getTipo());
        espaco.setCampus(campusService.buscar(request.getCampusId()));

        return EspacoResponse.from(espacoRepository.save(espaco));
    }

    public void desativar(Long id) {
        Espaco espaco = buscar(id);
        espaco.setAtivo(false);
        espacoRepository.save(espaco);
    }

    private Espaco buscar(Long id) {
        return espacoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Espaço não encontrado"));
    }
}
