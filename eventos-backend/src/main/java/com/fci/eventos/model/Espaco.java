package com.fci.eventos.model;

import com.fci.eventos.model.enums.TipoEspaco;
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

    /** Nulo apenas em espaços cadastrados antes da existência de campi. */
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private TipoEspaco tipo;

    /** Nulo apenas em espaços cadastrados antes da existência de campi. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "campus_id")
    private Campus campus;

    @Builder.Default
    @Column(nullable = false)
    private Boolean ativo = true;
}
