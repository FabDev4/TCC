---

# BICANDO BICOS: PLATAFORMA DIGITAL DE CONEXÃO PARA TRABALHOS RÁPIDOS

**Autores:** Luiz Henrique, Fabrício Rodrigues, João Pedro, Kauã Alexandre, Anne Cristini, Nattan Medeiros

**Orientador(a):** (nome do orientador)

**Instituição:** ETEC — Curso Técnico em Desenvolvimento de Sistemas

**Ano:** 2025

---

## RESUMO

O presente trabalho tem por objetivo apresentar o desenvolvimento de uma plataforma web denominada
*Bicando Bicos*, cuja finalidade é conectar pessoas que buscam trabalhos de curto prazo — conhecidos
coloquialmente como "bicos" — a contratantes que necessitam de serviços rápidos e pontuais. A solução
proposta abrange a criação de uma aplicação de front-end responsiva, desenvolvida em React com
TypeScript, e de uma aplicação de back-end construída com Node.js e Express, utilizando o MongoDB como
banco de dados. A plataforma contempla funcionalidades de cadastro e autenticação de usuários, gestão
de perfil com upload de fotografia, controle de visibilidade pública do perfil e uma vitrine de
profissionais. Como resultado, obteve-se um sistema funcional e intuitivo, capaz de promover a geração
de renda e a otimização da conexão entre oferta e demanda de serviços de curta duração.

**Palavras-chave:** trabalho temporário; plataforma web; autenticação; desenvolvimento de sistemas;
React; Node.js.

---

## SUMÁRIO

1. INTRODUÇÃO
   - 1.1 Problema
   - 1.2 Objetivos
   - 1.3 Justificativa
2. FUNDAMENTAÇÃO TEÓRICA
   - 2.1 Economia informal e trabalho temporário
   - 2.2 Aplicações web e arquitetura cliente-servidor
   - 2.3 Autenticação e segurança da informação
3. METODOLOGIA
   - 3.1 Materiais e ferramentas
   - 3.2 Arquitetura da aplicação
   - 3.3 Modelo de dados
4. DESENVOLVIMENTO
   - 4.1 Back-end
   - 4.2 Front-end
   - 4.3 Funcionalidades implementadas
5. RESULTADOS E DISCUSSÃO
6. CONSIDERAÇÕES FINAIS
7. REFERÊNCIAS

---

## 1 INTRODUÇÃO

A busca por trabalho de curta duração é uma realidade de parcela significativa da população brasileira.
A informalidade, embora amplamente presente no cotidiano, carece de mecanismos eficientes que aproximem
quem oferece determinado serviço de quem dele necessita. É nesse contexto que surge o *Bicando Bicos*,
uma iniciativa acadêmica destinada a suprir essa lacuna por meio de uma plataforma digital acessível e
de fácil utilização.

O presente documento tem como propósito descrever, de forma técnica, o processo de desenvolvimento do
sistema, seus requisitos, a arquitetura empregada e as funcionalidades entregues, de modo a servir como
referência para a documentação e para o artigo científico do projeto.

### 1.1 Problema

Observa-se que a contratação de trabalhadores para serviços pontuais é, com frequência, realizada de
forma fragmentada, dependendo de indicações pessoais ou de meios de comunicação de baixa estruturação.
Tal cenário dificulta tanto a obtenção de renda por parte do trabalhador quanto a localização de
profissionais qualificados por parte do contratante. Desse modo, evidencia-se a necessidade de uma
solução tecnológica que centralize e facilite essa conexão.

### 1.2 Objetivos

O objetivo geral do projeto é desenvolver uma plataforma web que permita o cadastro de trabalhadores e
contratantes, bem como a divulgação de perfis profissionais voltados a trabalhos de curto prazo.

Como objetivos específicos, destacam-se:

- a) implementar sistema de cadastro e autenticação de usuários;
- b) permitir a edição de dados pessoais e o envio de fotografia de perfil;
- c) possibilitar o controle de visibilidade pública do perfil;
- d) disponibilizar uma página de listagem de profissionais;
- e) assegurar a proteção de dados por meio de criptografia de senhas e autenticação por token.

