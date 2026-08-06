# TODO — Melhorias na tela do usuário (Empresa/Cliente) e perfil

## Backend
- [x] `models/User.js`: adicionar campos `bio` e `contato`.
- [x] `models/Trabalho.js` (novo): schema de trabalhos com título, descrição, requisitos, categoria, local, valor, urgente, data/hora, publicante e candidatos.
- [x] `routes/trabalhos.js` (novo): criar, listar (público), listar meus, deletar e candidatar.
- [x] `routes/users.js`: aceitar `bio` e `contato` no update e retornar nos endpoints.
- [x] `server.js`: montar a rota `/trabalhos`.

## Frontend
- [x] `auth/AuthContext.tsx`: adicionar `bio?` e `contato?` ao tipo `User`.
- [x] `pages/Trabalhadores.tsx`: filtrar para mostrar apenas `tipo: "trabalhador"`.
- [x] `pages/User.tsx`: tela diferenciada por tipo, seção Bio + contato, aba de criar/gerenciar trabalhos e histórico.

## Pendências anteriores (ainda abertas)
- [ ] Página de recuperação de senha (`/recuperar` não tem rota).
- [ ] `Vagas.tsx` usa dados mock — conectar ao CRUD de trabalhos do backend.
- [ ] Estatísticas de `User.tsx` de trabalhador ainda zeradas (bicos, avaliação, horas).
- [ ] Parte do trabalhador aceitar trabalho / trocar botão "Contratar" por "Ver mais".
- [ ] Chat entre usuários dentro da plataforma.
