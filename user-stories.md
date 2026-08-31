User Stories — Sistema de Gestão de Eventos e Auditórios - Auditório Inteligente
________________________________________
US01 — Acessar o sistema
Papel: Usuário
Objetivo: Acessar o sistema de forma identificada de acordo com seu perfil.
Benefício: Garantir que cada usuário tenha acesso às funcionalidades correspondentes às suas permissões.
User Story:
Como usuário, quero acessar o sistema de forma identificada para utilizar as funcionalidades disponíveis para o meu perfil.
Critérios de aceitação:
•	O sistema deve permitir que o usuário informe suas credenciais de acesso.
•	O sistema deve identificar o perfil do usuário após a autenticação.
•	Usuários autorizados devem conseguir acessar as funcionalidades correspondentes ao seu perfil.
•	Usuários não autorizados não devem conseguir acessar funcionalidades administrativas.
•	Em caso de credenciais inválidas, o sistema deve informar que o acesso não foi realizado.
•	O sistema deve impedir o acesso às funcionalidades do sistema quando a autenticação não for concluída.
Prioridade: Must
Telas/fluxos relacionados:
•	Tela de login
•	Tela inicial/dashboard
•	Controle de acesso por perfil
________________________________________
US02 — Cadastrar e gerenciar auditórios
Papel: Administrador/Organizador
Objetivo: Cadastrar e manter os locais utilizados para realização dos eventos.
Benefício: Permitir que os organizadores tenham controle sobre os espaços disponíveis para os eventos.
User Story:
Como administrador/organizador, quero cadastrar e gerenciar auditórios e locais para disponibilizar os espaços para a realização de eventos.
Critérios de aceitação:
•	O administrador deve conseguir cadastrar um novo local.
•	O cadastro deve permitir informar, no mínimo, nome ou identificação, capacidade e localização.
•	O administrador deve conseguir consultar os locais cadastrados.
•	O administrador deve conseguir alterar as informações de um local.
•	O administrador deve conseguir desativar um local.
•	O sistema deve permitir registrar indisponibilidades ou bloqueios de agenda.
•	Um local desativado ou indisponível não deve ser apresentado como opção disponível para novos eventos.
•	O sistema deve impedir o cadastro sem as informações obrigatórias.
Prioridade: Must
Telas/fluxos relacionados:
•	Lista de auditórios
•	Cadastro de auditório
•	Edição de auditório
•	Detalhes do auditório
•	Bloqueio/indisponibilidade de agenda
________________________________________
US03 — Consultar disponibilidade de auditórios
Papel: Administrador/Organizador
Objetivo: Encontrar um local adequado para a realização de um evento.
Benefício: Evitar conflitos de agenda e escolher um espaço compatível com o público esperado.
User Story:
Como administrador/organizador, quero consultar a disponibilidade dos auditórios para escolher um local compatível com a data, horário e capacidade necessária para o evento.
Critérios de aceitação:
•	O usuário deve conseguir informar a data e o intervalo de horário desejado.
•	O usuário deve poder informar a capacidade necessária para o evento.
•	O sistema deve apresentar somente locais disponíveis no período informado.
•	Quando informada uma capacidade, o sistema deve apresentar somente locais com capacidade compatível.
•	O sistema não deve apresentar locais que estejam bloqueados ou ocupados no período.
•	O sistema deve impedir a associação de dois eventos com horários sobrepostos no mesmo local.
•	Caso não exista local compatível, o sistema deve informar que não há disponibilidade para os critérios selecionados.
Prioridade: Must
Telas/fluxos relacionados:
•	Consulta de disponibilidade
•	Calendário/agenda dos auditórios
•	Resultado da busca
•	Seleção de auditório
________________________________________
US04 — Criar e configurar evento
Papel: Administrador/Organizador
Objetivo: Criar um evento com suas informações e associá-lo a um local adequado.
Benefício: Permitir o planejamento e a organização dos eventos acadêmicos.
User Story:
Como administrador/organizador, quero criar um evento informando suas características, horário, local e quantidade de vagas para planejar sua realização.
Critérios de aceitação:
•	O sistema deve permitir informar título, descrição e categoria do evento.
•	O sistema deve permitir informar data, horário de início e término.
•	O sistema deve permitir selecionar o local do evento.
•	O sistema deve permitir definir a quantidade de vagas.
•	O sistema deve considerar a capacidade do local na configuração das vagas.
•	O sistema deve impedir a associação do evento a um local que possua conflito de horário.
•	O sistema deve permitir organizar um evento principal com subeventos ou sessões vinculadas.
•	O sistema deve validar os campos obrigatórios antes de concluir o cadastro.
•	Após o cadastro, o evento deve permanecer em um estado adequado para posterior publicação.
Prioridade: Must
Telas/fluxos relacionados:
•	Dashboard administrativo
•	Cadastro de evento
•	Seleção de auditório
•	Configuração de vagas
•	Cadastro de subevento/sessão
________________________________________
US05 — Publicar e gerenciar evento
Papel: Administrador/Organizador
Objetivo: Controlar o ciclo de vida e as informações de um evento.
Benefício: Manter a programação atualizada e disponibilizar informações corretas aos participantes.
User Story:
Como administrador/organizador, quero editar, publicar e encerrar eventos para manter suas informações atualizadas durante todo o ciclo de realização.
Critérios de aceitação:
•	O administrador deve conseguir consultar seus eventos.
•	O administrador deve conseguir alterar informações de um evento quando permitido.
•	O administrador deve conseguir publicar um evento.
•	Somente eventos publicados devem aparecer no catálogo dos participantes.
•	O sistema deve apresentar o estado do evento, como aberto, lotado, encerrado ou realizado.
•	O administrador deve conseguir encerrar um evento.
•	Eventos encerrados, fechados ou realizados não devem aceitar novas inscrições.
•	Alterações que gerem conflito de local ou horário devem ser rejeitadas pelo sistema.
Prioridade: Must
Telas/fluxos relacionados:
•	Lista de eventos administrativos
•	Detalhes do evento
•	Edição de evento
•	Publicação
•	Encerramento
________________________________________
US06 — Consultar e filtrar eventos
Papel: Participante
Objetivo: Encontrar eventos de seu interesse.
Benefício: Facilitar a descoberta das atividades acadêmicas e extensionistas da FCI.
User Story:
Como participante, quero consultar e filtrar os eventos disponíveis por data e categoria para encontrar atividades de meu interesse.
Critérios de aceitação:
•	O sistema deve apresentar eventos publicados e futuros.
•	O participante deve conseguir visualizar a programação disponível.
•	O sistema deve permitir filtrar eventos por data.
•	O sistema deve permitir filtrar eventos por categoria, como palestra, oficina e workshop.
•	O sistema deve apresentar informações suficientes para identificar o evento, incluindo tema, categoria, data, horário e situação das vagas.
•	O sistema deve permitir acessar os detalhes de um evento.
•	Caso não existam eventos para os filtros selecionados, o sistema deve informar que nenhum evento foi encontrado.
Prioridade: Must
Telas/fluxos relacionados:
•	Catálogo de eventos
•	Busca
•	Filtros
•	Calendário/programação
•	Resultado da busca
________________________________________
US07 — Visualizar detalhes do evento
Papel: Participante
Objetivo: Consultar as informações necessárias antes de realizar uma inscrição.
Benefício: Permitir que o participante tome uma decisão sobre sua participação.
User Story:
Como participante, quero visualizar os detalhes de um evento para verificar suas informações antes de realizar minha inscrição.
Critérios de aceitação:
•	O sistema deve apresentar o título e a descrição do evento.
•	O sistema deve apresentar categoria, data e horários.
•	O sistema deve apresentar prédio, sala ou outras informações de localização.
•	O sistema deve apresentar a situação das vagas.
•	O sistema deve apresentar a opção de inscrição quando o evento estiver aberto.
•	O sistema deve informar quando o evento estiver lotado.
•	O sistema deve informar quando o evento estiver encerrado, fechado ou realizado.
•	Quando aplicável, o sistema deve apresentar os subeventos ou sessões vinculadas.
Prioridade: Must
Telas/fluxos relacionados:
•	Catálogo de eventos
•	Detalhes do evento
•	Localização
•	Informações de vagas
________________________________________
US08 — Realizar inscrição em evento
Papel: Participante
Objetivo: Garantir uma vaga em um evento.
Benefício: Permitir que o participante confirme sua participação de maneira rápida e simples.
User Story:
Como participante, quero me inscrever em um evento aberto para garantir minha participação.
Critérios de aceitação:
•	O participante deve conseguir realizar a inscrição a partir dos detalhes do evento.
•	O sistema deve confirmar imediatamente a inscrição enquanto houver vagas.
•	O sistema deve atualizar a quantidade de vagas após uma inscrição confirmada.
•	O participante não deve conseguir realizar duas inscrições ativas no mesmo evento.
•	Eventos encerrados, fechados ou realizados não devem permitir novas inscrições.
•	Caso não haja vagas e a fila esteja habilitada, o sistema deve oferecer a opção de entrar na fila de espera.
•	O sistema deve apresentar uma confirmação após a inscrição ser realizada.
•	A inscrição confirmada deve aparecer na área do participante.
Prioridade: Must
Telas/fluxos relacionados:
•	Detalhes do evento
•	Confirmação de inscrição
•	Área do participante
•	Evento lotado
________________________________________
US09 — Entrar na fila de espera
Papel: Participante
Objetivo: Ter a possibilidade de participar de um evento mesmo quando as vagas estiverem esgotadas.
Benefício: Aproveitar vagas que eventualmente sejam liberadas e reduzir o número de vagas ociosas.
User Story:
Como participante, quero entrar na fila de espera de um evento lotado para ter a possibilidade de participar caso uma vaga seja liberada.
Critérios de aceitação:
•	O sistema deve informar quando todas as vagas do evento estiverem ocupadas.
•	Quando a fila estiver habilitada, o sistema deve permitir que o participante entre nela.
•	O sistema deve registrar o participante na fila.
•	O sistema deve preservar a ordem de entrada dos participantes.
•	O participante deve conseguir consultar sua situação na fila.
•	Quando uma vaga for liberada, o primeiro participante elegível deve ser promovido.
•	Após a promoção, a situação do participante deve ser alterada de "Em espera" para "Confirmado".
•	O sistema não deve promover participantes fora da ordem estabelecida.
Prioridade: Must
Telas/fluxos relacionados:
•	Detalhes do evento lotado
•	Entrada na fila
•	Posição na fila
•	Área do participante
•	Confirmação de promoção
________________________________________
US10 — Consultar inscrições
Papel: Participante
Objetivo: Acompanhar suas inscrições e respectivas situações.
Benefício: Permitir que o participante tenha controle sobre suas participações nos eventos.
User Story:
Como participante, quero consultar minhas inscrições para acompanhar a situação de cada evento em que estou ou estive inscrito.
Critérios de aceitação:
•	O sistema deve apresentar os eventos nos quais o participante possui inscrição.
•	O sistema deve apresentar a situação de cada inscrição.
•	As situações devem contemplar, quando aplicável, confirmado, em fila de espera, cancelado e concluído.
•	O participante deve conseguir acessar os detalhes de uma inscrição.
•	O sistema deve disponibilizar o recurso necessário para check-in quando aplicável.
•	O sistema deve disponibilizar o certificado quando o participante possuir presença registrada e o certificado estiver disponível.
•	O sistema deve permitir acessar o evento remoto ou híbrido quando houver um link disponibilizado.
Prioridade: Must
Telas/fluxos relacionados:
•	Área do participante
•	Minhas inscrições
•	Detalhes da inscrição
•	Check-in
•	Certificados
________________________________________
US11 — Cancelar inscrição
Papel: Participante
Objetivo: Liberar uma vaga quando não puder participar do evento.
Benefício: Permitir que outro participante utilize a vaga liberada e apoiar o funcionamento da fila de espera.
User Story:
Como participante, quero cancelar minha inscrição quando não puder comparecer para liberar minha vaga para outro participante.
Critérios de aceitação:
•	O participante deve conseguir acessar suas inscrições.
•	O participante deve conseguir selecionar uma inscrição que possa ser cancelada.
•	O sistema deve solicitar confirmação antes de concluir o cancelamento.
•	Após a confirmação, a inscrição deve ser alterada para "Cancelada".
•	A vaga liberada deve ser disponibilizada novamente.
•	Caso exista fila de espera, o sistema deve considerar o primeiro participante elegível para promoção.
•	Uma inscrição cancelada não deve continuar sendo considerada uma inscrição ativa.
•	O sistema deve informar o resultado do cancelamento.
Prioridade: Must
Telas/fluxos relacionados:
•	Minhas inscrições
•	Detalhes da inscrição
•	Confirmação de cancelamento
•	Fila de espera
________________________________________
US12 — Realizar check-in
Papel: Administrador/Organizador
Objetivo: Registrar a presença dos participantes no evento.
Benefício: Garantir um controle de presença rápido, confiável e auditável.
User Story:
Como administrador/organizador, quero validar o identificador de check-in do participante para registrar sua presença no evento.
Critérios de aceitação:
•	Cada inscrição confirmada deve possuir um identificador individual de check-in.
•	O identificador deve poder ser apresentado como QR Code ou mecanismo equivalente.
•	Quando disponível, o sistema deve permitir utilizar o chip identificador do crachá do aluno.
•	O administrador deve conseguir validar o identificador durante o evento.
•	O sistema deve aceitar o check-in somente quando o participante estiver inscrito no evento correspondente.
•	O sistema deve registrar a presença e o horário do check-in.
•	O sistema deve impedir que o mesmo identificador seja utilizado mais de uma vez.
•	Caso o identificador seja inválido, o sistema deve informar que o check-in foi rejeitado.
•	Caso o participante não esteja confirmado no evento, o sistema deve rejeitar o check-in.
Prioridade: Must
Telas/fluxos relacionados:
•	Tela de check-in
•	Leitor/validação de QR Code
•	Resultado do check-in
•	Lista de participantes presentes
________________________________________
US13 — Consultar acompanhamento do evento
Papel: Administrador/Organizador
Objetivo: Acompanhar as informações operacionais do evento.
Benefício: Facilitar o gerenciamento das vagas, inscrições, presença e certificação.
User Story:
Como administrador/organizador, quero acompanhar as informações do evento para controlar sua realização e tomar decisões operacionais.
Critérios de aceitação:
•	O sistema deve permitir consultar os eventos administrados pelo usuário.
•	O sistema deve apresentar a quantidade de vagas.
•	O sistema deve apresentar a quantidade de inscritos.
•	O sistema deve apresentar a quantidade de pessoas na fila de espera, quando aplicável.
•	O sistema deve apresentar a quantidade de participantes presentes.
•	O sistema deve apresentar informações sobre certificados emitidos.
•	O administrador deve conseguir consultar os participantes inscritos.
•	O administrador deve conseguir consultar os participantes presentes.
•	O sistema deve permitir alterações administrativas previstas, como ajuste da quantidade de vagas.
Prioridade: Should
Telas/fluxos relacionados:
•	Dashboard administrativo
•	Detalhes do evento
•	Lista de inscritos
•	Lista de presentes
•	Indicadores do evento
________________________________________
US14 — Emitir e acessar certificado
Papel: Participante
Objetivo: Obter o certificado referente à participação no evento.
Benefício: Comprovar a participação em atividades acadêmicas e extensionistas.
User Story:
Como participante, quero acessar meu certificado após participar do evento para comprovar minha participação.
Critérios de aceitação:
•	O sistema deve gerar certificado somente para participantes com presença registrada.
•	O certificado deve apresentar o nome do participante.
•	O certificado deve apresentar o nome do evento.
•	O certificado deve apresentar a data do evento.
•	O certificado deve apresentar a carga horária.
•	O certificado deve possuir um código único de verificação.
•	O participante deve conseguir acessar ou obter seu certificado pela área pessoal.
•	Participantes sem presença registrada não devem receber certificado.
•	O sistema deve permitir que a organização confira a validade do certificado utilizando seu código.
Prioridade: Must
Telas/fluxos relacionados:
•	Área do participante
•	Meus certificados
•	Visualização do certificado
•	Consulta/verificação do certificado
________________________________________
US15 — Acompanhar atividades da extensão
Papel: Gestor da Extensão
Objetivo: Supervisionar os eventos e acompanhar a participação da comunidade.
Benefício: Apoiar o acompanhamento dos eventos e o registro das atividades complementares da FCI.
User Story:
Como gestor da extensão, quero acompanhar os eventos, inscrições, presenças e certificações para supervisionar as atividades acadêmicas e extensionistas.
Critérios de aceitação:
•	O gestor deve conseguir consultar os eventos da instituição.
•	O sistema deve apresentar informações sobre inscrições.
•	O sistema deve apresentar informações sobre presença.
•	O sistema deve apresentar informações sobre certificação.
•	O gestor deve conseguir acompanhar informações relevantes para o registro das atividades complementares.
•	O acesso às informações deve respeitar as permissões do perfil do gestor.
•	O sistema deve permitir acompanhar a situação dos eventos sem permitir operações que não sejam autorizadas para esse perfil.
Prioridade: Should
Telas/fluxos relacionados:
•	Dashboard da extensão
•	Lista de eventos
•	Detalhes do evento
•	Indicadores de participação
•	Certificação