### 1.3 Justificativa

A relevância do projeto reside no potencial de impacto social e econômico da proposta. Ao estruturar, em
ambiente digital, a oferta de mão de obra temporária, contribui-se para a geração de renda e para a
otimização do tempo de contratantes e prestadores. Ademais, o desenvolvimento do sistema proporciona
aplicação prática dos conhecimentos adquiridos no curso técnico, envolvendo programação web, banco de
dados, segurança e usabilidade.

---

## 2 FUNDAMENTAÇÃO TEÓRICA

### 2.1 Economia informal e trabalho temporário

O trabalho informal é caracterizado pela ausência de vínculo empregatício formal e pela prestação de
serviços de forma eventual. Os denominados "bicos" representam uma fração considerável dessa economia,
mobilizando profissionais de diversas áreas, como construção, limpeza, eventos e montagem. A inserção
desses trabalhadores em plataformas digitais amplia suas oportunidades de renda e reduz a assimetria de
informação entre as partes.

### 2.2 Aplicações web e arquitetura cliente-servidor

As aplicações web modernas são frequentemente estruturadas em duas camadas complementares: o front-end,
responsável pela interface com o usuário, e o back-end, responsável pela lógica de negócio e pelo acesso
aos dados. A comunicação entre essas camadas ocorre por meio de requisições HTTP, geralmente em formato
JSON. No presente projeto, adota-se o modelo de *Single Page Application* (SPA), em que a aplicação de
front-end consome uma API REST.

### 2.3 Autenticação e segurança da informação

A segurança de uma aplicação web exige a proteção dos dados sensíveis dos usuários. Dentre as técnicas
empregadas, destaca-se a criptografia de senhas por meio do algoritmo bcrypt, que gera um hash
irreversível. Adicionalmente, utiliza-se o JSON Web Token (JWT) para a manutenção de sessões de usuário,
permitindo que o servidor identifique requisições autenticadas sem armazenar estado.

---

## 3 METODOLOGIA

### 3.1 Materiais e ferramentas

O desenvolvimento foi conduzido com base em ferramentas de código aberto e ambientes de programação
modernos. As principais tecnologias empregadas encontram-se sintetizadas no Quadro 1.

**Quadro 1 — Tecnologias utilizadas**

| Camada | Tecnologia | Finalidade |
|--------|-----------|------------|
| Back-end | Node.js, Express | Criação da API e rotas |
| Back-end | MongoDB, Mongoose | Persistência e modelagem de dados |
| Autenticação | bcryptjs, jsonwebtoken | Criptografia de senha e geração de token |
| Front-end | React, TypeScript | Construção da interface |
| Front-end | Vite | Ferramenta de build e servidor de desenvolvimento |
| Front-end | Tailwind CSS, shadcn/ui | Estilização e componentes de interface |
| Versionamento | Git, GitHub | Controle de versão e colaboração |

### 3.2 Arquitetura da aplicação

A solução adota a arquitetura cliente-servidor. O front-end comunica-se com o back-end por intermédio
de um proxy de desenvolvimento, encaminhando as requisições às rotas da API. O back-end, por sua vez,
realiza a leitura e escrita no banco de dados MongoDB. A Figura 1 ilustra, de forma simplificada, essa
estrutura.

    Usuário ⇄ Front-end (React/Vite:8080) ⇄ Proxy /auth ⇄ Back-end (Express:3000) ⇄ MongoDB

### 3.3 Modelo de dados

A coleção principal do banco armazena os usuários da plataforma. Cada registro contém nome, e-mail,
senha criptografada, fotografia de perfil, tipo de perfil (trabalhador ou empresa) e indicador de
visibilidade pública, entre outros atributos. Esse modelo permite atender tanto ao fluxo de autenticação
quanto à exibição da vitrine de profissionais.

---

## 4 DESENVOLVIMENTO

### 4.1 Back-end

O back-end foi estruturado em camadas, contemplando o servidor, as rotas, os modelos e os middlewares.
O servidor centraliza a configuração de CORS, o parse de requisições, a disponibilização de arquivos
estáticos (fotografias) e a conexão com o banco de dados.

