package com.fci.eventos.repository;

import com.fci.eventos.model.Material;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MaterialRepository extends JpaRepository<Material, Long> {

    List<Material> findByEventoIdOrderByCriadoEmDesc(Long eventoId);

    List<Material> findByEventoIdAndPublicadoTrueOrderByPublicadoEmDesc(Long eventoId);

    long countByEventoIdAndPublicadoTrue(Long eventoId);
}
