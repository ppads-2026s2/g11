package com.fci.eventos.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "espacos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Espaco {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(nullable = false)
    private Integer capacidade;

    @Column(nullable = false, length = 200)
    private String localizacao;

    @Builder.Default
    @Column(nullable = false)
    private Boolean ativo = true;
}
