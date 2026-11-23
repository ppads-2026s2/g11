package com.fci.eventos.repository;

import com.fci.eventos.model.Usuario;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByEmail(String email);

    boolean existsByEmail(String email);

    /**
     * SELECT ... FOR UPDATE: serializa as inscrições do mesmo usuário, para que dois pedidos
     * simultâneos em sessões de mesmo horário não passem ambos pela checagem de choque.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT u FROM Usuario u WHERE u.email = :email")
    Optional<Usuario> buscarParaAtualizar(@Param("email") String email);
}
