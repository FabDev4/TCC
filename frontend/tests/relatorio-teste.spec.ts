/**
 * Suíte de teste de sistema (E2E) do fluxo "Empresa cria uma vaga (bico)".
 *
 * Escrita para o relatório de teste de software da disciplina — executa a aplicação
 * Bicando Bicos de ponta a ponta num navegador real (Chromium, via Playwright) contra o
 * backend (Express + MongoDB) e o frontend (React + Vite) rodando localmente.
 *
 * Como rodar (com backend na porta 3000 e frontend já no ar):
 *   PW_BASE_URL=http://localhost:<porta-do-vite> npx playwright test tests/relatorio-teste.spec.ts --reporter=list
 *
 * Os prints de cada etapa são salvos em test-results/relatorio/ (não versionado).
 */
import { test, expect, type Page } from "@playwright/test";

const BASE_URL = process.env.PW_BASE_URL || "http://localhost:8080";
const SHOT_DIR = "test-results/relatorio";

const timestamp = Date.now();
const NOME = "Empresa Teste QA";
const EMAIL = `qa_empresa_${timestamp}@example.com`;
const SENHA = "Senha123";
const TITULO_VAGA = `Pintor Residencial QA ${timestamp}`;

test.describe.configure({ mode: "serial" });
test.use({ viewport: { width: 1440, height: 900 } });

let page: Page;
let userId = "";
let userToken = "";
let trabalhoId = "";

test.beforeAll(async ({ browser }) => {
  page = await browser.newPage();
});

test.afterAll(async () => {
  // Limpeza: remove a vaga e o usuário de teste criados durante a suíte,
  // para não deixar dados de teste na base de dados real.
  try {
    if (trabalhoId && userToken) {
      await page.request.delete(`${BASE_URL}/trabalhos/${trabalhoId}`, {
        headers: { Authorization: `Bearer ${userToken}` },
      });
    }
    if (userId && userToken) {
      await page.request.delete(`${BASE_URL}/auth/delete/${userId}`, {
        headers: { Authorization: `Bearer ${userToken}` },
      });
    }
  } finally {
    await page.close();
  }
});

test("TC01 - Cadastro de novo usuário (tipo empresa/cliente)", async () => {
  await page.goto(`${BASE_URL}/login`);
  await page.getByRole("button", { name: "Cadastrar" }).click();

  await page.getByPlaceholder("Nome completo").fill(NOME);
  await page.getByRole("button", { name: "Empresa/Cliente" }).click();
  await page.getByPlaceholder("E-mail").fill(EMAIL);
  await page.getByPlaceholder("Senha", { exact: true }).fill(SENHA);
  await page.getByPlaceholder("Confirmar senha").fill(SENHA);

  await page.screenshot({ path: `${SHOT_DIR}/01-cadastro-preenchido.png` });

  await page.locator("form").getByRole("button", { name: "Criar Conta" }).click();

  await expect(page.getByText("Conta criada! Faça login para continuar.")).toBeVisible({
    timeout: 10000,
  });
});

test("TC02 - Login com as credenciais recém-criadas", async () => {
  await page.getByPlaceholder("E-mail").fill(EMAIL);
  await page.getByPlaceholder("Senha", { exact: true }).fill(SENHA);
  await page.locator("form").getByRole("button", { name: "Entrar", exact: true }).click();

  await expect(page).toHaveURL(/\/user$/, { timeout: 10000 });
  await expect(page.getByText(/Olá, Empresa!/)).toBeVisible();

  await page.screenshot({ path: `${SHOT_DIR}/02-area-do-usuario.png`, fullPage: true });
});

test("TC03 - Abrir o modal 'Criar Trabalho' (overlay escurecido + borda visível)", async () => {
  await page.getByRole("button", { name: "Criar Trabalho" }).click();

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Criar novo trabalho")).toBeVisible();

  await page.screenshot({ path: `${SHOT_DIR}/03-modal-aberto.png` });
});

test("TC04 - Validação: não deixa publicar sem título", async () => {
  await page.locator("form").getByRole("button", { name: "Publicar Trabalho" }).click();

  await expect(page.getByText("Informe um título para o trabalho")).toBeVisible({
    timeout: 5000,
  });
  // O modal deve continuar aberto — nada foi enviado ao servidor.
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("TC05 - Seletor de dia e hora (hora só habilita depois do dia)", async () => {
  const dia = page.locator("#dlg-dia");
  const hora = page.locator("#dlg-hora");

  await expect(hora).toBeDisabled();

  await dia.fill("2026-09-20");
  await expect(hora).toBeEnabled();
  await hora.fill("09:30");

  await page.screenshot({ path: `${SHOT_DIR}/05-dia-e-hora-selecionados.png` });
});

test("TC06 - Preencher e publicar a vaga com sucesso", async () => {
  await page.locator("#dlg-titulo").fill(TITULO_VAGA);
  await page.locator("#dlg-descricao").fill("Pintura de sala e quarto, dois cômodos.");
  await page.locator("#dlg-requisitos").fill("Experiência comprovada com tinta látex");
  await page.locator("#dlg-local").fill("Lorena, SP");
  await page.locator("#dlg-valor").fill("R$ 200 ou a combinar");

  await page.screenshot({ path: `${SHOT_DIR}/06-formulario-preenchido.png` });

  await page.locator("form").getByRole("button", { name: "Publicar Trabalho" }).click();

  await expect(page.getByText("Trabalho criado com sucesso!")).toBeVisible({ timeout: 10000 });
  await expect(page.getByRole("dialog")).toBeHidden();

  // A vaga deve aparecer na lista "Meus Trabalhos" da própria página.
  await expect(page.getByText(TITULO_VAGA)).toBeVisible({ timeout: 10000 });
  await page.screenshot({ path: `${SHOT_DIR}/06-vaga-criada-meus-trabalhos.png`, fullPage: true });
});

test("TC07 - A vaga aparece na vitrine pública de Bicos (/vagas)", async () => {
  await page.goto(`${BASE_URL}/vagas`);
  await expect(page.getByText(TITULO_VAGA)).toBeVisible({ timeout: 10000 });
  await page.screenshot({ path: `${SHOT_DIR}/07-vaga-na-vitrine-publica.png`, fullPage: true });
});

test("TC08 - Clicar fora do modal fecha e mantém a tela anterior", async () => {
  await page.goto(`${BASE_URL}/user`);
  await page.getByRole("button", { name: "Criar Trabalho" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();

  // Clica bem no canto, fora da área do modal (que ocupa ~70% central da tela).
  await page.mouse.click(5, 5);

  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page).toHaveURL(/\/user$/);
});

test("TC09 - Rota protegida redireciona para /login quando deslogado", async () => {
  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page).toHaveURL(/\/$/, { timeout: 10000 });

  await page.goto(`${BASE_URL}/user`);
  await expect(page).toHaveURL(/\/login$/, { timeout: 10000 });
  await page.screenshot({ path: `${SHOT_DIR}/09-redirecionado-para-login.png` });
});

test("TC10 (apoio) - Recupera token/id via API para a limpeza final", async () => {
  const res = await page.request.post(`${BASE_URL}/auth/`, {
    data: { email: EMAIL, password: SENHA },
  });
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  userToken = body.token;
  userId = body.user.id;

  const trabalhos = await page.request.get(`${BASE_URL}/trabalhos/meus`, {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  const lista = await trabalhos.json();
  const criado = (lista as Array<{ _id: string; titulo: string }>).find(
    (t) => t.titulo === TITULO_VAGA,
  );
  trabalhoId = criado?._id || "";
  expect(trabalhoId).not.toBe("");
});
