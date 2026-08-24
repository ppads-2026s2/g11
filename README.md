# g11

# Visão e Escopo do Projeto

## Sistema de Gestão de Eventos e Auditórios — Auditório Inteligente

**Versão:** 2.0  
**Disciplina:** Práticas Profissionais em Análise e Desenvolvimento de Sistemas  
**Semestre:** 2026/2  
**Unidade demandante:** Faculdade de Computação e Informática (FCI)  
**Natureza:** Projeto extensionista  
**Documento-base para desenvolvimento**

## 1. Visão do produto

### 1.1 Contexto e problema

Instituições de ensino realizam palestras, seminários, semanas acadêmicas, oficinas, workshops e outros eventos que exigem coordenação de espaços, horários, vagas, inscrições, presença e certificação. Quando essas atividades são tratadas por ferramentas desconectadas ou procedimentos manuais, a organização tende a enfrentar conflitos de agenda, dificuldade para controlar lotação e filas de espera, registro de presença pouco confiável e maior esforço para emitir certificados.

Na FCI, os eventos também são divulgados por canais distintos, como WhatsApp e Moodle de atividades complementares. Apesar desse esforço, parte da comunidade pode não tomar conhecimento das atividades a tempo. Isso reduz o alcance das iniciativas e pode deixar vagas ociosas. Como exemplo apresentado na gravação, um evento sobre gêmeos digitais urbanos recebeu 33 participantes em uma sala com capacidade para 60 pessoas.

O projeto propõe uma solução integrada para apoiar todo o ciclo operacional dos eventos acadêmicos: planejamento, reserva do auditório, divulgação, descoberta pelo público, inscrição, fila de espera, controle de presença e certificação.

### 1.2 Declaração de visão

Para organizadores e participantes de eventos acadêmicos que precisam administrar espaços, vagas e participação de forma coordenada, o **Sistema de Gestão de Eventos e Auditórios — Auditório Inteligente** é uma plataforma que centraliza a criação e a divulgação de eventos, a alocação de auditórios, as inscrições, o controle de presença e a certificação.

Diferentemente de controles manuais, ferramentas isoladas e informações dispersas em vários canais, a solução mantém essas atividades relacionadas em um fluxo único e consistente, permitindo que a comunidade consulte a programação da FCI e gerencie suas inscrições com facilidade.

### 1.3 Missão do produto

Centralizar e tornar mais eficiente a gestão e a divulgação dos eventos da FCI, facilitando o acesso da comunidade às oportunidades acadêmicas e extensionistas, melhorando o aproveitamento dos espaços e vagas disponíveis e reduzindo o esforço operacional dos organizadores.

### 1.4 Objetivos

- Reduzir o esforço operacional necessário para organizar eventos acadêmicos.
- Evitar conflitos de uso de auditórios e apoiar a escolha de espaços compatíveis com o público esperado.
- Centralizar a divulgação dos eventos promovidos pela FCI.
- Permitir que o público descubra eventos por data, tema ou categoria.
- Controlar automaticamente as vagas e o tratamento de eventos lotados.
- Dar ao participante uma visão clara de suas inscrições e de sua situação em cada evento.
- Facilitar a realização e o cancelamento de inscrições.
- Registrar a presença de forma rápida e auditável.
- Automatizar a emissão de certificados para participantes que efetivamente compareceram.
- Permitir que organizadores acompanhem informações sobre eventos, inscrições, presença e certificação.
- Apoiar a Coordenação de Extensão no acompanhamento dos eventos e das atividades complementares.
- Entregar uma solução com potencial de implantação institucional a partir de 2027.

### 1.5 Stakeholders

