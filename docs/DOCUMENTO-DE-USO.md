# Documento de uso — Auditório Inteligente (G11)

Sistema de eventos acadêmicos da FCI: catálogo de eventos e sessões, inscrição com fila de espera,
registro de presença (presencial, sem inscrição e EaD pela TV Mackenzie), materiais, certificados e relatórios.

Acesso: **https://eventos-deploy-sigma.vercel.app**

## 1. Perfis

| Perfil | Quem é | O que faz |
|---|---|---|
| **Participante** | aluno, convidado | consulta eventos, inscreve-se em sessões, valida participação EaD, baixa certificados |
| **Organizador** | equipe do evento (`ADMIN`) | tudo do participante + cadastros, check-in, materiais, certificados e relatórios |

Toda conta nova é de participante. O organizador é definido pelo administrador do banco (ver documento de implantação).

## 2. Primeiro acesso

1. Clique em **Criar conta**, informe nome, e-mail e senha (mínimo 6 caracteres).
2. Depois, entre com **e-mail e senha**. A sessão dura 24 horas.
3. Erros (e-mail repetido, senha errada, regras não atendidas) aparecem em um **pop-up “Atenção”** no centro da tela.

## 3. Participante

### 3.1 Encontrar atividades

- **Eventos**: busca por texto, filtro por categoria e data. Cada evento mostra os campi onde acontecem suas sessões.
- **Sessões**: todas as atividades, com filtros por evento, campus, categoria, data e “somente com vagas”.
- Na página do evento ficam a **programação por dia**, os **materiais publicados** (fotos, slides, links) e,
  em cada sessão, as vagas disponíveis e o botão de inscrição.

### 3.2 Inscrever-se e fila de espera

- **Inscrever-se**: confirma a vaga na hora enquanto houver vagas.
- Sessão lotada → **Entrar na fila de espera**: você vê sua **posição** e é promovido automaticamente quando
  alguém cancela ou quando o organizador aumenta a capacidade.
- Não é possível: inscrever-se duas vezes na mesma sessão, inscrever-se em **duas sessões no mesmo horário**,
  nem se inscrever ou cancelar depois que a sessão começou.

### 3.3 Minhas inscrições

- **Ativas**: confirmadas e na fila (com posição), com botões **Cancelar** / **Sair da fila**.
- **Histórico**: canceladas, concluídas e filas encerradas.
- Quando sua presença é registrada aparece **“✓ Presença registrada”** e o botão **Certificado** (PDF).
- Em **Participações EaD e sem inscrição** ficam as participações validadas pela transmissão ou registradas no
  dia, também com **Certificado**.

### 3.4 Aluno EaD — TV Mackenzie (YouTube)

1. Na página do evento, a sessão com transmissão mostra **▶ Assistir na TV Mackenzie (YouTube)**.
2. Durante a live é exibido um **código de validação**.
3. Do início da sessão até **24 horas após o término**, digite o código no campo da sessão e clique em
   **Validar participação EaD**. Aparece **“✓ Participação EaD validada”** e o certificado fica disponível em
   *Minhas inscrições*.

## 4. Organizador

Menu **Organização**: Painel, Gerenciar eventos, Gerenciar sessões, Inscrições, Espaços, Disponibilidade,
Materiais e Relatórios e certificados.

### 4.1 Cadastros

1. **Espaços**: cadastre os **campi** e, em cada um, as salas, laboratórios e auditórios (com capacidade).
2. **Gerenciar eventos**: título, categoria, período e público estimado. O evento **não tem local** — o local é de cada sessão.
3. **Gerenciar sessões**: evento, título, horário (dentro do período do evento), **campus → espaço** e capacidade
   (até a capacidade do espaço). Duas sessões não podem ocupar o mesmo espaço no mesmo horário.
   - **Transmissão na TV Mackenzie**: link do YouTube (opcional).
   - **Código de validação EaD**: use **Gerar código** e exiba-o durante a live. Sem código, a sessão não aceita EaD.
4. **Disponibilidade**: mostra os espaços livres em uma data/horário (por campus) e leva a “Criar sessão aqui”.

### 4.2 Inscrições e presença (dia do evento)

Em **Inscrições**, escolha o evento e clique em **Ver inscritos** na sessão:

- **Ocupação por sessão**: confirmados, fila e vagas.
- **Registrar presença** (check-in) para cada inscrito confirmado — só no dia da sessão. Use **desfazer** em caso de engano.
- **Cancelar** uma inscrição: a vaga vai automaticamente para o primeiro da fila.
- **Presença sem inscrição e EaD**:
  - registre quem **compareceu sem inscrição** (nome, e-mail, RA opcional). O sistema bloqueia se o espaço
    já estiver na lotação máxima ou se a pessoa tiver inscrição (nesse caso use o check-in dela);
  - veja os alunos **EaD** que validaram pela transmissão e o **código EaD** da sessão;
  - **Remover** invalida um registro feito por engano ou suspeito.
- **Certificado PDF** para inscritos presentes e para participações sem inscrição/EaD.

### 4.3 Materiais

1. Em **Materiais**, escolha o evento.
2. Informe título, tipo (foto, slides, vídeo, documento, link), sessão (opcional) e **envie o arquivo**
   (até 4 MB: imagens, PDF, PowerPoint, Word, Excel, ZIP, MP4) **ou informe um link**.
3. Marque **Publicar agora** ou deixe como **rascunho** e use **Publicar/Despublicar** depois.
4. Só os publicados aparecem para os participantes (fotos em galeria na página do evento).

### 4.4 Relatórios e certificados

Em **Relatórios e certificados**, escolha o evento:

- **Indicadores**: inscrições, confirmadas, fila, canceladas, presentes, ausentes, % de presença, presentes sem
  inscrição, EaD, total de participantes e materiais publicados.
- **Participação por sessão** com **Exportar CSV** (abre no Excel).
- **Lista de presença (CSV)**: todos os participantes (inscritos presentes, sem inscrição e EaD).
- **Palestrantes e voluntários**: cadastre (nome, e-mail, tipo, função) e emita o **Certificado PDF** de cada um.

## 5. Regras principais

| Regra | Comportamento |
|---|---|
| Capacidade | vagas confirmadas nunca passam da capacidade da sessão, mesmo com cliques simultâneos |
| Fila de espera | ordem de chegada; promoção automática ao cancelar ou aumentar capacidade |
| Duplicidade | uma inscrição ativa por pessoa e sessão |
| Horário concomitante | não é possível estar inscrito (ou na fila) em duas sessões que se sobrepõem |
| Presença | check-in só no dia da sessão; não inscritos limitados à lotação do espaço |
| EaD | código da transmissão, do início da sessão até 24 h após o término; uma validação por pessoa |
| Certificado | aluno: com presença registrada (presencial, sem inscrição ou EaD); palestrante/voluntário: emitido pelo organizador |
| Materiais | até 4 MB por arquivo; visíveis aos participantes só depois de publicados |
