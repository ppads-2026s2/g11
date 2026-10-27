package com.fci.eventos.service;

import com.fci.eventos.dto.request.CampusRequest;
import com.fci.eventos.dto.response.CampusResponse;
import com.fci.eventos.exception.ConflictException;
import com.fci.eventos.exception.ResourceNotFoundException;
import com.fci.eventos.model.Campus;
import com.fci.eventos.repository.CampusRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CampusService {

    private final CampusRepository campusRepository;

    public CampusResponse criar(CampusRequest request) {
        String nome = request.getNome().trim();
        if (campusRepository.existsByNomeIgnoreCase(nome)) {
            throw new ConflictException("Já existe um campus com este nome.");
        }

        Campus campus = Campus.builder()
                .nome(nome)
                .endereco(textoOuNulo(request.getEndereco()))
                .build();

        return CampusResponse.from(campusRepository.save(campus));
    }

    public List<CampusResponse> listar() {
        return campusRepository.findAll()
                .stream()
                .sorted(Comparator.comparing(Campus::getNome, String.CASE_INSENSITIVE_ORDER))
                .map(CampusResponse::from)
                .toList();
    }

    public CampusResponse atualizar(Long id, CampusRequest request) {
        Campus campus = buscar(id);
        String nome = request.getNome().trim();
        if (campusRepository.existsByNomeIgnoreCaseAndIdNot(nome, id)) {
            throw new ConflictException("Já existe um campus com este nome.");
        }

        campus.setNome(nome);
        campus.setEndereco(textoOuNulo(request.getEndereco()));

        return CampusResponse.from(campusRepository.save(campus));
    }

    public Campus buscar(Long id) {
        return campusRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campus não encontrado"));
    }

    private String textoOuNulo(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }
}
