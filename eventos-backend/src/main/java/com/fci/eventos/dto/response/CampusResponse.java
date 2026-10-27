package com.fci.eventos.dto.response;

import com.fci.eventos.model.Campus;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CampusResponse {

    private Long id;
    private String nome;
    private String endereco;

    public static CampusResponse from(Campus campus) {
        return CampusResponse.builder()
                .id(campus.getId())
                .nome(campus.getNome())
                .endereco(campus.getEndereco())
                .build();
    }
}