| Stakeholder | Papel e interesse no projeto |
|---|---|
| Direção da FCI | Patrocínio e acompanhamento institucional da iniciativa; representada na apresentação pela professora Daniela. |
| Coordenação de Extensão | Área demandante e responsável pelo acompanhamento dos eventos; representada pela professora Cássia. |
| Apoio da Coordenação de Extensão | Apoio aos eventos e ao registro de atividades complementares; representado pela professora Elisângela. |
| Professores Fábio Lopes e Thomaz | Orientação e acompanhamento das turmas responsáveis pelo desenvolvimento. |
| Estudantes das turmas 5H e 5J | Desenvolvimento das propostas concorrentes durante o semestre. |
| Administradores e organizadores | Gestão de locais, eventos, inscrições, presenças e certificados. |
| Participantes | Consulta de eventos, realização e cancelamento de inscrições, check-in e obtenção de certificados. |
| Comunidade acadêmica | Beneficiária das atividades acadêmicas e extensionistas da FCI. |

### 1.6 Perfis de usuário

| Perfil | Responsabilidades e necessidades principais |
|---|---|
| Administrador/Organizador | Cadastra e administra auditórios; cria e gerencia eventos; consulta a disponibilidade dos espaços; acompanha vagas, inscrições e filas; realiza check-in; acompanha presenças e certificados. |
| Participante | Consulta e filtra eventos; realiza e cancela inscrições; acompanha inscrição confirmada ou fila de espera; apresenta sua identificação para check-in; consulta e obtém certificados. |
| Gestor da extensão | Supervisiona a divulgação e a realização dos eventos, acompanha a participação e apoia o registro de atividades complementares. |

### 1.7 Perspectiva do produto

A solução deve ser entendida como um sistema de apoio à gestão do ciclo de eventos e à sua divulgação para a comunidade. A forma de implementação é deliberadamente aberta: a equipe poderá decidir como estruturar a aplicação e em quais plataformas disponibilizá-la, desde que preserve os fluxos funcionais e as regras de negócio essenciais descritos neste documento.

Os canais atuais de divulgação poderão continuar em uso. Inicialmente, a plataforma deverá complementá-los, funcionando como fonte centralizada e confiável da programação.

## 2. Escopo funcional

### 2.1 Funcionalidades incluídas no escopo

#### F01 — Acesso e perfis de usuário

- Permitir que usuários acessem o sistema de forma identificada.
- Distinguir, no mínimo, os perfis Administrador/Organizador e Participante.
- Restringir operações administrativas aos usuários autorizados.

#### F02 — Cadastro e gestão de auditórios ou locais

- Permitir ao administrador cadastrar, consultar, alterar e desativar locais utilizados em eventos.
- Registrar, no mínimo, nome ou identificação, capacidade e informações de localização.
- Permitir registrar indisponibilidades ou bloqueios de agenda.

#### F03 — Consulta de disponibilidade de locais

- Permitir consultar locais disponíveis para uma data e um intervalo de horário.
- Considerar a capacidade necessária para o público esperado.
- Retornar somente locais compatíveis com o horário e, quando informada, com a capacidade requerida.
- Informar quando não houver local disponível que atenda aos critérios.

#### F04 — Cadastro e gestão de eventos

- Permitir criar, consultar, alterar, publicar e encerrar eventos.
- Registrar título, descrição, categoria, data, horário de início e término, local e quantidade de vagas.
- Permitir organizar um evento principal com subeventos, como palestras ou sessões vinculadas.
- Apresentar estados como aberto, lotado, encerrado ou realizado.
- Impedir a associação de eventos ao mesmo local em horários conflitantes.

#### F05 — Catálogo, busca e consulta de eventos

- Apresentar aos participantes os eventos disponíveis e futuros.
- Exibir informações suficientes para a decisão de inscrição, incluindo tema, categoria, data, horário, local e situação das vagas.
- Permitir acessar os detalhes do evento e, quando existirem, seus subeventos.
- Permitir filtrar eventos por data e categorias como palestra, oficina e workshop.
- Organizar a programação de forma que o participante possa descobrir o que acontecerá em determinado período.

#### F06 — Inscrição em eventos

