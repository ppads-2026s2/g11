package com.fci.eventos.model;

import jakarta.persistence.*;
import lombok.*;

/** Conteúdo binário de um material, separado para que listagens não carreguem os arquivos. */
@Entity
@Table(name = "materiais_arquivos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MaterialArquivo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "material_id", nullable = false, unique = true)
    private Material material;

    @Column(nullable = false)
    private byte[] conteudo;
}
