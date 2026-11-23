# Auditório Inteligente — Frontend (Angular)

Frontend em **Angular 20** (standalone components, signals, rotas com lazy loading, formulários reativos)
que consome a API Spring Boot em `../eventos-backend`.

## O que está implementado (espelha o backend)

| Área | Rotas | Endpoints usados |
|---|---|---|
| Login / cadastro (JWT) | `/login`, `/registrar` | `POST /api/auth/login`, `POST /api/auth/registrar` |
| Catálogo de eventos (busca, categoria, data) | `/eventos` | `GET /api/eventos` |
| Detalhe do evento + programação + inscrição por sessão | `/eventos/:id` | `GET /api/eventos/{id}`, `/api/espacos/{id}`, `/api/sessoes?eventoId=` |
| Catálogo de sessões (busca, evento, categoria, data, com vagas) | `/sessoes` | `GET /api/sessoes`, `POST /api/sessoes/{id}/inscricoes` |
| Minhas inscrições (confirmadas, fila, histórico, cancelamento) | `/minhas-inscricoes` | `GET /api/inscricoes/minhas`, `POST /api/inscricoes/{id}/cancelar` |
| Gestão de inscrições por evento e sessão (organizador) | `/admin/inscricoes` | `GET /api/eventos/{id}/inscricoes`, `GET /api/sessoes/{id}/inscricoes` |
| Painel administrativo | `/admin/painel` | eventos, espaços, sessões |
| CRUD de eventos | `/admin/eventos`, `/novo`, `/:id/editar` | `/api/eventos` |
| CRUD de sessões | `/admin/sessoes`, `/novo`, `/:id/editar` | `/api/sessoes` |
| Campi e espaços (cadastro, edição, desativação) | `/admin/espacos` | `/api/campi`, `/api/espacos` |
| Consulta de disponibilidade por campus | `/admin/disponibilidade` | calculada a partir de espaços e sessões |
| **Sprint 4** · Check-in dos inscritos, presença sem inscrição e EaD | `/admin/inscricoes`, `/eventos/:id` | `/api/inscricoes/{id}/presenca`, `/api/sessoes/{id}/participacoes[/ead]` |
| **Sprint 4** · Materiais (fotos, slides, links) com publicação | `/admin/materiais`, `/eventos/:id` | `/api/eventos/{id}/materiais`, `/api/materiais/{id}/...` |
| **Sprint 4** · Certificados (alunos, EaD, palestrantes, voluntários) | `/minhas-inscricoes`, `/admin/relatorios` | `/api/inscricoes/{id}/certificado`, `/api/participacoes/{id}/certificado`, `/api/eventos/{id}/certificados/...` |
| **Sprint 4** · Relatórios de inscrições, presenças e participação | `/admin/relatorios` | `/api/eventos/{id}/relatorios` |

Documentação da entrega: [Documento de implantação](docs/DOCUMENTO-DE-IMPLANTACAO.md) ·
[Documento de uso](docs/DOCUMENTO-DE-USO.md).

As telas `/admin/**` só aparecem e só abrem para usuários com `role = ADMIN` (exibido como **Organizador**);
os demais usuários são **Participantes**. O backend também aplica essa regra: criar/editar/excluir eventos,
sessões e espaços e listar inscritos exige `ADMIN`.

## Locais: campus → espaço → sessão

- O **evento não tem local**: ele agrupa sessões (ex.: "Semana de Tecnologia") e informa apenas o público estimado.
- O local é definido **em cada sessão**, escolhendo o **campus** e depois a **sala, laboratório ou auditório**
  daquele campus (nada de texto livre). Campi e espaços são cadastrados em Organização → Espaços.
- Duas sessões não podem usar o mesmo espaço no mesmo horário, e a capacidade da sessão não pode passar a do espaço.
- Espaços cadastrados antes dessa mudança aparecem como "Sem campus" até serem editados.

## Regras de inscrição

- A inscrição é **por sessão**. Enquanto houver vagas (`capacidade` da sessão) ela é **confirmada**; depois disso
  o participante entra na **fila de espera**, por ordem de chegada.
- Um participante não pode ter duas inscrições ativas (confirmada ou em espera) na mesma sessão. Isso é validado
  no serviço e garantido no banco por um índice único parcial (`uk_inscricao_ativa`).
- Inscrição e cancelamento bloqueiam a linha da sessão (`SELECT ... FOR UPDATE`), então inscrições simultâneas
  nunca ultrapassam a capacidade.
- Ao cancelar uma inscrição confirmada, o primeiro da fila é **promovido automaticamente**. Aumentar a capacidade
  da sessão também promove a fila; reduzir abaixo do número de confirmados é recusado.
- Depois do início da sessão não há novas inscrições nem cancelamento pelo participante (o organizador pode
  cancelar). Situações exibidas: Confirmada, Em espera (com posição), Cancelada, Concluída e Fila encerrada.
- O horário de referência é `America/Sao_Paulo` (variável `APP_TIMEZONE`), pois as datas são gravadas sem fuso.
- A tabela `inscricoes` é criada por `src/main/resources/schema.sql` na inicialização (idempotente), inclusive em
  produção com `DDL_AUTO=validate`.

## Como rodar

```bash
# 1) backend (em ../eventos-backend) — JWT_SECRET precisa ter pelo menos 32 caracteres
export JWT_SECRET="troque-por-um-segredo-com-32-caracteres-ou-mais"
docker compose up -d   # PostgreSQL
mvn spring-boot:run    # http://localhost:8080

# 2) frontend
npm install
npm start              # http://localhost:4200  (proxy de /api -> localhost:8080)
```

O `proxy.conf.json` evita problemas de CORS em desenvolvimento (o backend não configura CORS).

## Criar um administrador

O cadastro sempre cria usuários com perfil `USUARIO`. Para promover alguém a administrador:

```sql
UPDATE usuarios SET role = 'ADMIN' WHERE email = 'seu@email.com';
```

Depois, saia e entre novamente para receber o perfil atualizado.

## Produção (Vercel)

`vercel.json` já faz o fallback das rotas do Angular para `index.html`. Como o frontend chama `/api`,
adicione um rewrite para o backend, por exemplo:

```json
{ "source": "/api/(.*)", "destination": "https://SEU-BACKEND/api/$1" }
```

(colocado **antes** da regra de fallback), ou habilite CORS no backend e altere `API_URL` em
`src/app/core/config.ts`.

## Estrutura

```
src/app
├── core/      modelos (DTOs), auth (JWT), interceptor, guards, serviços da API, utilitários
├── layout/    shell com menu lateral
├── shared/    toast
└── pages/     auth/, eventos/ (catálogo, detalhe) e admin/
```

## Limitações conhecidas (vêm do backend atual)

- Não existem endpoints de **check-in, certificados** nem de status/publicação de evento. O "estado" exibido
  (Em breve / Acontecendo agora / Realizado) é calculado pelas datas.
- Não há endpoint para reativar um espaço desativado.
- Excluir um evento que ainda tem sessões falha no banco (sem cascade); o frontend avisa antes.
