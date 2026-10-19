# TODO — Bicando Bicos

> Histórico completo de cada sessão: veja [`CHANGELOG.md`](CHANGELOG.md).

## Concluído (24/09/2026) — chat entre usuários + notificação de candidatura abre perfil

- [x] Chat direto entre dois usuários (MVP por polling, sem WebSocket, igual às notificações):
      `models/Mensagem.js` + `routes/mensagens.js` (`POST /mensagens/:destinatarioId`, `GET
      /mensagens/:comUserId`, `GET /mensagens/conversas`).
- [x] `ChatDialog.tsx`: janela de conversa reutilizável, com polling de 4s enquanto aberta.
- [x] Seção "Mensagens" em `User.tsx`: lista de conversas (última mensagem, não lidas), polling de
      30s igual ao das notificações.
- [x] Botão "Conversar" no `VerPerfilDialog.tsx` (perfil público e lista de candidatos) para
      iniciar uma conversa nova a partir de qualquer perfil.
- [x] Notificação de candidatura agora leva direto ao perfil do candidato: `Notificacao` ganhou os
      campos `remetente` e `trabalho`; ao clicar na notificação, `User.tsx` abre o
      `VerPerfilDialog` (com contexto do trabalho, permitindo contratar direto dali) em vez de só
      recarregar a própria página.

## Concluído (21/09/2026) — contratar candidato + ajustes pedidos

- [x] Empresa contrata um candidato a partir do dialog de perfil (`POST
      /trabalhos/:id/contratar/:candidatoId`); fecha a vaga, marca `Trabalho.contratado` e notifica
      o escolhido.
- [x] Removida a métrica "Horas Trabalhadas" do perfil do trabalhador (não tinha como medir isso).
- [x] Foto antiga de perfil agora é apagada do disco a cada novo upload (antes acumulava arquivo
      órfão em `backend/uploads/`).
- [x] Adicionado o passo "Recuperação de senha" ao roteiro, como etapa final do projeto.

## Concluído (21/09/2026) — melhorias no perfil do usuário

- [x] Corrigida a distorção da foto de perfil (`AvatarImage` sem `object-cover`, herdava o padrão
      `object-fit: fill` do navegador e esticava fotos não-quadradas).
- [x] Novos campos no perfil do trabalhador: área de atuação, localidade e disponibilidade
      (disponível/ocupado, com toggle imediato como o de visibilidade).
- [x] Vitrine pública (`/trabalhadores`) mostra os novos campos nos cards.

## Roteiro das próximas melhorias (definido em conversa, ordem de dependência)

1. ~~Perfil: campos novos + foto~~ (concluído acima)
2. ~~"Ver mais" no bico (`/vagas`)~~ (concluído — `VerTrabalhoDialog.tsx`)
3. ~~Ver perfil do trabalhador~~ (concluído — `VerPerfilDialog.tsx`, vitrine + candidatos)
4. ~~Notificações internas~~ (concluído — model, rotas, sino na Navbar, área no perfil; hoje só
   dispara em candidatura recebida)
5. ~~Contratar candidato~~ (concluído acima)
6. ~~Chat entre empresa e trabalhador~~ (concluído acima — MVP por polling, não WebSocket)
7. Notificação fora do site (Web Push) — avaliar como trabalho futuro/opcional, alternativa mais
   simples é e-mail.
8. Recuperação de senha (`/recuperar`) — passo final antes de encerrar o projeto.
9. Atualizar `documento.md` (documentação ABNT) — deixado por último de propósito, pra descrever
   o projeto inteiro de uma vez só quando as funcionalidades já estiverem fechadas.

## Concluído (21/09/2026) — tela de Meus Serviços (jobTags)

- [x] Nova rota `DELETE /auth/deleteJobTag/:id/:tagId` (protegida, só o dono) — antes só existia
      criação, sem forma de remover um serviço cadastrado por engano.
- [x] Seção "Meus Serviços" em `User.tsx` (trabalhador): form para adicionar serviço + preço, lista
      de badges removíveis.
- [x] Serviços cadastrados agora aparecem nos cards da vitrine pública (`Trabalhadores.tsx`) — sem
      isso a funcionalidade não tinha efeito visível para quem contrata.
- [x] `AuthContext`: novo tipo `JobTag` e campo `user.jobTags`, mantido em sincronia após
      editar perfil (antes `handleSave` reconstruía o usuário sem esse campo e apagava os
      serviços da sessão até o próximo reload).

## Concluído (21/09/2026) — candidaturas do trabalhador

- [x] `GET /trabalhos` (vitrine pública) agora popula `candidatos` com `_id` — o front pode saber
      quem já se candidatou sem depender de estado local.
- [x] `Vagas.tsx`: "já candidatado" agora é derivado dos dados do servidor (persiste entre
      recarregamentos), não mais de um `Set` que resetava a cada sessão do navegador.
- [x] Nova rota `GET /trabalhos/candidaturas` (protegida): lista os trabalhos aos quais o usuário
      logado se candidatou, com dados da empresa (`publicante`).
- [x] Nova seção "Minhas Candidaturas" em `User.tsx` para o trabalhador, substituindo a mensagem
      de boas-vindas genérica.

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
      Ver item 8 do roteiro acima.
- [ ] Estatísticas de `User.tsx` do trabalhador ainda zeradas (bicos realizados, avaliação). Agora
      que "contratar" existe, dá pra calcular "Bicos Realizados" contando candidaturas com
      `contratado` = o próprio usuário; "Avaliação" ainda depende de um sistema de avaliação que
      não existe (ninguém nunca escreve no campo `avaliation` do `User`).
- [ ] Chat entre usuários dentro da plataforma.
- [ ] `relatorio-teste.spec.ts` (TC05/TC06) usa uma data fixa (`2026-09-20`) que já ficou no
      passado — trocar por uma data calculada dinamicamente.
- [ ] Atualizar `documento.md` — deixado para o final do projeto, ver item 9 do roteiro acima.
