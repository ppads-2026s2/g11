package com.fci.eventos.model;

import com.fci.eventos.model.enums.TipoMaterial;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/** Material de um evento (fotos, slides etc.): arquivo enviado ou link externo. */
@Entity
@Table(name = "materiais")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Material {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "evento_id", nullable = false)
    private Evento evento;

    /** Sessão a que o material se refere (opcional). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sessao_id")
    private Sessao sessao;

    @Column(nullable = false, length = 150)
    private String titulo;

    @Column(length = 1000)
    private String descricao;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TipoMaterial tipo;

    /** Link externo (YouTube, Drive...). Nulo quando o material é um arquivo enviado. */
    @Column(length = 500)
    private String url;

    @Column(name = "nome_arquivo", length = 255)
    private String nomeArquivo;

    @Column(name = "content_type", length = 100)
    private String contentType;

    private Long tamanho;

    /** Só materiais publicados aparecem para os participantes. */
    @Column(nullable = false)
    private boolean publicado;

    @Column(name = "criado_em", nullable = false)
    private LocalDateTime criadoEm;

    @Column(name = "publicado_em")
    private LocalDateTime publicadoEm;
}
