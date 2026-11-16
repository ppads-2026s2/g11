package com.fci.eventos.dto.request;

import com.fci.eventos.model.enums.TipoParticipacao;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ParticipanteEventoRequest(
        @NotBlank @Size(max = 150) String nome,
        @NotBlank @Email @Size(max = 150) String email,
        @NotNull TipoParticipacao tipo,
        @Size(max = 150) String funcao
) {}
