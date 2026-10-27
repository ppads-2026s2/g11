package com.fci.eventos.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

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

    /** Campi onde acontecem as sessões do evento (o evento em si não tem local). */
    private List<String> campi;
    private Integer totalSessoes;
}
