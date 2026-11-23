package com.fci.eventos.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class SessaoResponse {

    private Long id;
    private String titulo;
    private String descricao;
    private LocalDateTime inicio;
    private LocalDateTime fim;
    private Integer capacidade;
    private Long eventoId;
    private String eventoTitulo;
    private Long espacoId;
    private String espacoNome;
    private String espacoTipo;
    private Long campusId;
    private String campusNome;

    /** Transmissão pela TV Mackenzie (YouTube); o código EaD só é exposto ao organizador. */
    private String transmissaoUrl;
    private Boolean eadHabilitado;

    /** Inscrições confirmadas, pessoas na fila e vagas restantes. */
    private Long inscritos;
    private Long emEspera;
    private Long vagasDisponiveis;
}
