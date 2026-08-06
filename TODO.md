# TODO — Correções e documentação do projeto

## Documentação concluída (05)
- [x] **README.md** atualizado: arquitetura, estrutura, autenticação, endpoints, modelo de dados,
  rotas do frontend, como executar, segurança e observações.
- [x] **documento.md** criado em normas ABNT para a Anne documentar o projeto (resumo, sumário,
  fundamentação, metodologia, desenvolvimento, resultados, considerações, referências e glossário).

## Correções aplicadas (03)
- [x] **Backend** `routes/users.js`: rota de login agora retorna o usuário completo
  (`id, name, email, avatar, tipo, perfilPublico`) — corrige o toggle de visibilidade
  que não refletia o estado real do banco após re-login.
- [x] **Frontend** `pages/User.tsx`: busca `/auth/me` no carregamento para sincronizar
  `perfilPublico` e `avatar` com os dados reais do servidor (evita loop com useRef).
- [x] **Frontend** `pages/Vagas.tsx`: botão "Contratar" agora redireciona para `/login`
  quando o usuário está deslogado (com `state.from`) e mostra feedback quando logado.

## Correção aplicada (04)
- [x] **Frontend** `pages/Sobre.tsx`: conteúdo inapropriado do integrante Nattan Medeiros corrigido.
  Papel: "Pesquisador de campo e Documentação" | Bio: "Realiza pesquisa de campo e contribui com a
  documentação e o desenvolvimento do artigo científico do projeto."

## A fazer / pendências
- [ ] Página de recuperação de senha (`/recuperar` não tem rota) — será tratada por um integrante do TCC.
- [ ] `Vagas.tsx` usa dados mock — implementar CRUD de vagas no backend.
- [ ] Estatísticas de `User.tsx` estão zeradas (bicos, avaliação, horas).
- [ ] Remover pastas antigas (`test/`, `paginas/`, `Projeto/`) e usuário de teste do banco.
