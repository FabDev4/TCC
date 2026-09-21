# Changelog — Bicando Bicos

Registro do que foi feito em cada sessão de trabalho no projeto.

## 21/09/2026 (parte 8) — contratar candidato + ajustes pedidos

### Resumo

Quinto item do roteiro: a empresa agora pode contratar um candidato direto do dialog de perfil.
Também resolvidas três pendências pontuais pedidas junto: tirar "Horas Trabalhadas" do perfil,
limpar foto antiga do disco a cada novo upload, e anotar "recuperação de senha" como etapa final.

### ✨ Funcionalidade nova

- **`Trabalho.contratado`** (`backend/src/models/Trabalho.js`): novo campo, referência pro `User`
  escolhido (`null` até alguém ser contratado).
- **`POST /trabalhos/:id/contratar/:candidatoId`** (`backend/src/routes/trabalhos.js`, protegida,
  só o dono do trabalho): valida que o candidato realmente está em `candidatos`, que a vaga ainda
  não está fechada, marca `contratado` + `status: 'fechado'`, e cria uma notificação pro escolhido
  ("Fulano te contratou para 'X'!").
- **`GET /trabalhos/meus` e `GET /trabalhos/candidaturas`** agora populam `contratado` também, pra
  o front saber quem foi o escolhido em cada trabalho.
- **`VerPerfilDialog.tsx`**: ganhou uma prop opcional `contratar` — quando presente (só quando
  aberto a partir da lista de candidatos de um trabalho, não na vitrine pública), mostra um botão
  "Contratar", ou "Contratado para este trabalho" se já foi esse candidato, ou nada se a vaga já
  foi preenchida por outra pessoa.
- **`User.tsx`**: lista de candidatos ganha badge "CONTRATADO" no escolhido; "Minhas Candidaturas"
  (lado do trabalhador) mostra "Você foi contratado!" em destaque quando for o caso.

### 🐛 Bugs corrigidos / ajustes pedidos

- **Foto antiga não era apagada ao trocar de avatar.** `POST /auth/upload/:id` agora busca o
  avatar atual antes de trocar e remove o arquivo antigo do disco depois do update — sem isso,
  cada troca de foto deixava um arquivo órfão em `backend/uploads/`.
- **"Horas Trabalhadas" removida** do card de estatísticas do trabalhador em `User.tsx` — não
  existia nenhum jeito de medir isso. A grade de estatísticas passou de 3 para 2 colunas nesse caso.
- **Roteiro atualizado**: "Recuperação de senha" virou item 8 (etapa final antes de encerrar o
  projeto) e "atualizar `documento.md`" virou item 9 (também deixado por último, de propósito).

### Arquivos alterados

```
backend/src/models/Trabalho.js         (+ campo contratado)
backend/src/routes/trabalhos.js        (+ POST /:id/contratar/:candidatoId, populate contratado)
backend/src/routes/users.js            (upload apaga a foto antiga do disco)
frontend/src/lib/trabalhos.ts          (+ contratado no tipo Trabalho)
frontend/src/components/VerPerfilDialog.tsx (+ prop contratar, botão Contratar)
frontend/src/pages/User.tsx            (contexto de contratação, badge CONTRATADO, "Você foi
                                         contratado!", remoção de Horas Trabalhadas)
```

### ✅ Verificação

- Backend: script de API confirmou que o primeiro arquivo de avatar é apagado do disco após o
  segundo upload.
- Teste Playwright temporário (não commitado): candidatura real → abrir perfil do candidato →
  "Contratar" → dialog muda para "Contratado para este trabalho" → lista de candidatos mostra
  CONTRATADO e o trabalho vira "Fechado" → notificação criada pro trabalhador (conferida via API)
  → "Minhas Candidaturas" do trabalhador mostra "Você foi contratado!". Prints conferidos
  visualmente.

## 21/09/2026 (parte 7) — notificações internas

### Resumo

Quarto item do roteiro: sistema de notificações dentro do site. Sem WebSocket — o sino da Navbar
faz polling a cada 30s. Hoje só a candidatura dispara notificação; o model é genérico para os
próximos gatilhos (contratação, mensagem de chat).

