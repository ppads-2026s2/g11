package com.fci.eventos.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ParticipacaoResponse {

    private Long id;
    private String modalidade;
    private String nome;
    private String email;
    private String documento;
    private Long usuarioId;
    private LocalDateTime registradaEm;

    private Long sessaoId;
    private String sessaoTitulo;
    private LocalDateTime sessaoInicio;
    private LocalDateTime sessaoFim;
    private String espacoNome;
    private String campusNome;
    private Long eventoId;
    private String eventoTitulo;
}
