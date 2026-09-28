package com.fci.eventos.repository;

import com.fci.eventos.model.Sessao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface SessaoRepository extends JpaRepository<Sessao, Long> {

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
