# Bicando Bicos

> Plataforma de trabalhos rápidos (bicos) — Projeto de TCC em Desenvolvimento de Sistemas (ETEC).

O **Bicando Bicos** conecta pessoas que buscam trabalhos de curto prazo com quem precisa de
serviços rápidos. A plataforma permite cadastro de **trabalhadores** e **empresas/clientes**,
gestão de perfil com foto, controle de visibilidade pública e uma vitrine de profissionais.

---

## 🧱 Arquitetura

| Camada | Tecnologia | Porta |
|--------|-----------|-------|
| Backend | Node.js + Express 5 + Mongoose | `3000` |
| Frontend | React 18 + Vite + TypeScript + Tailwind + shadcn/ui | `8080` |
| Banco de dados | MongoDB (Atlas) | — |

A comunicação entre frontend e backend usa o **proxy do Vite** nas rotas `/auth` e `/uploads`.

---

## 📂 Estrutura do projeto

```
TCC/
├── backend/                 # API (Express)
│   ├── src/
│   │   ├── server.js        # inicialização, CORS, banco, serve /uploads
│   │   ├── middleware/auth.js   # validação de token JWT
│   │   ├── models/User.js       # schema do usuário (Mongoose)
│   │   └── routes/users.js      # todas as rotas de autenticação/usuário
│   ├── test/testMongo.js    # teste de conexão com o MongoDB
│   └── uploads/             # fotos de perfil enviadas
├── frontend/                # aplicação web (React + Vite)
│   └── src/
│       ├── App.tsx          # rotas da aplicação
│       ├── auth/AuthContext.tsx   # contexto de autenticação
│       ├── components/      # Navbar, ProtectedRoute, UI (shadcn)
│       ├── pages/           # Index, Login, User, Vagas, Sobre, Trabalhadores, NotFound
│       └── assets/          # imagens e padrões
├── test/ paginas/ Projeto/  # protótipos/versões antigas (HTML/CSS) — não fazem parte do app
├── README.md
└── documento.md             # documentação técnica (normas ABNT)
```

---

## 🔐 Autenticação

- **JWT** (JSON Web Token) com validade de 7 dias.
- O token é enviado no header `Authorization: Bearer <token>`.
- O `AuthContext` guarda **token** e **dados do usuário** no `localStorage`.
- Rotas protegidas usam o componente `ProtectedRoute` (redireciona para `/login`).

---

## ✅ Endpoints da API (montados em `/auth`)

| Método | Rota | Descrição | Protegida |
|--------|------|-----------|-----------|
| `POST` | `/auth/cadastro` | Cria usuário (senha com hash bcrypt) | ❌ |
| `POST` | `/auth/` | Login — retorna `{ token, user }` | ❌ |
| `GET` | `/auth/me` | Dados do usuário logado | ✅ |
| `GET` | `/auth/users` | Trabalhadores com `perfilPublico: true` | ❌ |
| `GET` | `/auth/users/all` | Todos os usuários | ✅ |
| `PUT` | `/auth/update/:id` | Editar perfil (nome/email/senha/tipo/visibilidade) | ✅ |
| `POST` | `/auth/upload/:id` | Upload de foto de perfil (multer, máx. 5MB) | ✅ |
| `DELETE` | `/auth/delete/:id` | Deletar usuário | ✅ |

### Formato de resposta do login

```json
{
  "message": "Login realizado com sucesso",
  "token": "<jwt>",
  "user": {
    "id": "…",
    "name": "…",
    "email": "…",
    "avatar": "…",
    "tipo": "trabalhador | empresa",
    "perfilPublico": true
  }
}
```

---

## 🗂️ Modelo de dados — Usuário (`User`)

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `name` | String (obrigatório) | Nome completo |
| `email` | String (único, obrigatório) | E-mail de acesso |
| `password` | String (obrigatório) | Senha com hash bcrypt |
| `avatar` | String | Caminho da foto de perfil (`/uploads/...`) |
| `isAdmin` | Boolean | Indica acesso administrativo |
| `row` | Boolean | `true` = trabalhador, `false` = cliente/empresa |
| `tipo` | Enum | `"trabalhador"` ou `"empresa"` |
| `perfilPublico` | Boolean | Se aparece na página de Trabalhadores |
| `avaliation` | Number | Avaliação média |
| `createdAt` / `updatedAt` | Date | Timestamps automáticos |

---

## 🖥️ Páginas / Rotas do frontend

| Rota | Página | Acesso |
|------|--------|--------|
| `/` | Index (home) | Público |
| `/login` | Entrar / Cadastrar | Público |
| `/user` | Área do usuário | **Protegida** |
| `/vagas` | Bicos disponíveis | Público |
| `/sobre` | Sobre o projeto | Público |
| `/trabalhadores` | Vitrine de profissionais | Público |
| `*` | 404 — Não encontrado | Público |

---

## 🚀 Como executar

### Requisitos
- Node.js (18+)
- Conta MongoDB Atlas e a string de conexão no `.env`

### 1. Backend (`http://localhost:3000`)
```bash
cd backend
npm install
npm run dev
```

### 2. Frontend (`http://localhost:8080`)
```bash
cd frontend
npm install
npm run dev
```

Acesse **http://localhost:8080** e teste o cadastro/login em **http://localhost:8080/login**.

> O arquivo `.env` (na raiz ou em `backend/.env`) contém `PORT`, `MONGO_URL`, `SENHA` e `USER`.
> **Não versione o `.env`** — ele já está no `.gitignore`.

---

## 🔒 Segurança

- Senhas **não** são armazenadas em texto puro — usam `bcryptjs`.
- Requisições protegidas validam o token JWT.
- Upload limita o tamanho a **5MB** e aceita apenas `jpeg/jpg/png/gif/webp`.
- O usuário só pode editar/enviar foto do **próprio perfil**.

---

## ⚠️ Observações

- **Usuário de teste no banco:** `teste@diagnostico.com` (pode ser removido no MongoDB Atlas).
- A página **Vagas** ainda usa dados mock — CRUD de vagas no backend é uma evolução futura.
- As pastas `test/`, `paginas/` e `Projeto/` contêm protótipos antigos e não fazem parte do app atual.
- A documentação técnica segue em **`documento.md`** (normas ABNT), voltada à integração de documentação.