### ✨ Funcionalidade nova

- **`backend/src/models/Notificacao.js`** (novo): `destinatario`, `tipo`, `mensagem`, `link`
  (rota do front pra abrir ao clicar), `lida`.
- **`backend/src/routes/notificacoes.js`** (novo, montado em `/notificacoes`): `GET /` (lista as
  do usuário logado, mais recentes primeiro), `PUT /:id/lida`, `PUT /lidas` (marca todas).
- **Gatilho em `POST /trabalhos/:id/candidatar`**: ao se candidatar, cria uma notificação pra quem
  publicou o bico ("Fulano se candidatou para 'X'"), com link pra `/user`.
- **Sino na Navbar** (`frontend/src/components/Navbar.tsx`): ícone com contador de não lidas,
  atualizado por polling a cada 30s enquanto logado; aparece no menu desktop e mobile.
- **Área "Notificações" em `User.tsx`**: lista completa, item não lido em destaque (borda/fundo
  verde + ponto), clique marca como lida e navega pro `link` se tiver, botão "Marcar todas como
  lidas".

### Arquivos alterados

```
backend/src/models/Notificacao.js (novo)
backend/src/routes/notificacoes.js (novo)
backend/src/server.js              (monta /notificacoes)
backend/src/routes/trabalhos.js    (cria notificação ao candidatar-se)
frontend/src/lib/notificacoes.ts   (novo, tipo compartilhado)
frontend/src/components/Navbar.tsx (sino com contador, polling)
frontend/src/pages/User.tsx        (área de notificações)
frontend/vite.config.ts            (proxy: + /notificacoes)
```

### ✅ Verificação

- Teste Playwright temporário (não commitado): candidatura real via API gerou notificação;
  conferido o sino com badge "1" na Navbar, a mensagem na área de notificações do perfil, e que
  clicar marca como lida (muda de estilo e o resumo passa a dizer "Você está em dia."). Prints
  conferidos visualmente.

### Observação técnica

- Precisei reiniciar o servidor de dev do frontend depois de mudar `vite.config.ts` — o proxy do
  Vite não recarrega sozinho (diferente do resto do código, que tem hot reload).

## 21/09/2026 (parte 6) — dialog de perfil do trabalhador

### Resumo

Terceiro item do roteiro: um dialog de perfil reutilizável, usado tanto na vitrine pública quanto
na lista de candidatos de um trabalho (área da empresa).

### ✨ Funcionalidade nova

- **`GET /auth/users/:id`** (`backend/src/routes/users.js`, pública): retorna o perfil de um único
  usuário pelo id, mesmo padrão de segurança das outras rotas (remove só a senha). Pública porque
  também precisa funcionar para quem visita a vitrine sem estar logado.
- **`frontend/src/components/VerPerfilDialog.tsx`** (novo): busca o perfil por id quando abre (não
  depende de quem chamou já ter os dados completos — candidatos de um trabalho, por exemplo, só
  trazem nome/avatar/contato) e mostra avatar, nome, e-mail, localidade, tipo, avaliação, área,
  disponibilidade, bio, contato e todos os serviços (sem o limite de 5 da vitrine, aqui é o perfil
  completo).
- **Vitrine** (`Trabalhadores.tsx`): botão "Ver perfil" em cada card.
- **Candidatos de um trabalho** (`User.tsx`, dentro de "Meus Trabalhos"): cada linha de candidato
  virou um botão clicável que abre o mesmo dialog.

### Arquivos alterados

```
backend/src/routes/users.js            (+ GET /users/:id)
frontend/src/components/VerPerfilDialog.tsx (novo)
frontend/src/pages/Trabalhadores.tsx   (botão "Ver perfil" no card)
frontend/src/pages/User.tsx            (linha de candidato clicável)
```

### ✅ Verificação

- Teste Playwright temporário (não commitado): criou um trabalhador com bio/localidade/área/serviço
  e uma empresa com um bico + candidatura, abriu o dialog pelos dois pontos de entrada (vitrine e
  candidatos) e conferiu que os mesmos dados completos aparecem nos dois casos. Prints conferidos
  visualmente.

## 21/09/2026 (parte 5) — dialog "Ver mais" no bico

