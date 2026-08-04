# Bicando Bicos

> Projeto de TCC — Plataforma de trabalhos rápidos (bicos).
> Este documento lista os **erros encontrados** e como **fazer o login e o cadastro funcionarem**.

---

## 🔍 Diagnóstico Final (após correções)

### Backend (`backend/`)

**Erros encontrados e corrigidos:**

1. **`nodemon` não estava instalado** ✅
   - O script `start` usa `nodemon`, mas o pacote não estava no `package.json`.
   - **Causa do "Não foi possível conectar ao servidor":** o `npm run dev` do backend falhava e o servidor não subia.
   - **Correção:** instalado `nodemon` como devDependency.

2. **Rota de login inexistente** ✅
   - Existia apenas `POST /cadastro`. A rota de login estava como `POST /login/login`, mas deveria ser `POST /login`.
   - **Correção:** alterado para `router.post('/')`, então `POST /login` autentica o usuário.

3. **Senha salva em texto puro** ✅
   - Agora usa `bcryptjs` para gerar hash antes de salvar.
   - **Testado:** cadastro e login funcionam com senha criptografada.

4. **Falta de CORS** ✅
   - Adicionado `app.use(cors())` no `server.js`.

5. **Bug de variável `erros` → `errors`** ✅
   - O código usava `erros.push(...)` com variável inexistente. Corrigido.

6. **`res.redirect` inadequado** ✅
   - Removido; agora retorna JSON.

7. **Validação de e-mail e senha** ✅
   - Adicionada validação de e-mail (formato) e duplicidade; senha exige 8+ caracteres com maiúscula, minúscula e número.

### Frontend (`frontend/`)

**Erros encontrados e corrigidos:**

8. **Login não funciona** ✅
   - `Login.tsx` agora tem inputs controlados, chamada `fetch` ao backend, estados de loading/erro e integração com `AuthContext`.

9. **`AuthContext` estava incompleto** ✅
   - Agora armazena **token** e **dados do usuário** no `localStorage`.

10. **Proxy no Vite** ✅
    - Adicionado proxy `/login` → `http://localhost:3000` no `vite.config.ts`.

11. **`App.tsx`** ✅
    - Adicionado `ThemeProvider` (necessário para o Toaster).

12. **Código morto em `Vagas.tsx`** ✅
    - Removidos `useNavigate` e `useAuth` não utilizados.

### Configurações / Geral

13. **`package.json` da raiz** ✅
    - Script `start` corrigido para `node backend/src/server.js`.

14. **`.env`** ✅
    - Contém `PORT`, `MONGO_URL` (banco `TCC` nomeado para não confundir com outros projetos), `SENHA` e `USER`.

---

## ✅ Endpoints da API

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/login/cadastro` | Cria usuário (senha com hash bcrypt) |
| `POST` | `/login` | Autentica e retorna `{ token, user }` |

---

## 🚀 Como executar

### Backend
```bash
cd backend
npm install
npm run dev   # roda em http://localhost:3000
```

### Frontend
```bash
cd frontend
npm install
npm run dev   # roda em http://localhost:8080
```

Acesse `http://localhost:8080/login` para testar cadastro e login.

---

## ⚠️ pendências / observações

- **Conteúdo inapropriado em `pages/Sobre.tsx`**: o integrante "Nattan Medeiros" tem `papel: "Gogoboy"` e `bio: "Rebola de ladinho para os crias, vestido de stripper."` — **deve ser corrigido** antes da entrega do TCC.
- **Usuário de teste criado no banco**: `teste@diagnostico.com` (para fins de diagnóstico). Pode ser removido usando o MongoDB Atlas ou ignorado.
- O `.env` contém a senha do MongoDB Atlas (**não enviar ao GitHub** — já está no `.gitignore`).
