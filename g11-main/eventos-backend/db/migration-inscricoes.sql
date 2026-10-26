-- Execute no PostgreSQL existente antes de iniciar a versão atualizada (ddl-auto=validate).
CREATE TABLE IF NOT EXISTS inscricoes (
    id BIGSERIAL PRIMARY KEY,
    usuario_id BIGINT NOT NULL REFERENCES usuarios(id),
    sessao_id BIGINT NOT NULL REFERENCES sessoes(id),
    status VARCHAR(20) NOT NULL CHECK (status IN ('CONFIRMADA', 'FILA_ESPERA', 'CANCELADA')),
    criada_em TIMESTAMP NOT NULL,
    atualizada_em TIMESTAMP NULL,
    CONSTRAINT uk_inscricao_usuario_sessao UNIQUE (usuario_id, sessao_id)
);
CREATE INDEX IF NOT EXISTS idx_inscricoes_sessao_status_fila ON inscricoes(sessao_id, status, criada_em);
