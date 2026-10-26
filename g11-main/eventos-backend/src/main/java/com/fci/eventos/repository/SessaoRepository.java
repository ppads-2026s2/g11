package com.fci.eventos.repository;

import com.fci.eventos.model.Sessao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface SessaoRepository extends JpaRepository<Sessao, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from Sessao s where s.id = :id")
    Optional<Sessao> findByIdForUpdate(@Param("id") Long id);

    @Query("""
        SELECT s
        FROM Sessao s
        WHERE s.espaco.id = :espacoId
          AND s.evento.id <> :eventoPaiId
          AND s.inicio < :fim
          AND s.fim > :inicio
    """)
    List<Sessao> buscarConflitosParaEvento(
            @Param("espacoId") Long espacoId,
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim,
            @Param("eventoPaiId") Long eventoPaiId
    );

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
