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

## Limpeza concluída (06)
- [x] Removidas as pastas antigas `test/`, `paginas/` e `Projeto/` (protótipos HTML/CSS fora do app).
- [x] Usuário de teste `teste@diagnostico.com` verificado/removido do banco (script executado; retornou 0, ou seja, já não existia). Script temporário de limpeza removido.

## A fazer / pendências
- [ ] Página de recuperação de senha (`/recuperar` não tem rota) — será tratada por um integrante do TCC.
- [ ] `Vagas.tsx` usa dados mock — implementar CRUD de vagas no backend.
- [ ] Estatísticas de `User.tsx` estão zeradas (bicos, avaliação, horas).
- [ ] Parte para diferenciar o Trabalhador do Empresa/cliente
- [ ] editar perfil de usuarios, para ter mais caracteristicas e descrições.
- [ ] criar parte para criar novos trabalhos{
      Criar area dentro do usuario cliente para criar trabalho;
      dentro da area tera as partes que as pessoas precisam saber (titúlo, descrição, requisitos, tópico que ele se encaixa, localização, tanto a ganhar, quem publicou (fica automatico), hora e dia a ser feito, botão para colocar se é urgente ou não)
      }
- [ ] criar parte que o trabalhador pode acessar para aceitar o trabalho, trocar o botão de "Contratar" para ver mais, dai quando ele for ver mais aparece a opção de cadastrar.
- [ ] Editar parte dos trabalhadores{
      para que apareça somente quem é trabalhador;
      aparecer a opção de "ver mais" para poder ver mais sobre o perfil;
      aparecer a opção de conversar via Chat com o trabalhador
      } 
- [ ] fazer um chat para que os usuarios possam falar entre si dentro da plataforma.