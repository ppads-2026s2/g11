package com.fci.eventos.dto.response;

import com.fci.eventos.model.Espaco;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class EspacoResponse {

    private Long id;
    private String nome;
    private Integer capacidade;
    private String tipo;
    private Long campusId;
    private String campusNome;
    private Boolean ativo;

    public static EspacoResponse from(Espaco espaco) {
        return EspacoResponse.builder()
                .id(espaco.getId())
                .nome(espaco.getNome())
                .capacidade(espaco.getCapacidade())
                .tipo(espaco.getTipo() == null ? null : espaco.getTipo().name())
                .campusId(espaco.getCampus() == null ? null : espaco.getCampus().getId())
                .campusNome(espaco.getCampus() == null ? null : espaco.getCampus().getNome())
                .ativo(espaco.getAtivo())
                .build();
    }
}