- Permitir que um participante se inscreva em um evento aberto.
- Confirmar imediatamente a inscrição enquanto houver vagas.
- Impedir inscrições duplicadas do mesmo participante no mesmo evento.
- Impedir novas inscrições em eventos encerrados, fechados ou realizados.
- Permitir o cancelamento da inscrição quando aplicável.

#### F07 — Fila de espera

- Quando as vagas estiverem esgotadas, permitir que o participante ingresse em uma fila de espera.
- Preservar a ordem de entrada na fila.
- Promover automaticamente participantes da fila quando novas vagas forem liberadas.
- Atualizar a situação do participante de “em espera” para “confirmado” após a promoção.

#### F08 — Área do participante

- Permitir que o participante consulte suas inscrições e reservas.
- Exibir o estado de cada participação, como confirmado, em fila de espera, cancelado ou concluído.
- Disponibilizar, quando cabível, o recurso necessário para check-in e acesso aos certificados.
- Disponibilizar o link de acesso no dia da atividade, quando o evento for remoto ou híbrido.

#### F09 — Controle de presença/check-in

- Disponibilizar para cada inscrição confirmada um identificador individual de check-in, apresentado como QR Code ou mecanismo equivalente.
- Quando disponível, utilizar o chip identificador do crachá do aluno como forma principal de check-in.
- Permitir ao administrador validar esse identificador no momento do evento.
- Aceitar o check-in somente para participante inscrito no evento correspondente.
- Impedir que o mesmo identificador seja utilizado mais de uma vez.
- Registrar a presença e o horário em que o check-in foi efetuado.
- Informar claramente se o check-in foi aceito ou rejeitado.

#### F10 — Certificados

- Gerar certificado de participação apenas para quem tiver presença registrada.
- Incluir nome do participante, evento, data e carga horária.
- Associar ao certificado um código único de verificação.
- Permitir ao participante acessar ou obter seu certificado.
- Permitir que a organização confira a validade do certificado por meio de seu código.

#### F11 — Acompanhamento administrativo básico

- Permitir ao administrador consultar eventos, inscritos e participantes presentes.
- Apresentar contagens úteis à operação, como vagas, inscritos, pessoas em espera, presenças e certificados emitidos.
- Permitir ajustes administrativos, como alteração da quantidade de vagas.
- Apoiar o acompanhamento de eventos e o registro das atividades complementares pela Coordenação de Extensão.

#### F12 — Informações de localização

- Informar prédio, sala e outras orientações necessárias para chegar ao evento.
- Como extensão desejável, apresentar um mapa do campus com indicação visual do prédio ou da entrada.

### 2.2 Regras de negócio essenciais

| Regra | Descrição |
|---|---|
| RN01 | Um local não pode receber dois eventos com horários sobrepostos. |
| RN02 | A capacidade do local deve ser considerada na escolha do espaço para o evento. |
| RN03 | O número de inscrições confirmadas não deve ultrapassar a quantidade de vagas definida para o evento. |
| RN04 | Quando não houver vagas, novas solicitações devem ser encaminhadas para a fila de espera, se ela estiver habilitada. |
| RN05 | A promoção da fila de espera deve respeitar a ordem de entrada. |
| RN06 | Um participante não pode possuir mais de uma inscrição ativa no mesmo evento. |
| RN07 | Somente inscrições confirmadas podem resultar em check-in válido. |
| RN08 | Um check-in já registrado não pode ser contabilizado novamente. |
| RN09 | Somente participantes com presença registrada podem receber certificado. |
| RN10 | Cada certificado deve possuir um identificador único que permita sua conferência posterior. |
| RN11 | Somente eventos publicados devem aparecer no catálogo dos participantes. |
| RN12 | Eventos encerrados, fechados ou realizados não devem aceitar novas inscrições. |

### 2.3 Funcionalidades desejáveis e integrações futuras

Os itens abaixo complementam a experiência, mas dependem de priorização, viabilidade técnica ou acesso à infraestrutura institucional:

