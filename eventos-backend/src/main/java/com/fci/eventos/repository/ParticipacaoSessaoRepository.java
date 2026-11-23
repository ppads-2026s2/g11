package com.fci.eventos.repository;

import com.fci.eventos.model.ParticipacaoSessao;
import com.fci.eventos.model.enums.ModalidadeParticipacao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ParticipacaoSessaoRepository extends JpaRepository<ParticipacaoSessao, Long> {

    List<ParticipacaoSessao> findBySessaoEventoIdOrderByRegistradaEmAsc(Long eventoId);

    List<ParticipacaoSessao> findBySessaoIdOrderByRegistradaEmAsc(Long sessaoId);

    List<ParticipacaoSessao> findByUsuarioIdOrderByRegistradaEmDesc(Long usuarioId);

    boolean existsBySessaoIdAndEmailIgnoreCase(Long sessaoId, String email);

    long countBySessaoIdAndModalidade(Long sessaoId, ModalidadeParticipacao modalidade);
}