### Resumo

Segundo item do roteiro de melhorias: um dialog com os detalhes completos do bico em `/vagas`,
sem precisar de rota nova no backend (os dados já vêm completos em `GET /trabalhos`).

### ✨ Funcionalidade nova

- **`frontend/src/components/VerTrabalhoDialog.tsx`** (novo): dialog somente leitura — categoria,
  local, data/hora, valor, descrição, requisitos e um bloco "Publicado por" (avatar, nome, bio,
  contato de quem criou o bico). Tem o próprio botão "Candidatar-se", reaproveitando a mesma lógica
  de `handleContratar` já usada no card.
- **`Vagas.tsx`**: cada card agora tem dois botões — "Ver mais" (abre o dialog) e "Candidatar-se"
  (como já era). Estado `vagaSelecionada` controla qual bico está aberto no dialog.

### Arquivos alterados

```
frontend/src/components/VerTrabalhoDialog.tsx (novo)
frontend/src/pages/Vagas.tsx                   (botão "Ver mais" + integração do dialog)
```

### ✅ Verificação

- Teste Playwright temporário (não commitado): criou uma empresa + um bico via API, abriu "Ver
  mais" na UI e conferiu que título, descrição, requisitos e o bloco "Publicado por" aparecem
  corretos dentro do dialog. Print conferido visualmente.

## 21/09/2026 (parte 4) — melhorias no perfil do usuário

### Resumo

Primeira etapa de um roteiro maior de melhorias no perfil (definido em conversa): consertar a foto
distorcida e adicionar área de atuação, localidade e disponibilidade.

### 🐛 Bugs corrigidos

- **Foto de perfil distorcida.** `frontend/src/components/ui/avatar.tsx`: o `AvatarImage` não tinha
  `object-cover`, então o navegador usava o padrão `object-fit: fill`, esticando qualquer foto que
  não fosse já quadrada para caber no círculo. Bastou adicionar a classe.
- **`handleSave` em `User.tsx` apagava campos do usuário da sessão.** Reconstruía o objeto do
  usuário campo a campo (já tinha esquecido `jobTags` antes, e também não incluía `avatar`) —
  trocado por `{ ...user, name, email }`, que nunca mais vai esquecer um campo novo.

### ✨ Funcionalidade nova

- **Novos campos no perfil**: `area` (área de atuação, mesmas categorias de `Trabalho.categoria`),
  `localidade` (texto livre, "Cidade, UF") e `disponibilidade` (`disponivel`/`ocupado`, só
  relevante pro trabalhador) — schema em `backend/src/models/User.js`, aceitos em
  `PUT /auth/update/:id`.
- **UI em `User.tsx`**: campo de localidade e select de área no card "Sobre mim"; toggle de
  disponibilidade (`handleToggleDisponibilidade`, salva na hora, mesmo padrão do toggle de
  visibilidade) no card de status.
- **Vitrine pública** (`Trabalhadores.tsx`): cards agora mostram localidade (com ícone), área de
  atuação e um badge de disponibilidade (verde "Disponível" / cinza "Ocupado").

### Arquivos alterados

```
frontend/src/components/ui/avatar.tsx  (+ object-cover)
backend/src/models/User.js             (+ area, localidade, disponibilidade)
backend/src/routes/users.js            (PUT /update/:id aceita os 3 campos novos)
frontend/src/auth/AuthContext.tsx      (+ area, localidade, disponibilidade no tipo User)
frontend/src/pages/User.tsx            (novos campos no form, toggle de disponibilidade, fix handleSave)
frontend/src/pages/Trabalhadores.tsx   (exibição dos novos campos no card)
```

### ✅ Verificação

- Teste Playwright temporário (não commitado): upload de uma foto retangular (gerada via
  PowerShell/System.Drawing só para o teste) confirmando recorte correto sem esticar; toggle de
  disponibilidade; salvar localidade/área; conferir tudo na vitrine pública. Prints conferidos
  visualmente.

### Pendente para os próximos dias

- [ ] Recuperação de senha, estatísticas do trabalhador, chat, data fixa no teste E2E (itens já
      registrados nas sessões anteriores).
