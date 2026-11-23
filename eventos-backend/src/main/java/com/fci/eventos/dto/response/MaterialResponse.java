package com.fci.eventos.dto.response;

import com.fci.eventos.model.Material;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class MaterialResponse {

    private Long id;
    private Long eventoId;
    private Long sessaoId;
    private String sessaoTitulo;
    private String titulo;
    private String descricao;
    private String tipo;
    private String url;
    private String nomeArquivo;
    private String contentType;
    private Long tamanho;
    private boolean temArquivo;
    private boolean publicado;
    private LocalDateTime criadoEm;
    private LocalDateTime publicadoEm;

    public static MaterialResponse from(Material m) {
        return MaterialResponse.builder()
                .id(m.getId())
                .eventoId(m.getEvento().getId())
                .sessaoId(m.getSessao() == null ? null : m.getSessao().getId())
                .sessaoTitulo(m.getSessao() == null ? null : m.getSessao().getTitulo())
                .titulo(m.getTitulo())
                .descricao(m.getDescricao())
                .tipo(m.getTipo().name())
                .url(m.getUrl())
                .nomeArquivo(m.getNomeArquivo())
                .contentType(m.getContentType())
                .tamanho(m.getTamanho())
                .temArquivo(m.getNomeArquivo() != null)
                .publicado(m.isPublicado())
                .criadoEm(m.getCriadoEm())
                .publicadoEm(m.getPublicadoEm())
                .build();
    }
}
