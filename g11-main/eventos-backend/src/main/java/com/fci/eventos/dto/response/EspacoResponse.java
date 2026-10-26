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
    private String localizacao;
    private Boolean ativo;

    public static EspacoResponse from(Espaco espaco) {
        return EspacoResponse.builder()
                .id(espaco.getId())
                .nome(espaco.getNome())
                .capacidade(espaco.getCapacidade())
                .localizacao(espaco.getLocalizacao())
                .ativo(espaco.getAtivo())
                .build();
    }
}
