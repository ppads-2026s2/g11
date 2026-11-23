package com.fci.eventos.repository;

import com.fci.eventos.model.MaterialArquivo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface MaterialArquivoRepository extends JpaRepository<MaterialArquivo, Long> {

    Optional<MaterialArquivo> findByMaterialId(Long materialId);

    @Modifying
    @Query("DELETE FROM MaterialArquivo a WHERE a.material.id = :materialId")
    void excluirDoMaterial(@Param("materialId") Long materialId);
}
