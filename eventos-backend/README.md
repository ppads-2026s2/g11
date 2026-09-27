# Backend - Gerenciamento de Eventos

Backend em Java Spring Boot para cadastro e gerenciamento de:

- Espaços
- Eventos
- Sessões

## Tecnologias

- Java 25
- Spring Boot 3.5.16
- Spring Web
- Spring Data JPA
- PostgreSQL
- Lombok
- Bean Validation
- Maven

## Regras principais

- Nome, capacidade e localização do espaço são obrigatórios.
- Espaços podem ser desativados sem apagar o histórico.
- Eventos precisam de um espaço.
- Sessões precisam de um evento e de um espaço.
- A capacidade de evento/sessão não pode ultrapassar a capacidade do espaço.
- A data final deve ser posterior à data inicial.
- Sessões devem ocorrer dentro do período do evento.
- Não é permitido cadastrar eventos ou sessões com conflito de horário no mesmo espaço.
- Conflitos retornam HTTP 409.

## Banco de dados

Crie um banco PostgreSQL:

```sql
CREATE DATABASE eventos;
```

Depois configure o usuário e senha em:

```text
src/main/resources/application.properties
```

Configuração padrão:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/eventos
spring.datasource.username=postgres
spring.datasource.password=postgres
```

## Executar

No terminal:

```bash
mvn spring-boot:run
```

Ou:

```bash
mvn clean package
java -jar target/eventos-backend-0.0.1-SNAPSHOT.jar
```

API:

```text
http://localhost:8080
```

## Endpoints

### Espaços

```text
POST   /api/espacos
GET    /api/espacos
GET    /api/espacos/{id}
PUT    /api/espacos/{id}
DELETE /api/espacos/{id}
```

O DELETE de espaço faz desativação lógica.

### Eventos

```text
POST   /api/eventos
GET    /api/eventos
GET    /api/eventos/{id}
PUT    /api/eventos/{id}
DELETE /api/eventos/{id}
```

### Sessões

```text
POST   /api/sessoes
GET    /api/sessoes
GET    /api/sessoes/{id}
PUT    /api/sessoes/{id}
DELETE /api/sessoes/{id}
```

## Exemplo

### Criar espaço

```http
POST /api/espacos
Content-Type: application/json
```

```json
{
  "nome": "Auditório Principal",
  "capacidade": 300,
  "localizacao": "Bloco A - 1º andar"
}
```

### Criar evento

```http
POST /api/eventos
Content-Type: application/json
```

```json
{
  "titulo": "Semana da FCI",
  "descricao": "Semana de tecnologia e inovação",
  "categoria": "ACADEMICO",
  "inicio": "2026-10-05T08:00:00",
  "fim": "2026-10-09T18:00:00",
  "capacidade": 250,
  "espacoId": 1
}
```

### Criar sessão

```http
POST /api/sessoes
Content-Type: application/json
```

```json
{
  "titulo": "Palestra de Segurança",
  "descricao": "Palestra sobre segurança da informação",
  "inicio": "2026-10-05T09:00:00",
  "fim": "2026-10-05T10:30:00",
  "capacidade": 100,
  "eventoId": 1,
  "espacoId": 2
}
```
