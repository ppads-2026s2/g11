package com.fci.eventos.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class InscricaoResponse {

    private Long id;

    /** Status gravado: CONFIRMADA, EM_ESPERA ou CANCELADA. */
    private String status;

    /**
     * Situação exibida ao participante: o status gravado, ou CONCLUIDA (confirmada e sessão
     * encerrada) ou FILA_ENCERRADA (ainda em espera quando a sessão começou).
     */
    private String situacao;

    /** Posição na fila de espera (1 = próximo a ser promovido); nulo fora da fila. */
    private Integer posicaoFila;

    private LocalDateTime criadaEm;
    private LocalDateTime atualizadaEm;

    private boolean presente;
    private LocalDateTime presenteEm;

    private Long sessaoId;
    private String sessaoTitulo;
    private LocalDateTime sessaoInicio;
    private LocalDateTime sessaoFim;
    private String espacoNome;
    private String campusNome;
    private Long eventoId;
    private String eventoTitulo;

    private Long usuarioId;
    private String usuarioNome;
    private String usuarioEmail;
}

