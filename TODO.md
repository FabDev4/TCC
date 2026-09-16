# TODO — Bicando Bicos

> Histórico completo de cada sessão: veja [`CHANGELOG.md`](CHANGELOG.md).

## Concluído (16/09/2026) — criação de vagas pela empresa

- [x] Corrigir schema `User`: faltavam `tipo` e `contato` (o `[x]` anterior estava errado —
      `contato` nunca tinha sido realmente adicionado ao schema).
- [x] Corrigir `/auth/createJobTag/:id` (middleware mal chamado, sem resposta HTTP, schema de
      `jobTags` malformado).
- [x] Corrigir proxy do Vite (faltava `/trabalhos`).
- [x] Modal de criação de vaga (`CriarTrabalhoDialog.tsx`), usado no perfil e em `/vagas`.
- [x] Seletor de dia e hora no formulário de vaga.
- [x] `Vagas.tsx`: dados mock trocados pelo backend real (`GET /trabalhos`); botão "Criar Vaga"
      para empresas; candidatura chama `POST /trabalhos/:id/candidatar`.
- [x] Suíte de teste E2E (Playwright) do fluxo de criação de vaga — 10/10 aprovados.

## Concluído (sessões anteriores)

- [x] `models/Trabalho.js`: schema de trabalhos com título, descrição, requisitos, categoria,
      local, valor, urgente, data/hora, publicante e candidatos.
- [x] `routes/trabalhos.js`: criar, listar (público), listar meus, deletar e candidatar.
- [x] `auth/AuthContext.tsx`: adicionar `bio?` e `contato?` ao tipo `User`.
- [x] `pages/Trabalhadores.tsx`: filtrar para mostrar apenas `tipo: "trabalhador"`.
- [x] `pages/User.tsx`: tela diferenciada por tipo, seção Bio + contato, aba de gerenciar trabalhos.

## Pendências abertas

- [ ] Página de recuperação de senha (`/recuperar` não tem rota — o link no Login está morto).
- [ ] "Já candidatado" só vale durante a sessão atual do navegador (não persiste); falta uma tela
      para o trabalhador ver a lista das próprias candidaturas.
- [ ] Estatísticas de `User.tsx` do trabalhador ainda zeradas (bicos, avaliação, horas).
- [ ] `jobTags` (serviços com preço no perfil do trabalhador) só existe no backend — falta tela.
- [ ] Chat entre usuários dentro da plataforma.
