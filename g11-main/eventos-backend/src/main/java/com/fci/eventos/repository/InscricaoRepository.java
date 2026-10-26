package com.fci.eventos.repository;
import com.fci.eventos.model.Inscricao;
import com.fci.eventos.model.enums.StatusInscricao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
public interface InscricaoRepository extends JpaRepository<Inscricao, Long> {
  Optional<Inscricao> findByUsuarioIdAndSessaoId(Long usuarioId, Long sessaoId);
  List<Inscricao> findByUsuarioIdOrderByCriadaEmDesc(Long usuarioId);
  List<Inscricao> findBySessaoIdOrderByCriadaEmAsc(Long sessaoId);
  @Query("select i from Inscricao i where i.sessao.evento.id = :eventoId order by i.criadaEm asc, i.id asc")
  List<Inscricao> listarPorEvento(@Param("eventoId") Long eventoId);
  long countBySessaoIdAndStatus(Long sessaoId, StatusInscricao status);
  @Query("select i from Inscricao i where i.sessao.id = :sessaoId and i.status = :status order by i.criadaEm asc, i.id asc")
  List<Inscricao> fila(@Param("sessaoId") Long sessaoId, @Param("status") StatusInscricao status);
}
