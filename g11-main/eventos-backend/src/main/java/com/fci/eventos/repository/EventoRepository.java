package com.fci.eventos.repository;

import com.fci.eventos.model.Evento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface EventoRepository extends JpaRepository<Evento, Long> {

    @Query("""
        SELECT e
        FROM Evento e
        WHERE e.espaco.id = :espacoId
          AND e.id <> :eventoId
          AND e.inicio < :fim
          AND e.fim > :inicio
    """)
    List<Evento> buscarConflitos(
            @Param("espacoId") Long espacoId,
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim,
            @Param("eventoId") Long eventoId
    );

    @Query("""
        SELECT e
        FROM Evento e
        WHERE e.espaco.id = :espacoId
          AND e.id <> :eventoPaiId
          AND e.inicio < :fim
          AND e.fim > :inicio
    """)
    List<Evento> buscarConflitosParaSessao(
            @Param("espacoId") Long espacoId,
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim,
            @Param("eventoPaiId") Long eventoPaiId
    );

    @Query("""
        SELECT e
        FROM Evento e
        WHERE e.espaco.id = :espacoId
          AND e.inicio < :fim
          AND e.fim > :inicio
    """)
    List<Evento> buscarConflitosComEvento(
            @Param("espacoId") Long espacoId,
            @Param("inicio") LocalDateTime inicio,
            @Param("fim") LocalDateTime fim
    );
}
