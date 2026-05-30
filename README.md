# NexDigital Full-Stack Challenge

Sistema de gerenciamento de transações com pontos, desenvolvido com NestJS (backend) e Vite + React (frontend).

---

## Estrutura do Projeto

```
/
├── backend/       # API NestJS + Sequelize + MySQL
└── frontend/      # Vite + React + TypeScript + TailwindCSS
```

---

## Backend

### Tecnologias

- **NestJS** — framework Node.js com arquitetura modular
- **Sequelize + sequelize-typescript** — ORM para MySQL
- **MySQL 8** — banco de dados relacional
- **JWT + Passport** — autenticação stateless
- **bcryptjs** — hash de senhas
- **xlsx** — leitura de planilhas Excel
- **class-validator / class-transformer** — validação de DTOs
- **Docker + docker-compose** — containerização
### Endpoints da API

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| `POST` | `/api/auth/register` | Público | Cadastro de usuário |
| `POST` | `/api/auth/login` | Público | Login e geração de JWT |
| `GET` | `/api/users` | Admin | Listar todos os usuários |
| `POST` | `/api/transactions/upload` | Admin | Upload de planilha XLSX |
| `GET` | `/api/transactions/report` | Admin | Relatório com filtros |
| `GET` | `/api/transactions/statement` | Usuário | Extrato do usuário logado |
| `GET` | `/api/transactions/wallet` | Usuário | Saldo de pontos aprovados |


### Executar com Docker Compose

```bash

# Rodar o Projeto Completo
docker-compose up --build
```

---

## Frontend

### Tecnologias

- **Vite + React + TypeScript**
- **TailwindCSS v4** — estilização
- **React Router v7** — roteamento
- **TanStack Query** — gerenciamento de estado assíncrono
- **React Hook Form + Zod** — formulários com validação
- **Axios** — cliente HTTP

### Páginas

| Rota | Acesso | Descrição |
|---|---|---|
| `/login` | Público | Login |
| `/register` | Público | Cadastro |
| `/extrato` | Usuário | Extrato com filtros de status e data |
| `/carteira` | Usuário | Saldo de pontos aprovados |
| `/admin/upload` | Admin | Upload de planilha XLSX |
| `/admin/relatorio` | Admin | Relatório completo com filtros |

#
---

## Modelo da Planilha

A planilha de upload deve seguir o formato:

| CPF | Descrição da transação | Data da transação | Valor em pontos | Valor | Status |
|---|---|---|---|---|---|
| 282.279.300-00 | Venda do produto X | 10-10-2022 | 10000 | 10000,00 | Aprovado |
| 282.279.300-00 | Venda do produto Y | 10-10-2022 | 10000 | 10000,00 | Reprovado |
| 282.279.300-00 | Venda do produto Z | 10-10-2022 | 10000 | 10000,00 | Em avaliação |

> O sistema vincula automaticamente a transação ao usuário cadastrado com o CPF correspondente.
> transacoes_exemplo.xlsx  de exemplo na raiz do projeto

---

## Criar usuário admin

Após o primeiro `start`, acesse o banco MySQL e execute o seguinte comando para atualizar o usuário para admin:

```sql
UPDATE users SET role = 'admin' WHERE email = 'seu@email.com';
```
