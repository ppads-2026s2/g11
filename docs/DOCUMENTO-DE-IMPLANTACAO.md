# Documento de implantação — Auditório Inteligente (G11)

Este documento descreve como a aplicação está implantada na Internet e como reproduzir a implantação
do zero.

## 1. Visão geral

| Camada | Tecnologia | Provedor | Endereço |
|---|---|---|---|
| Frontend | Angular 20 (build estático) | Vercel | https://eventos-deploy-sigma.vercel.app |
| Backend (API REST) | Spring Boot 3.5 · Java 25 · Docker | Render (Web Service, plano gratuito) | https://eventos-deploy.onrender.com |
| Banco de dados | PostgreSQL | Supabase (plano gratuito) | conexão pelo *Session pooler* |

```
Navegador ──HTTPS──► Vercel (Angular)
                       │  /api/*  (rewrite em vercel.json)
                       ▼
                     Render (Spring Boot, Docker) ──JDBC/SSL──► Supabase (PostgreSQL)
```

O navegador só conversa com o domínio da Vercel: as chamadas para `/api/...` são repassadas pela
Vercel para o Render (arquivo `eventos-frontend/vercel.json`). Assim não há problema de CORS.

Repositórios:

- Código da disciplina: `ppads-2026s2/g11` (tag `SPRINT4`).
- Repositório ligado aos provedores (deploy automático a cada push na branch `main`): `lucasarenda/eventos-deploy`.
  Ele contém o mesmo código do `g11`.

## 2. Banco de dados (Supabase)

1. Criar um projeto em https://supabase.com (região mais próxima, ex.: São Paulo).
2. Em **Connect → Session pooler**, copiar host, porta, usuário (`postgres.<id-do-projeto>`) e senha.
3. Não é preciso criar tabelas à mão:
   - na **primeira** implantação use `DDL_AUTO=update` para o Hibernate criar o schema;
   - depois volte para `DDL_AUTO=validate` (recomendado em produção).
   - O arquivo `eventos-backend/src/main/resources/schema.sql` roda a cada inicialização e aplica, de forma
     idempotente, as tabelas e colunas novas das sprints 3 e 4 (inscrições, campi, presença, participações
     EaD/sem inscrição, palestrantes/voluntários e materiais) sem apagar dados.
4. (Opcional) Dados de demonstração — rodar no **SQL Editor** do Supabase, nesta ordem:
   `eventos-backend/exemplos/dados-exemplo.sql` e `eventos-backend/exemplos/fila-demonstracao.sql`.
5. Promover um usuário a organizador (depois de criar a conta pelo site):

   ```sql
   UPDATE usuarios SET role = 'ADMIN' WHERE email = 'organizador@exemplo.com';
   ```

> No plano gratuito o Supabase **pausa** o projeto após ~7 dias sem acesso. Se a API parar de responder com
> o erro `tenant/user ... not found`, abra o projeto no Supabase e clique em **Resume project**.

## 3. Backend (Render)

1. Em https://render.com → **New → Web Service** → conectar o repositório `eventos-deploy`.
2. Configuração:

   | Campo | Valor |
   |---|---|
   | Runtime | Docker |
   | Root Directory | `eventos-backend` |
   | Dockerfile | `eventos-backend/Dockerfile` (build multi-stage com Maven + JRE 25) |
   | Health Check Path | `/actuator/health` |
   | Auto-Deploy | On (a cada push na `main`) |

3. Variáveis de ambiente (**Environment**) — nenhum segredo fica no código:

   | Variável | Exemplo / descrição |
   |---|---|
   | `DB_URL` | `jdbc:postgresql://<host-do-pooler>:5432/postgres?sslmode=require` |
   | `DB_USER` | `postgres.<id-do-projeto>` |
   | `DB_PASSWORD` | senha do banco |
   | `JWT_SECRET` | valor aleatório com 32+ caracteres (`openssl rand -base64 48`) |
   | `CORS_ALLOWED_ORIGINS` | `https://eventos-deploy-sigma.vercel.app` |
   | `DDL_AUTO` | `validate` (use `update` só na primeira implantação) |
   | `APP_TIMEZONE` | `America/Sao_Paulo` (padrão; define quando uma sessão "já começou") |
   | `PORT` | definido pelo Render automaticamente |

4. O Dockerfile já limita a memória da JVM ao plano gratuito (512 MB). A primeira requisição após 15 minutos
   sem uso pode levar ~1 minuto (o serviço "acorda").
5. Uploads de materiais: até **4 MB por arquivo**, gravados no próprio banco (tabela `materiais_arquivos`),
   porque o disco do Render gratuito é apagado a cada deploy.

## 4. Frontend (Vercel)

1. Em https://vercel.com → **Add New → Project** → importar o repositório `eventos-deploy`.
2. Configuração:

   | Campo | Valor |
   |---|---|
   | Framework Preset | Angular |
   | Root Directory | `eventos-frontend` |
   | Build Command | `npm run build` |
   | Output Directory | `dist/g11-frontend/browser` (também definido em `vercel.json`) |

3. `vercel.json` faz dois rewrites: `/api/*` → backend no Render e qualquer outra rota → `index.html`
   (rotas do Angular). Se o endereço do backend mudar, altere o destino do primeiro rewrite.

## 5. Atualização (deploy contínuo)

1. Fazer as alterações no `g11` e criar a tag da sprint.
2. Enviar o mesmo conteúdo para a branch `main` do `eventos-deploy`.
3. Vercel e Render fazem o build e publicam sozinhos (2 a 5 minutos). No Render, confira em **Events** se o
   deploy ficou **Live**; se o build falhar, o Render mantém a versão anterior no ar.

## 6. Execução local (desenvolvimento)

```bash
# Backend (eventos-backend): copie .env.example para .env e preencha
docker compose up -d          # PostgreSQL local
mvn spring-boot:run           # http://localhost:8080

# Frontend (eventos-frontend)
npm install
npm start                     # http://localhost:4200 (proxy de /api para :8080)
```

## 7. Verificação pós-implantação

| Verificação | Como | Esperado |
|---|---|---|
| API no ar | `GET https://eventos-deploy.onrender.com/actuator/health` | `{"status":"UP"}` |
| Front + proxy | abrir https://eventos-deploy-sigma.vercel.app e entrar | catálogo de eventos carrega |
| Banco migrado | log do Render | `Started EventosBackendApplication` sem erro de schema |
| Permissões | participante tentando abrir `/admin/...` | redirecionado; API responde 403 |
