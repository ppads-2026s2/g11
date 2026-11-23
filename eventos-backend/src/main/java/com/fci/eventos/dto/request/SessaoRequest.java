package com.fci.eventos.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class SessaoRequest {

    @NotBlank(message = "Título é obrigatório")
    @Size(max = 150, message = "Título deve ter no máximo 150 caracteres")
    private String titulo;

    @Size(max = 2000, message = "Descrição deve ter no máximo 2000 caracteres")
    private String descricao;

    @NotNull(message = "Data inicial é obrigatória")
    private LocalDateTime inicio;

    @NotNull(message = "Data final é obrigatória")
    private LocalDateTime fim;

    @NotNull(message = "Capacidade é obrigatória")
    @Min(value = 1, message = "Capacidade deve ser maior que zero")
    private Integer capacidade;

    @NotNull(message = "Evento é obrigatório")
    private Long eventoId;

    @NotNull(message = "Espaço é obrigatório")
    private Long espacoId;

    @Size(max = 500, message = "Link deve ter no máximo 500 caracteres")
    @Pattern(regexp = "^$|^https?://\\S+$", message = "Informe um link começando com http:// ou https://")
    private String transmissaoUrl;

    @Size(max = 20, message = "Código deve ter no máximo 20 caracteres")
    @Pattern(regexp = "^$|^[A-Za-z0-9]{4,20}$", message = "O código deve ter de 4 a 20 letras ou números")
    private String codigoEad;
}
