package com.fci.eventos.model;

import com.fci.eventos.model.enums.StatusInscricao;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "inscricoes", uniqueConstraints = @UniqueConstraint(name = "uk_inscricao_usuario_sessao", columnNames = {"usuario_id", "sessao_id"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Inscricao {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "usuario_id", nullable = false) private Usuario usuario;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "sessao_id", nullable = false) private Sessao sessao;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) private StatusInscricao status;
    @Column(nullable = false) private LocalDateTime criadaEm;
    private LocalDateTime atualizadaEm;
}
