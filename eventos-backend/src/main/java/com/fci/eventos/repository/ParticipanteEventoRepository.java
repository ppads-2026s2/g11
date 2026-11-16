package com.fci.eventos.repository;

import com.fci.eventos.model.ParticipanteEvento;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ParticipanteEventoRepository extends JpaRepository<ParticipanteEvento, Long> {
    List<ParticipanteEvento> findByEventoIdOrderByNomeAsc(Long eventoId);
}
