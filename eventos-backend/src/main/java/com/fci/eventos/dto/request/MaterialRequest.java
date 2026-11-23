package com.fci.eventos.dto.request;

import com.fci.eventos.model.enums.TipoMaterial;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class MaterialRequest {

    @NotBlank(message = "Título é obrigatório")
    @Size(max = 150, message = "Título deve ter no máximo 150 caracteres")
    private String titulo;

    @Size(max = 1000, message = "Descrição deve ter no máximo 1000 caracteres")
    private String descricao;

    @NotNull(message = "Tipo é obrigatório")
    private TipoMaterial tipo;

    /** Sessão do evento a que o material se refere (opcional). */
    private Long sessaoId;

    /** Link externo; obrigatório quando nenhum arquivo é enviado. */
    @Size(max = 500, message = "Link deve ter no máximo 500 caracteres")
    @Pattern(regexp = "^$|^https?://\\S+$", message = "Informe um link começando com http:// ou https://")
    private String url;

    private boolean publicar;
}
