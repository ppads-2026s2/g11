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

    public EspacoResponse criar(EspacoRequest request) {
        Espaco espaco = Espaco.builder()
                .nome(request.getNome())
                .capacidade(request.getCapacidade())
                .localizacao(request.getLocalizacao())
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

        espaco.setNome(request.getNome());
        espaco.setCapacidade(request.getCapacidade());
        espaco.setLocalizacao(request.getLocalizacao());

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
