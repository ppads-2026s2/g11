package com.fci.eventos.model;

import com.fci.eventos.model.enums.TipoParticipacao;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "participantes_evento")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ParticipanteEvento {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "evento_id", nullable = false)
    private Evento evento;
    @Column(nullable = false, length = 150) private String nome;
    @Column(nullable = false, length = 150) private String email;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private TipoParticipacao tipo;
    @Column(length = 150) private String funcao;
    @Column(name = "criado_em", nullable = false) private LocalDateTime criadoEm;
}
