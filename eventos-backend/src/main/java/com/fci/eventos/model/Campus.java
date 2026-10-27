package com.fci.eventos.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "campi")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Campus {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 150)
    private String nome;

    @Column(length = 200)
    private String endereco;
}
