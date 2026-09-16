# Changelog — Bicando Bicos

Registro do que foi feito em cada sessão de trabalho no projeto.

## 16/09/2026

### Resumo

Foco do dia: dar ao usuário do tipo **empresa/cliente** um jeito de criar vagas ("bicos") pela
interface, corrigir os bugs que isso revelou e escrever um teste automatizado de ponta a ponta
do fluxo.

### 🐛 Bugs corrigidos

- **Servidor caía ao iniciar.** Em `backend/src/routes/users.js`, a rota
  `POST /auth/createJobTag/:id` chamava o middleware de autenticação como função
  (`authMiddleware()`) em vez de passá-lo por referência — quebrava a inicialização do Express.
- **Tipo de conta (trabalhador/empresa) não era salvo.** O campo `tipo` não existia no schema
  `User` (`backend/src/models/User.js`). Toda conta virava `"trabalhador"` depois do login,
  não importa o que a pessoa escolhesse no cadastro — quebrava silenciosamente a vitrine de
  trabalhadores e qualquer tela que dependesse de saber se o usuário é empresa.
- **Campo `contato` também não era salvo**, pelo mesmo motivo — ausente do schema, apesar de já
  ser usado pela API e pela interface.
- **Criar/listar vagas falhava com "não foi possível conectar ao servidor".** O proxy de
  desenvolvimento do Vite (`frontend/vite.config.ts`) só encaminhava `/auth` e `/uploads` para o
  backend; `/trabalhos` caía no próprio front-end. Também deixava "Meus Trabalhos" silenciosamente
  vazio.
- **Rota de tags de trabalho (`/auth/createJobTag/:id`) travava a requisição** — não enviava
  nenhuma resposta HTTP — e o schema de `jobTags` misturava tipos de forma inválida. Reescrita com
  validação, autorização (só o dono edita) e schema correto (`{ tag, price }`).

### ✨ Funcionalidade nova

- **Modal de criação de vaga** (`frontend/src/components/CriarTrabalhoDialog.tsx`), reutilizado
  em dois lugares: na área do usuário (aba de perfil da empresa) e na página `/vagas`. Cobre ~70%
  da tela, fundo escurecido, borda de destaque, fecha ao clicar fora ou apertar Esc.
- **Seletor de dia e hora**, em vez de um campo de texto livre — o campo "Hora" só habilita depois
  que um dia é escolhido.
- **`/vagas` conectada ao backend real** (`GET /trabalhos`), no lugar dos dados fixos (`vagasMock`)
  que existiam antes. Empresas veem um botão "Criar Vaga" direto na página; o botão de
  candidatura chama `POST /trabalhos/:id/candidatar` de verdade.
- Tipos e constantes de trabalho centralizados em `frontend/src/lib/trabalhos.ts`, compartilhados
  entre `User.tsx`, `Vagas.tsx` e o modal.

### ✅ Teste

- Suíte de teste de sistema (E2E) com Playwright: `frontend/tests/relatorio-teste.spec.ts` — 10
  casos, rodando num Chromium real contra o backend e o MongoDB de verdade (sem mocks), com
  limpeza automática dos dados de teste no final. **10/10 aprovados.**
- Relatório de teste com prints da aplicação rodando, publicado à parte para a disciplina.

### Arquivos alterados

```
backend/src/models/User.js         (schema: + tipo, + contato)
backend/src/routes/users.js        (createJobTag reescrita)
frontend/vite.config.ts            (proxy: + /trabalhos)
frontend/src/pages/User.tsx        (form de criar trabalho -> modal reutilizável)
frontend/src/pages/Vagas.tsx       (dados mock -> backend real, botão Criar Vaga)
```

### Arquivos novos

```
frontend/src/components/CriarTrabalhoDialog.tsx
frontend/src/lib/trabalhos.ts
frontend/tests/relatorio-teste.spec.ts
```

### Pendente para os próximos dias

- [ ] Página de recuperação de senha (`/recuperar` não tem rota).
- [ ] "Já candidatado" hoje só é lembrado durante a sessão do navegador — não persiste; o
      trabalhador também ainda não tem uma tela com a lista das próprias candidaturas.
- [ ] Estatísticas do trabalhador em `User.tsx` continuam zeradas (bicos, avaliação, horas).
- [ ] Chat entre usuários dentro da plataforma.
- [ ] `jobTags` (serviços com preço no perfil do trabalhador) só existe no backend — falta tela.
