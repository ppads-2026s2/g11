package com.fci.eventos.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class EventoResponse {

    private Long id;
    private String titulo;
    private String descricao;
    private String categoria;
    private LocalDateTime inicio;
    private LocalDateTime fim;
    private Integer capacidade;
    private Long espacoId;
    private String espacoNome;
}
