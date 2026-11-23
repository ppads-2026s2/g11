-- Demonstração da fila de espera (rode no SQL Editor do Supabase DEPOIS de dados-exemplo.sql).
-- Cria participantes de demonstração e lota duas sessões, deixando pessoas na fila:
--   * "Revisão de currículo e LinkedIn" (3 vagas): 3 confirmados + 3 em espera
--   * "Oficina: deploy na nuvem em 1 hora" (5 vagas): 5 confirmados + 2 em espera
-- Os participantes NÃO conseguem fazer login: a senha gravada não é um hash válido de propósito.
-- Pode ser executado mais de uma vez (não duplica usuários nem inscrições).

DO $$
DECLARE
    v_sessao BIGINT;
    v_cap    INT;
    v_total  INT;
    v_ordem  INT;
    v_email  TEXT;
    v_resumo TEXT;
BEGIN
    IF NOT EXISTS (SELECT 1 FROM sessoes WHERE titulo = 'Revisão de currículo e LinkedIn') THEN
        RAISE EXCEPTION 'Sessões de exemplo não encontradas: rode dados-exemplo.sql antes.';
    END IF;

    -- Participantes de demonstração (domínio reservado .example: não são e-mails reais)
    INSERT INTO usuarios (nome, email, senha, role)
    SELECT p.nome, p.email, 'demo-sem-login', 'USUARIO'
    FROM (VALUES
        ('Ana Souza',       'ana.souza@demo.example'),
        ('Bruno Lima',      'bruno.lima@demo.example'),
        ('Carla Mendes',    'carla.mendes@demo.example'),
        ('Diego Rocha',     'diego.rocha@demo.example'),
        ('Elisa Ferreira',  'elisa.ferreira@demo.example'),
        ('Felipe Araújo',   'felipe.araujo@demo.example'),
        ('Gabriela Nunes',  'gabriela.nunes@demo.example'),
        ('Henrique Prado',  'henrique.prado@demo.example')
    ) AS p(nome, email)
    WHERE NOT EXISTS (SELECT 1 FROM usuarios u WHERE u.email = p.email);

    -- Em cada sessão, os primeiros ocupam as vagas (CONFIRMADA) e os demais entram na fila
    -- (EM_ESPERA), na ordem de criada_em, que é a ordem usada pela promoção automática.
    FOR v_sessao, v_cap IN
        SELECT s.id, s.capacidade FROM sessoes s
        WHERE s.titulo IN ('Revisão de currículo e LinkedIn', 'Oficina: deploy na nuvem em 1 hora')
    LOOP
        IF EXISTS (SELECT 1 FROM inscricoes i JOIN usuarios u ON u.id = i.usuario_id
                   WHERE i.sessao_id = v_sessao AND u.email LIKE '%@demo.example') THEN
            CONTINUE;  -- já populada em uma execução anterior
        END IF;

        v_total := LEAST(v_cap + CASE WHEN v_cap <= 3 THEN 3 ELSE 2 END, 8);
        v_ordem := 0;

        FOREACH v_email IN ARRAY ARRAY[
            'ana.souza@demo.example', 'bruno.lima@demo.example', 'carla.mendes@demo.example',
            'diego.rocha@demo.example', 'elisa.ferreira@demo.example', 'felipe.araujo@demo.example',
            'gabriela.nunes@demo.example', 'henrique.prado@demo.example']
        LOOP
            EXIT WHEN v_ordem >= v_total;

            -- Conta as vagas realmente ocupadas (inclui quem já se inscreveu pelo site)
            INSERT INTO inscricoes (usuario_id, sessao_id, status, criada_em, atualizada_em)
            SELECT u.id, v_sessao,
                   CASE WHEN (SELECT count(*) FROM inscricoes x
                              WHERE x.sessao_id = v_sessao AND x.status = 'CONFIRMADA') < v_cap
                        THEN 'CONFIRMADA' ELSE 'EM_ESPERA' END,
                   now()::timestamp - interval '2 days' + make_interval(mins => v_ordem),
                   now()::timestamp - interval '2 days' + make_interval(mins => v_ordem)
            FROM usuarios u
            WHERE u.email = v_email;

            v_ordem := v_ordem + 1;
        END LOOP;
    END LOOP;

    SELECT string_agg(format('%s: %s/%s confirmados, %s na fila', titulo, conf, capacidade, fila), ' | ')
    INTO v_resumo
    FROM (
        SELECT s.titulo, s.capacidade,
               count(i.id) FILTER (WHERE i.status = 'CONFIRMADA') AS conf,
               count(i.id) FILTER (WHERE i.status = 'EM_ESPERA')  AS fila
        FROM sessoes s LEFT JOIN inscricoes i ON i.sessao_id = s.id
        WHERE s.titulo IN ('Revisão de currículo e LinkedIn', 'Oficina: deploy na nuvem em 1 hora')
        GROUP BY s.id, s.titulo, s.capacidade
    ) r;

    RAISE NOTICE 'Fila pronta → %', v_resumo;
END
$$;
