import { test, expect } from '@playwright/test'

// Páginas institucionais devem ficar acessíveis sem login, pelo rodapé (exigência de lojas e LGPD).
test.describe('Rodapé institucional', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
  })

  test('rodapé mostra os links de Sobre e Política de Privacidade', async ({ page }) => {
    const rodape = page.getByRole('contentinfo')
    await expect(rodape.getByRole('link', { name: 'Sobre o app' })).toBeVisible()
    await expect(rodape.getByRole('link', { name: 'Política de Privacidade' })).toBeVisible()
  })

  test('link Sobre o app abre a página Sobre', async ({ page }) => {
    await page.getByRole('contentinfo').getByRole('link', { name: 'Sobre o app' }).click()
    await expect(page).toHaveURL(/\/sobre$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sobre o CatalogaLivros')
  })

  test('link Política de Privacidade abre a política', async ({ page }) => {
    await page.getByRole('contentinfo').getByRole('link', { name: 'Política de Privacidade' }).click()
    await expect(page).toHaveURL(/\/politica-privacidade$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Política de Privacidade do CatalogaLivros')
  })

  test('cadastro mostra o aviso de consentimento com link para a política', async ({ page }) => {
    await page.goto('/cadastro')
    const aviso = page.getByText('Ao criar a conta, você concorda com a')
    await expect(aviso).toBeVisible()
    await aviso.getByRole('link', { name: 'Política de Privacidade' }).click()
    await expect(page).toHaveURL(/\/politica-privacidade$/)
  })

  test('página Sobre mostra a versão do app', async ({ page }) => {
    await page.goto('/sobre')
    await expect(page.getByText(/^Versão \d+(\.\d+)*$/)).toBeVisible()
  })
})
