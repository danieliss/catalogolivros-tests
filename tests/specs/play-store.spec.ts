import { test, expect } from '@playwright/test'

// Requisitos do Google Play que precisam estar acessíveis SEM login:
// Termos de Uso (conteúdo gerado por usuários), página de exclusão de conta
// (link informado na Data Safety) e Política de Privacidade.
test.describe('Requisitos da Play Store (páginas públicas)', () => {
  test('rodapé tem link para os Termos de Uso', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('contentinfo').getByRole('link', { name: 'Termos de Uso' }).click()
    await expect(page).toHaveURL(/\/termos$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Termos de Uso do CatalogaLivros')
  })

  test('Termos de Uso explicam conteúdo proibido e como denunciar', async ({ page }) => {
    await page.goto('/termos')
    await expect(page.getByRole('heading', { name: '4. Conteúdo proibido' })).toBeVisible()
    await expect(page.getByRole('heading', { name: '5. Moderação e denúncias' })).toBeVisible()
  })

  test('página de exclusão de conta abre sem login e explica o passo a passo', async ({ page }) => {
    await page.goto('/excluir-conta')
    await expect(page).toHaveURL(/\/excluir-conta$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Como excluir sua conta do CatalogaLivros'
    )
    await expect(page.getByText('Excluir minha conta', { exact: false }).first()).toBeVisible()
    await expect(page.getByRole('heading', { name: 'O que é apagado' })).toBeVisible()
  })

  test('Política de Privacidade leva ao passo a passo de exclusão', async ({ page }) => {
    await page.goto('/politica-privacidade')
    await page.getByRole('link', { name: 'passo a passo completo' }).click()
    await expect(page).toHaveURL(/\/excluir-conta$/)
  })

  test('cadastro pede concordância com Termos e Política', async ({ page }) => {
    await page.goto('/cadastro')
    const aviso = page.locator('.aviso-consentimento')
    await expect(aviso.getByRole('link', { name: 'Termos de Uso' })).toBeVisible()
    await expect(aviso.getByRole('link', { name: 'Política de Privacidade' })).toBeVisible()
  })

  test('"Entrar com Google" no site chama o login do Supabase com provider google', async ({ page }) => {
    // Não queremos sair do app para o Google de verdade: interceptamos e abortamos.
    await page.route('**/auth/v1/authorize**', (route) => route.abort())
    await page.goto('/login')

    const [requisicao] = await Promise.all([
      page.waitForRequest('**/auth/v1/authorize**'),
      page.getByRole('button', { name: 'Entrar com Google' }).click(),
    ])

    const url = new URL(requisicao.url())
    expect(url.searchParams.get('provider')).toBe('google')
    expect(url.searchParams.get('redirect_to')).toContain('/estante')
  })
})

test.describe('Sem internet', () => {
  test('mostra aviso quando a conexão cai e esconde quando volta', async ({ page, context }) => {
    await page.goto('/login')
    const aviso = page.getByTestId('aviso-offline')
    await expect(aviso).toHaveCount(0)

    await context.setOffline(true)
    await expect(aviso).toBeVisible()
    await expect(aviso).toHaveText(/sem internet/i)

    await context.setOffline(false)
    await expect(aviso).toHaveCount(0)
  })
})
