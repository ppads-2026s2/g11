-- Dados de exemplo: campi, espaços, eventos e sessões (rode no SQL Editor do Supabase).
-- Rode DEPOIS do deploy que introduziu campi (a aplicação cria as tabelas/colunas ao subir).
-- Pode ser executado mais de uma vez: só insere o que ainda não existe e, se a versão antiga
-- deste script já tiver sido usada, apenas associa os espaços existentes ao campus e ao tipo.
-- Regras respeitadas: sessões dentro do período do evento, sem conflito de horário no mesmo
-- espaço e com capacidade <= capacidade do espaço. O evento não tem local próprio.

DO $$
BEGIN
    INSERT INTO campi (nome, endereco) VALUES
        ('Campus Higienópolis', 'Rua da Consolação, 930 - São Paulo/SP'),
        ('Campus Alphaville',   'Av. Mackenzie, 905 - Barueri/SP'),
        ('Campus Campinas',     'Av. Brasil, 1220 - Campinas/SP')
    ON CONFLICT (nome) DO NOTHING;

    -- Espaços: atualiza os que já existem (versão antiga do script) e cria os que faltam
    WITH dados (nome, capacidade, tipo, campus, ativo) AS (VALUES
        ('Hall do Prédio 31',            300, 'OUTRO',       'Campus Higienópolis', true),
        ('Auditório Ruy Barbosa',        200, 'AUDITORIO',   'Campus Higienópolis', true),
        ('Sala 101',                      40, 'SALA',        'Campus Higienópolis', true),
        ('Laboratório de Informática 3',  30, 'LABORATORIO', 'Campus Higienópolis', true),
        ('Sala de Reuniões 205',          12, 'SALA',        'Campus Higienópolis', false),
        ('Anfiteatro Bloco B',           120, 'AUDITORIO',   'Campus Alphaville',   true),
        ('Laboratório de Redes',          25, 'LABORATORIO', 'Campus Alphaville',   true),
        ('Sala 12',                       45, 'SALA',        'Campus Campinas',     true)
    ),
    atualizados AS (
        UPDATE espacos e
        SET tipo = d.tipo, campus_id = (SELECT id FROM campi WHERE nome = d.campus)
        FROM dados d
        WHERE e.nome = d.nome
        RETURNING e.nome
    )
    INSERT INTO espacos (nome, capacidade, tipo, campus_id, ativo)
    SELECT d.nome, d.capacidade, d.tipo, (SELECT id FROM campi WHERE nome = d.campus), d.ativo
    FROM dados d
    WHERE d.nome NOT IN (SELECT nome FROM atualizados)
      AND NOT EXISTS (SELECT 1 FROM espacos e WHERE e.nome = d.nome);

    -- Eventos (sem local: o local é de cada sessão)
    INSERT INTO eventos (titulo, descricao, categoria, inicio, fim, capacidade)
    SELECT v.titulo, v.descricao, v.categoria, v.inicio::timestamp, v.fim::timestamp, v.capacidade
    FROM (VALUES
        ('Semana de Tecnologia FCI',
         'Três dias de palestras e oficinas sobre IA, nuvem, segurança e desenvolvimento de software, em dois campi.',
         'Palestra', '2026-11-09 08:00', '2026-11-11 18:00', 400),
        ('Workshop de Carreira em TI',
         'Currículo, LinkedIn, entrevistas técnicas e conversa com recrutadores de empresas parceiras.',
         'Workshop', '2026-11-18 13:00', '2026-11-18 18:00', 80),
        ('Hackathon Cidades Inteligentes',
         '24 horas para criar soluções para mobilidade, energia e serviços públicos. Equipes de até 5 pessoas.',
         'Competição', '2026-11-28 09:00', '2026-11-29 09:00', 120),
        ('Ciclo de Palestras: Ciência de Dados',
         'Casos reais de dados em saúde, finanças e varejo, com profissionais do mercado.',
         'Palestra', '2026-12-03 18:30', '2026-12-03 22:00', 150),
        ('Encontro de Egressos 2026',
         'Ex-alunos contam suas trajetórias profissionais. (Evento já realizado, para o histórico.)',
         'Encontro', '2026-10-10 19:00', '2026-10-10 22:00', 120)
    ) AS v(titulo, descricao, categoria, inicio, fim, capacidade)
    WHERE NOT EXISTS (SELECT 1 FROM eventos e WHERE e.titulo = v.titulo);

    -- Sessões (cada uma com campus + espaço)
    INSERT INTO sessoes (titulo, descricao, inicio, fim, capacidade, evento_id, espaco_id)
    SELECT s.titulo, s.descricao, s.inicio::timestamp, s.fim::timestamp, s.capacidade,
           (SELECT id FROM eventos WHERE titulo = s.evento),
           (SELECT id FROM espacos WHERE nome = s.espaco)
    FROM (VALUES
        -- Semana de Tecnologia (09 a 11/11) - Higienópolis e Alphaville
        ('Abertura: o futuro da IA generativa', 'Palestra de abertura com panorama de modelos de linguagem e seus usos.',
         '2026-11-09 09:00', '2026-11-09 10:30', 200, 'Semana de Tecnologia FCI', 'Auditório Ruy Barbosa'),
        ('Oficina: APIs com Spring Boot', 'Mão na massa: do zero a uma API REST com autenticação JWT. Traga seu notebook.',
         '2026-11-09 14:00', '2026-11-09 17:00', 25, 'Semana de Tecnologia FCI', 'Laboratório de Informática 3'),
        ('Segurança ofensiva para iniciantes', 'Como pensam os atacantes e como proteger aplicações web.',
         '2026-11-10 09:00', '2026-11-10 10:30', 120, 'Semana de Tecnologia FCI', 'Anfiteatro Bloco B'),
        ('Oficina: deploy na nuvem em 1 hora', 'Publicando front e back gratuitamente. Vagas bem limitadas!',
         '2026-11-10 14:00', '2026-11-10 15:00', 5, 'Semana de Tecnologia FCI', 'Laboratório de Redes'),
        ('Mesa-redonda: mulheres na tecnologia', 'Conversa com profissionais sobre carreira, liderança e inclusão.',
         '2026-11-11 10:00', '2026-11-11 11:30', 200, 'Semana de Tecnologia FCI', 'Auditório Ruy Barbosa'),
        ('Encerramento e premiação', 'Resultado dos desafios da semana e sorteio de brindes.',
         '2026-11-11 16:00', '2026-11-11 17:30', 300, 'Semana de Tecnologia FCI', 'Hall do Prédio 31'),
        -- Workshop de Carreira (18/11) - Higienópolis
        ('Revisão de currículo e LinkedIn', 'Atendimento em pequenos grupos com recrutadores.',
         '2026-11-18 13:30', '2026-11-18 15:00', 3, 'Workshop de Carreira em TI', 'Sala 101'),
        ('Simulação de entrevista técnica', 'Entrevistas simuladas com feedback individual.',
         '2026-11-18 15:30', '2026-11-18 17:30', 40, 'Workshop de Carreira em TI', 'Sala 101'),
        -- Hackathon (28 a 29/11) - Alphaville
        ('Kickoff e formação de equipes', 'Apresentação dos desafios e das regras.',
         '2026-11-28 09:00', '2026-11-28 10:00', 120, 'Hackathon Cidades Inteligentes', 'Anfiteatro Bloco B'),
        ('Mentoria: validação de ideias', 'Mentores ajudam as equipes a refinar o problema e o MVP.',
         '2026-11-28 14:00', '2026-11-28 16:00', 25, 'Hackathon Cidades Inteligentes', 'Laboratório de Redes'),
        ('Pitch final', 'Cada equipe tem 5 minutos para apresentar a solução à banca.',
         '2026-11-29 07:00', '2026-11-29 09:00', 120, 'Hackathon Cidades Inteligentes', 'Anfiteatro Bloco B'),
        -- Ciência de Dados (03/12) - Campinas e Higienópolis
        ('Dados na saúde: predição de internações', 'Como hospitais usam aprendizado de máquina para planejar leitos.',
         '2026-12-03 18:30', '2026-12-03 20:00', 45, 'Ciclo de Palestras: Ciência de Dados', 'Sala 12'),
        ('Do Excel ao Python: primeiros passos', 'Oficina introdutória de análise de dados com pandas.',
         '2026-12-03 20:15', '2026-12-03 22:00', 30, 'Ciclo de Palestras: Ciência de Dados', 'Laboratório de Informática 3'),
        -- Egressos (já realizado)
        ('Trajetórias: da FCI ao mercado', 'Painel com egressos de diferentes turmas.',
         '2026-10-10 19:30', '2026-10-10 21:30', 120, 'Encontro de Egressos 2026', 'Anfiteatro Bloco B')
    ) AS s(titulo, descricao, inicio, fim, capacidade, evento, espaco)
    WHERE NOT EXISTS (
        SELECT 1 FROM sessoes x JOIN eventos e ON e.id = x.evento_id
        WHERE x.titulo = s.titulo AND e.titulo = s.evento
    );

    -- Sprint 4: sessão com transmissão pela TV Mackenzie e código para validação EaD
    UPDATE sessoes
    SET transmissao_url = 'https://www.youtube.com/@tvmackenzie',
        codigo_ead = 'FCI2026'
    WHERE titulo = 'Abertura: o futuro da IA generativa' AND codigo_ead IS NULL;

    RAISE NOTICE 'Dados de exemplo prontos: % campi, % espaços, % eventos, % sessões no banco.',
        (SELECT count(*) FROM campi), (SELECT count(*) FROM espacos),
        (SELECT count(*) FROM eventos), (SELECT count(*) FROM sessoes);
END
$$;
