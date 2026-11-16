package com.fci.eventos.repository;

import com.fci.eventos.model.Sessao;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface SessaoRepository extends JpaRepository<Sessao, Long> {

    List<Sessao> findByEventoId(Long eventoId);

    List<Sessao> findByEventoIdOrderByInicioAsc(Long eventoId);

    /** SELECT ... FOR UPDATE: serializa inscrições/cancelamentos concorrentes na mesma sessão. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Sessao s WHERE s.id = :id")
    Optional<Sessao> buscarParaAtualizar(@Param("id") Long id);

    @Query("""
        SELECT s
        FROM Sessao s
        WHERE s.espaco.id = :espacoId
          AND s.id <> :sessaoId
          AND s.inicio < :fim
          AND s.fim > :inicio
    """)
    List<Sessao> buscarConflitos(
            @Param("espacoId") Long espacoId,
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim,
            @Param("sessaoId") Long sessaoId
    );

    @Query("""
        SELECT s
        FROM Sessao s
        WHERE s.espaco.id = :espacoId
          AND s.inicio < :fim
          AND s.fim > :inicio
    """)
    List<Sessao> buscarConflitosComSessao(
            @Param("espacoId") Long espacoId,
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim
    );
}

