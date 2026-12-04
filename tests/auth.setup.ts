import { test as setup, expect } from '@playwright/test'
import { LoginPage } from './pages/LoginPage'
import { usuarioTeste } from './data/testUsers'
import { ARQUIVO_SESSAO } from './data/auth'

// Faz o login UMA vez e salva a sessão (localStorage do Supabase).
// Os specs que usam storageState já começam logados, sem repetir o login.
setup('autenticar usuário de teste', async ({ page }) => {
  const loginPage = new LoginPage(page)
  await loginPage.goto()

  // Se a tela de login não aparece, o problema é o site (BASE_URL errado, deploy
  // quebrado ou variáveis do Supabase faltando na Vercel), não o login em si.
  await expect(
    loginPage.emailInput,
    `A tela de login não apareceu em ${page.url()}. Abra esse endereço no navegador: ` +
      'se a página ficar em branco, confira o BASE_URL e as variáveis VITE_ do projeto na Vercel.'
  ).toBeVisible({ timeout: 20_000 })

  await loginPage.login(usuarioTeste.email, usuarioTeste.password)

  // Espera a estante OU uma mensagem de erro do app, o que vier primeiro.
  // O login depende do Supabase e do primeiro carregamento do Vite: 5 s é pouco.
  const tituloEstante = page.getByRole('heading', { name: 'Minha Estante' })
  await expect(tituloEstante.or(loginPage.erroMensagem)).toBeVisible({ timeout: 20_000 })
  await expect(loginPage.erroMensagem, 'O app recusou o login do usuário de teste').toHaveCount(0)

  await page.context().storageState({ path: ARQUIVO_SESSAO })
})