- Integração com o cadastro institucional para identificar automaticamente RA, nome e unidade, evitando solicitar dados já conhecidos pela Universidade.
- Exibição de mapa do campus com indicação do prédio, sala ou entrada do evento.
- Notificações por e-mail, SMS ou push para confirmação de inscrição, promoção da fila, lembretes e liberação de certificados.
- Relatórios analíticos avançados, dashboards históricos, gráficos e exportação em múltiplos formatos.
- Portal público automatizado para validação de certificados por terceiros.
- Integração com sistemas institucionais de atividades complementares.

### 2.4 Fora do escopo obrigatório

- Recursos financeiros, venda de ingressos, pagamentos ou cobrança de inscrições.
- Escolha de assentos pagos ou outras funções comerciais de plataformas de entretenimento.
- Substituição imediata de todos os canais atuais de divulgação da FCI.
- Integrações institucionais sem autorização, documentação, acesso e infraestrutura fornecidos pela Universidade.
- Funcionalidades desejáveis relacionadas na seção 2.3, quando não priorizadas para a primeira entrega.

### 2.5 Fluxos mínimos que a solução deve demonstrar

#### Fluxo A — Planejamento de evento

O administrador cadastra um local, consulta sua disponibilidade, cria um evento com data, horário, capacidade e vagas e associa o local sem gerar conflito de agenda.

#### Fluxo B — Descoberta e inscrição com vaga

Um participante consulta ou filtra o catálogo, abre os detalhes de um evento e realiza a inscrição. O sistema confirma a vaga e passa a exibir o evento em sua área pessoal.

#### Fluxo C — Evento lotado e fila de espera

Com o evento lotado, um novo participante entra na fila. Quando uma vaga é liberada, o primeiro participante elegível é promovido automaticamente.

#### Fluxo D — Cancelamento

Um participante consulta suas reservas e cancela uma inscrição quando não puder comparecer. A vaga liberada é disponibilizada ou utilizada para promover o primeiro participante da fila de espera.

#### Fluxo E — Presença

No período apropriado, um participante confirmado apresenta seu identificador de check-in. O administrador valida o identificador e o sistema registra a presença, rejeitando reutilizações.

#### Fluxo F — Certificação

Após o evento, um participante com presença registrada acessa seu certificado, que contém um código único passível de conferência pela organização.

## 3. Requisitos não funcionais

| ID | Requisito | Prioridade |
|---|---|---|
| RNF01 | A interface deve ser responsiva e adequada a computadores e dispositivos móveis. | Essencial |
| RNF02 | Os fluxos de consulta, inscrição, cancelamento e check-in devem ser simples e compreensíveis. | Essencial |
| RNF03 | O acesso às funções administrativas deve ser restrito a usuários autorizados. | Essencial |
| RNF04 | O sistema deve proteger dados pessoais e observar as políticas institucionais e a legislação aplicável. | Essencial |
| RNF05 | As operações relevantes devem ser registradas para proporcionar rastreabilidade administrativa. | Essencial |
| RNF06 | A arquitetura deve favorecer manutenção e evolução para uma possível implantação institucional. | Essencial |
| RNF07 | A aplicação deve seguir boas práticas de acessibilidade digital. | Essencial |

## 4. Premissas, limites e restrições

1. O projeto será desenvolvido durante o segundo semestre de 2026 pelas turmas 5H e 5J.
2. As equipes trabalharão sobre o mesmo problema, e o melhor produto será selecionado ao final do semestre.
3. A proposta escolhida deverá possuir condições de ser implantada para uso a partir de 2027.
4. Integrações com sistemas institucionais dependem de autorização, documentação, acesso e infraestrutura disponibilizados pela Universidade.
5. A solução não realizará operações financeiras.
6. WhatsApp, Moodle e outros canais existentes poderão continuar em uso durante a adoção da plataforma.
7. Os requisitos serão refinados e validados com os stakeholders ao longo do projeto.

## 5. Principais entregáveis