- [ ] Próximo da lista combinada com o usuário: dialog "ver mais" no bico, depois dialog de perfil
      do trabalhador, notificações, contratar candidato, chat, push (ver `TODO.md`).

## 21/09/2026 (parte 3) — correções na tela de Meus Serviços

### Resumo

Ajustes pedidos depois de revisar a tela de "Meus Serviços": limite de valor, limite de serviços
exibidos na vitrine (com layout específico) e capitalização.

### 🐛 Bugs corrigidos / ajustes

- **Valor por hora sem limite máximo.** Nada impedia cadastrar um preço absurdamente grande. Agora
  o máximo é `99.999,99` (7 dígitos) — validado no input (`max`), no cliente (antes de enviar) e no
  servidor (`backend/src/routes/users.js`, `PRECO_HORA_MAXIMO`), com a mesma mensagem de erro nos
  três lugares.
- **Vitrine pública sem limite de serviços por card.** Um trabalhador com muitos serviços
  bagunçava o layout do card. Agora mostra no máximo **5**, na ordem em que foram cadastrados
  (mais antigo primeiro — é a ordem natural do array `jobTags` no MongoDB), em grade de 2 colunas;
  quando sobra um serviço ímpar, ele ocupa a linha sozinho, centralizado.
- **Nomes de serviço sem capitalização.** "pintura residencial" agora aparece como "Pintura
  Residencial" na exibição (o valor salvo no banco continua exatamente como o trabalhador digitou;
  só a exibição é capitalizada).
- **Formato do preço trocado para padrão brasileiro.** Era `R$ 100.00` (ponto decimal); agora é
  `R$ 100,00` (vírgula decimal, `toLocaleString('pt-BR')`), consistente com o resto da interface em
  português.

### Arquivos alterados

```
frontend/src/lib/jobTags.ts (novo)     (PRECO_HORA_MAXIMO, MAX_SERVICOS_VITRINE, formatarPrecoHora, capitalizarTag)
frontend/src/pages/User.tsx            (validação de máximo, input com max, textos atualizados)
frontend/src/pages/Trabalhadores.tsx   (grade 2 colunas + limite de 5 + capitalização + formato pt-BR)
backend/src/routes/users.js            (validação de PRECO_HORA_MAXIMO no createJobTag)
backend/src/models/User.js             (comentário: price é valor por hora)
```

### ✅ Verificação

- Backend: preço no limite (99999.99) aceito com 201; acima do limite (100000) rejeitado com 400 e
  mensagem clara.
- UI: testado com 6 serviços cadastrados via API — a vitrine mostrou só os 5 primeiros, em 2
  colunas com o 5º centralizado, nomes capitalizados e preços em formato `R$ X,XX/hora`. Prints
  conferidos visualmente (teste Playwright temporário, não commitado).

## 21/09/2026 (parte 2) — tela de Meus Serviços (jobTags)

### Resumo

Segunda parte do dia: dar ao trabalhador uma tela para cadastrar os serviços que oferece (com
preço) e exibir isso publicamente na vitrine de Trabalhadores — a rota já existia no backend desde
16/09, mas sem tela nem forma de remover uma tag cadastrada por engano.

### ✨ Funcionalidade nova

- **`DELETE /auth/deleteJobTag/:id/:tagId`** (`backend/src/routes/users.js`, protegida): remove
  uma tag de trabalho específica do perfil do usuário logado.
- **Seção "Meus Serviços"** em `frontend/src/pages/User.tsx` (trabalhador): formulário para
  adicionar serviço + preço, e lista de badges com botão de remover.
- **Vitrine pública** (`frontend/src/pages/Trabalhadores.tsx`): cada card de trabalhador agora
  mostra os serviços/preços cadastrados, quando existirem.

### 🐛 Bugs corrigidos

- **`jobTags` desaparecia da sessão ao editar o perfil.** `handleSave` em `User.tsx` reconstruía o
  objeto do usuário do zero para `updateUser`, sem incluir `jobTags` — o campo ficava ausente do
  contexto (`AuthContext`) até o próximo carregamento de `/auth/me`. Corrigido incluindo
  `jobTags: user.jobTags` nessa reconstrução, no mesmo padrão já usado para `bio`/`contato`.