As principais rotas da API, todas montadas sob o prefixo `/auth`, estão descritas no Quadro 2.

**Quadro 2 — Endpoints da API**

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/auth/cadastro` | Cadastro de novo usuário |
| POST | `/auth/` | Autenticação e geração de token |
| GET | `/auth/me` | Dados do usuário autenticado |
| GET | `/auth/users` | Lista de usuários com perfil público |
| GET | `/auth/users/all` | Lista de todos os usuários |
| PUT | `/auth/update/:id` | Atualização de dados do perfil |
| POST | `/auth/upload/:id` | Envio de fotografia de perfil |
| DELETE | `/auth/delete/:id` | Exclusão de usuário |

### 4.2 Front-end

A interface foi desenvolvida em React com TypeScript, empregando componentes reutilizáveis. O contexto
de autenticação (*AuthContext*) centraliza o estado da sessão, persistindo o token e os dados do usuário
no *localStorage*. As rotas da aplicação são gerenciadas pelo React Router, com proteção de acesso à
área do usuário.

### 4.3 Funcionalidades implementadas

As funcionalidades entregues incluem:

- cadastro de usuários com validação de dados e criptografia de senha;
- autenticação com geração de token JWT;
- edição de nome, e-mail e senha;
- envio de fotografia de perfil com limite de tamanho;
- controle de visibilidade pública do perfil;
- listagem e busca de profissionais;
- redirecionamento de usuários não autenticados para a página de login ao tentar ações restritas.

---

## 5 RESULTADOS E DISCUSSÃO

Ao final da etapa de desenvolvimento, obteve-se um sistema funcional que atende aos objetivos propostos.
O fluxo de cadastro e login foi validado, bem como as operações de edição de perfil e envio de fotografia.
A funcionalidade de visibilidade pública demonstrou eficácia ao ocultar ou exibir o perfil do trabalhador
na página de profissionais.

Entre as limitações identificadas, destaca-se a utilização de dados simulados na página de vagas, cuja
integração com o banco de dados configura etapa futura de evolução do sistema. Observou-se, ainda, a
importância de aprimoramentos na experiência do usuário e da implementação de mecanismos adicionais de
recuperação de senha.

---

## 6 CONSIDERAÇÕES FINAIS

O projeto *Bicando Bicos* alcançou o objetivo de desenvolver uma plataforma digital de conexão entre
trabalhadores e contratantes, aliando funcionalidades essenciais de autenticação e gestão de perfil a
uma interface moderna e acessível. A experiência adquirida ao longo do desenvolvimento proporcionou aos
integrantes a aplicação prática de conceitos de programação, banco de dados e segurança. Como trabalhos
futuros, sugerem-se a implementação do módulo de vagas com persistência, a integração com serviço de
e-mail para recuperação de senha e a ampliação de funcionalidades de avaliação entre usuários.

---

## 7 REFERÊNCIAS

ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. **NBR 6023**: informação e documentação — referências —
elaboração. Rio de Janeiro: ABNT, 2018.

ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. **NBR 14724**: informação e documentação — trabalhos
acadêmicos — apresentação. Rio de Janeiro: ABNT, 2011.

DEVMEDIA. **Node.js e Express: guia de introdução**. Disponível em: https://www.devmedia.com.br. Acesso
em: (data de acesso).

FACEBOOK. **React: biblioteca JavaScript para criar interfaces de usuário**. Disponível em:
https://reactjs.org. Acesso em: (data de acesso).

MONGOOSE. **Mongoose ODM — documentação oficial**. Disponível em: https://mongoosejs.com. Acesso em:
(data de acesso).

VITE. **Vite: ferramenta de build front-end — documentação oficial**. Disponível em:
https://vitejs.dev. Acesso em: (data de acesso).

---

## APÊNDICE A — GLOSSÁRIO DE TERMOS

- **API:** Application Programming Interface — interface de comunicação entre sistemas.
- **Back-end:** camada responsável pela lógica de negócio e acesso aos dados.
- **Front-end:** camada responsável pela interface exibida ao usuário.
- **JWT:** JSON Web Token — token utilizado para autenticação.
- **SPA:** Single Page Application — aplicação de página única.
