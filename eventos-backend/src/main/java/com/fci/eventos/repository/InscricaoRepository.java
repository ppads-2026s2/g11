package com.fci.eventos.repository;

import com.fci.eventos.model.Inscricao;
import com.fci.eventos.model.enums.StatusInscricao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface InscricaoRepository extends JpaRepository<Inscricao, Long> {

    long countBySessaoIdAndStatus(Long sessaoId, StatusInscricao status);

    Optional<Inscricao> findFirstByUsuarioIdAndSessaoIdAndStatusIn(
            Long usuarioId, Long sessaoId, Collection<StatusInscricao> status);

    /** Fila de espera na ordem de chegada. */
    List<Inscricao> findBySessaoIdAndStatusOrderByCriadaEmAscIdAsc(Long sessaoId, StatusInscricao status);

    List<Inscricao> findByUsuarioIdOrderByCriadaEmDesc(Long usuarioId);

    List<Inscricao> findBySessaoIdOrderByCriadaEmAscIdAsc(Long sessaoId);

    List<Inscricao> findBySessaoEventoIdOrderByCriadaEmAscIdAsc(Long eventoId);

    /** Linhas [sessaoId, status, total] das inscrições ativas, para montar o quadro de vagas. */
    @Query("""
        SELECT i.sessao.id, i.status, COUNT(i)
        FROM Inscricao i
        WHERE i.status <> com.fci.eventos.model.enums.StatusInscricao.CANCELADA
        GROUP BY i.sessao.id, i.status
    """)
    List<Object[]> contarAtivasPorSessao();

    @Modifying
    @Query("DELETE FROM Inscricao i WHERE i.sessao.id = :sessaoId")
    void excluirDaSessao(@Param("sessaoId") Long sessaoId);
}
