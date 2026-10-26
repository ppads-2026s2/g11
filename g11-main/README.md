# Auditório Inteligente — Frontend (Angular)

Frontend em **Angular 20** (standalone components, signals, rotas com lazy loading, formulários reativos)
que consome a API Spring Boot em `../eventos-backend`.

## O que está implementado (espelha o backend)

| Área | Rotas | Endpoints usados |
|---|---|---|
| Login / cadastro (JWT) | `/login`, `/registrar` | `POST /api/auth/login`, `POST /api/auth/registrar` |
| Catálogo de eventos (busca, categoria, data) | `/eventos` | `GET /api/eventos` |
| Detalhe do evento + programação por dia | `/eventos/:id` | `GET /api/eventos/{id}`, `/api/espacos/{id}`, `/api/sessoes` |
| Painel administrativo | `/admin/painel` | eventos, espaços, sessões |
| CRUD de eventos | `/admin/eventos`, `/novo`, `/:id/editar` | `/api/eventos` |
| CRUD de sessões | `/admin/sessoes`, `/novo`, `/:id/editar` | `/api/sessoes` |
| Espaços (cadastro, edição, desativação) | `/admin/espacos` | `/api/espacos` |
| Consulta de disponibilidade | `/admin/disponibilidade` | calculada a partir de espaços, eventos e sessões |

As telas `/admin/**` só aparecem e só abrem para usuários com `role = ADMIN`.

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

- Não existem endpoints de **inscrição, fila de espera, check-in, certificados** nem de status/publicação de
  evento; por isso essas telas do protótipo antigo foram removidas em vez de simuladas. O "estado" exibido
  (Em breve / Acontecendo agora / Realizado) é calculado pelas datas.
- O backend não restringe rotas por perfil (qualquer usuário autenticado consegue chamar `POST /api/eventos`);
  o frontend esconde as telas de admin, mas a regra precisa ser reforçada no `SecurityConfig`.
- Não há endpoint para reativar um espaço desativado.
- Excluir um evento que ainda tem sessões falha no banco (sem cascade); o frontend avisa antes.

## Inscrições, fila de espera e perfis

- O perfil `USUARIO` representa o participante; `ORGANIZADOR` e `ADMIN` podem gerenciar eventos, sessões, espaços e consultar inscrições por sessão. O cadastro público sempre cria participantes.
- Para promover uma conta a organizador no PostgreSQL: `UPDATE usuarios SET role = 'ORGANIZADOR' WHERE email = 'organizador@exemplo.com';`. Para administração completa, use `ADMIN`. Faça logout/login depois da alteração.
- Antes de iniciar a versão com inscrições em um banco já existente, execute `eventos-backend/db/migration-inscricoes.sql`. O projeto usa `ddl-auto=validate`, então a tabela não é criada automaticamente.
- O participante reserva uma vaga na página do evento, consulta as reservas em **Minhas inscrições** e pode cancelar. Quando uma vaga confirmada é liberada, a primeira inscrição da fila de espera é promovida automaticamente.
- A capacidade é verificada no backend dentro de transação com bloqueio da sessão, e há uma restrição única por participante/sessão para evitar duplicidade.
- A disponibilidade considera intervalos sobrepostos (`início existente < fim solicitado` e `fim existente > início solicitado`). Assim, o mesmo espaço pode ser usado em horários distintos no mesmo dia ou em dias diferentes. Sessões podem usar o espaço do próprio evento; conflitos com sessões/eventos de terceiros são bloqueados.