### Arquivos alterados

```
backend/src/routes/users.js           (+ DELETE /deleteJobTag/:id/:tagId)
frontend/src/auth/AuthContext.tsx     (+ tipo JobTag, + user.jobTags)
frontend/src/pages/User.tsx           (+ seção Meus Serviços, fix updateUser sem jobTags)
frontend/src/pages/Trabalhadores.tsx  (+ exibição de jobTags no card público)
```

### ✏️ Ajuste de requisito

- O preço do serviço não tinha unidade de tempo associada — ficava ambíguo se era um valor fechado
  ou por hora. Deixado explícito em todo lugar que é **valor por hora**: label do campo ("Valor
  por hora (R$)"), texto de ajuda com exemplo ("se 1 hora de pintura custa R$ 100, digite '100'")
  e exibição do badge ("R$ 100.00/hora"), tanto em `User.tsx` quanto na vitrine pública em
  `Trabalhadores.tsx`.

### ✅ Verificação

- Fluxo completo testado via API (criar/listar/remover tag, preço inválido rejeitado com 400) com
  usuário de teste real, limpo ao final.
- Fluxo de UI verificado num teste Playwright temporário (não commitado): cadastro, adicionar
  serviço em `/user`, conferir badge na vitrine pública em `/trabalhadores` — prints conferidos
  visualmente.

### Pendente para os próximos dias

- [ ] Página de recuperação de senha (`/recuperar` não tem rota).
- [ ] Estatísticas de `User.tsx` do trabalhador ainda zeradas (bicos, avaliação, horas).
- [ ] Chat entre usuários dentro da plataforma.
- [ ] Teste E2E (`relatorio-teste.spec.ts`) com data fixa (`2026-09-20`) já no passado — ver
      pendência da sessão anterior.

## 21/09/2026 (parte 1) — candidaturas do trabalhador

### Resumo

Foco do dia: fechar a pendência de candidaturas do trabalhador — persistir "já candidatado" entre
sessões e dar ao trabalhador uma tela para ver os bicos aos quais já se candidatou.

### ✨ Funcionalidade nova

- **`GET /trabalhos/candidaturas`** (`backend/src/routes/trabalhos.js`, protegida): lista os
  trabalhos onde o usuário logado aparece em `candidatos`, com os dados da empresa publicante
  (`name`, `avatar`, `contato`, `tipo`).
- **Seção "Minhas Candidaturas"** em `frontend/src/pages/User.tsx`, para o trabalhador — título,
  empresa, local, valor, data/hora e status (aberto/fechado) de cada bico já candidatado.

### 🐛 Bugs corrigidos

- **"Já candidatado" não persistia.** `Vagas.tsx` guardava isso num `Set` de estado local que
  resetava a cada recarregamento da página. `GET /trabalhos` (vitrine pública) agora popula
  `candidatos` com `_id`, e o front deriva quem já se candidatou a partir desse dado real do
  servidor, mantendo o feedback imediato do clique como complemento.

### Arquivos alterados

```
backend/src/routes/trabalhos.js     (+ GET /candidaturas, GET / agora popula candidatos._id)
frontend/src/pages/Vagas.tsx        ("já candidatado" derivado do servidor)
frontend/src/pages/User.tsx         (+ seção Minhas Candidaturas)
frontend/src/lib/trabalhos.ts       (candidatos.name agora opcional — nem todo endpoint popula)
```

### Pendente para os próximos dias

- [ ] Página de recuperação de senha (`/recuperar` não tem rota).
- [ ] Estatísticas de `User.tsx` do trabalhador ainda zeradas (bicos, avaliação, horas).
- [ ] `jobTags` (serviços com preço no perfil do trabalhador) só existe no backend — falta tela.
- [ ] Chat entre usuários dentro da plataforma.
- [ ] Teste E2E (`relatorio-teste.spec.ts`) tem uma data fixa (`2026-09-20`) no TC05/TC06 que já
      ficou no passado — está falhando por isso, não por regressão de código. Vale trocar por uma
      data calculada dinamicamente (ex.: `+2` dias a partir de hoje).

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