1. Documento de visão e escopo atualizado.
2. Especificação e priorização dos requisitos.
3. Protótipo navegável da experiência do usuário.
4. Projeto técnico da solução e modelo de dados.
5. Aplicação funcional que demonstre os fluxos mínimos definidos neste documento.
6. Testes e evidências de validação com usuários ou stakeholders.
7. Documentação de implantação, operação e manutenção.
8. Apresentação final do produto aos stakeholders em dezembro de 2026.

## 6. Critérios de sucesso

O projeto será considerado bem-sucedido se:

1. centralizar de forma clara a programação de eventos da FCI;
2. impedir conflitos de agenda e respeitar a capacidade dos locais;
3. permitir que um participante encontre um evento e conclua sua inscrição sem assistência;
4. controlar vagas e fila de espera de acordo com as regras definidas;
5. permitir consulta e cancelamento de inscrições;
6. registrar a presença de maneira confiável e impedir check-ins duplicados;
7. emitir certificado somente para participantes com presença registrada;
8. oferecer aos responsáveis um fluxo viável de gestão e acompanhamento;
9. demonstrar potencial para ampliar a divulgação e o aproveitamento das vagas;
10. atender às expectativas dos stakeholders e apresentar viabilidade de implantação em 2027.

## 7. Riscos iniciais

| Risco | Impacto | Estratégia inicial de tratamento |
|---|---|---|
| Indisponibilidade de integração com cadastros institucionais | Preenchimento repetido de dados e autenticação separada | Projetar a solução para funcionar sem integração e manter pontos de extensão para adoção futura. |
| Requisitos distintos entre stakeholders | Mudanças tardias e perda de foco | Realizar validações frequentes e registrar decisões de escopo. |
| Prazo restrito ao semestre | Redução da qualidade ou de funcionalidades | Priorizar os fluxos mínimos e as regras essenciais. |
| Baixa adoção pela comunidade | Benefício institucional limitado | Criar experiência simples e planejar divulgação integrada aos canais já utilizados. |
| Tratamento inadequado de dados pessoais | Riscos de privacidade e institucionais | Coletar somente dados necessários, restringir acessos e seguir as políticas aplicáveis. |
| Falha no controle de presença ou certificados | Registros e certificados inválidos | Manter identificadores únicos, rastreabilidade e testes específicos desses fluxos. |

## 8. Cronograma macro

| Marco | Resultado esperado | Período previsto |
|---|---|---|
| Visão e descoberta | Validação do problema, stakeholders e escopo | Início de 2026/2 |
| Requisitos e prototipação | Requisitos priorizados e protótipo validado | Primeira metade do semestre |
| Desenvolvimento incremental | Funcionalidades essenciais implementadas e testadas | Ao longo do semestre |
| Validação e estabilização | Correções, testes e preparação para demonstração | Final do semestre |
| Apresentação e seleção | Demonstração aos stakeholders e escolha do melhor produto | Dezembro de 2026 |
| Implantação da proposta selecionada | Preparação para uso institucional | A partir de 2027 |

## 9. Glossário

| Termo | Definição |
|---|---|
| FCI | Faculdade de Computação e Informática. |
| Evento | Atividade acadêmica ou extensionista divulgada e administrada pela plataforma. |
| Subevento/Sessão | Parte de um evento com tema, data e horário próprios. |
| Reserva/Inscrição | Registro da intenção do usuário de participar de um evento ou sessão. |
| Check-in | Validação da presença do participante no evento. |
| STI | Evento da FCI citado na apresentação como exemplo de programação. |
| AI Talks | Série recorrente de palestras sobre inteligência artificial citada como exemplo. |
| RA | Registro Acadêmico do estudante. |

## 10. Histórico de revisões

| Versão | Data | Descrição |
|---|---|---|
| 1.0 | — | Documento-base do Sistema de Gestão de Eventos e Auditórios. |
| 2.0 | 23/08/2026 | Preservação do escopo da V1 e complementação com o contexto, os stakeholders e as necessidades apresentados na gravação do projeto Auditório Inteligente. |
