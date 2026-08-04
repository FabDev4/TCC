# TODO — Fazer o Login funcionar

## Backend
- [x] Instalar dependências: `cors`, `bcryptjs`, `jsonwebtoken`, `nodemon`
- [x] `server.js`: habilitar CORS
- [x] `auth.js`: corrigir bug `erros`→`errors` e fluxo do redirect
- [x] `auth.js`: criptografar senha com bcrypt no cadastro
- [x] `auth.js`: criar rota `POST /login` (router.post('/')) com verificação de senha e token JWT
- [x] `User.js`: adicionar `timestamps`

## Frontend
- [x] `Login.tsx`: inputs controlados + fetch + integração com AuthContext
- [x] `AuthContext.tsx`: armazenar token e dados do usuário
- [x] `vite.config.ts`: adicionar proxy para backend
- [x] `App.tsx`: adicionar ThemeProvider
- [x] `Vagas.tsx`: remover código morto

## Geral
- [x] Corrigir `package.json` da raiz (script start)
- [x] Atualizar `README.md` com instruções de execução
- [x] Build do frontend compilado sem erros
- [x] **Testado:** cadastro (`POST /login/cadastro`) → "Usuário criado com sucesso"
- [x] **Testado:** login (`POST /login`) → retorna `{ token, user }`
- [x] **Testado:** persistência no MongoDB Atlas (banco `TCC`) → email duplicado retorna "E-mail já cadastrado"
- [x] **Causa do "Não foi possível conectar ao servidor" corrigida:** `nodemon` não estava instalado
