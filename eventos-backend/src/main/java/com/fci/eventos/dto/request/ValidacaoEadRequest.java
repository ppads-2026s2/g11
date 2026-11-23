package com.fci.eventos.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ValidacaoEadRequest {

    @NotBlank(message = "Informe o código exibido na transmissão")
    @Size(max = 20, message = "Código inválido")
    private String codigo;
}
