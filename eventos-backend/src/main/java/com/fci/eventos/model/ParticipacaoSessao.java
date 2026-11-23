package com.fci.eventos.model;

import com.fci.eventos.model.enums.ModalidadeParticipacao;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Participação em uma sessão sem inscrição prévia: presencial (registrada pelo organizador no dia)
 * ou EaD pela transmissão no YouTube (validada pelo próprio aluno com o código exibido na live).
 */
@Entity
@Table(name = "participacoes_sessao")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ParticipacaoSessao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sessao_id", nullable = false)
    private Sessao sessao;

    /** Conta do participante, quando existe (sempre no EaD; opcional no presencial). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(nullable = false, length = 150)
    private String email;

    /** RA, matrícula ou documento informado na entrada (opcional). */
    @Column(length = 50)
    private String documento;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ModalidadeParticipacao modalidade;

    @Column(name = "registrada_em", nullable = false)
    private LocalDateTime registradaEm;
}
