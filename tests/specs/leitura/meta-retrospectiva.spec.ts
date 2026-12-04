import { test, expect } from '@playwright/test'
import { LoginPage } from '../../pages/LoginPage'
import { MinhaEstantePage } from '../../pages/MinhaEstantePage'
import { usuarioTeste } from '../../data/testUsers'
import { livroUnico } from '../../data/livrosTeste'

test.describe('Meta anual e retrospectiva', () => {
  let estante: MinhaEstantePage
  const livro = livroUnico('Meta')
  const ano = new Date().getFullYear()

  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page)
    await login.goto()
    await login.login(usuarioTeste.email, usuarioTeste.password)
    estante = new MinhaEstantePage(page)
    await expect(page).toHaveURL(/\/estante/)
  })

  test('definir a meta mostra o progresso "X de N livros"', async ({ page }) => {
    const meta = page.getByRole('region', { name: `Meta de leitura ${ano}` })
    const alterar = meta.getByRole('button', { name: 'Alterar meta' })
    if (await alterar.isVisible()) await alterar.click()

    await meta.getByLabel(`Quantos livros quer ler em ${ano}?`).fill('500')
    await meta.getByRole('button', { name: 'Salvar meta' }).click()

    await expect(meta.getByTestId('meta-progresso')).toHaveText(/\d+ de 500 livros/)
  })

  test('meta inválida mostra mensagem de erro', async ({ page }) => {
    const meta = page.getByRole('region', { name: `Meta de leitura ${ano}` })
    const alterar = meta.getByRole('button', { name: 'Alterar meta' })
    if (await alterar.isVisible()) await alterar.click()

    await meta.getByLabel(`Quantos livros quer ler em ${ano}?`).fill('0')
    await meta.getByRole('button', { name: 'Salvar meta' }).click()
    await expect(meta).toContainText('Escolha uma meta entre 1 e 1000 livros.')
  })

  test('livro marcado como lido aparece na retrospectiva do ano', async ({ page }) => {
    await estante.criarLivroDeTeste(livro.isbn, livro.titulo)
    await estante.abrirLivro(livro.isbn)
    await estante.marcarStatus('Lido')
    await estante.fecharModal()

    await page.getByRole('link', { name: /Minha retrospectiva/ }).click()
    await expect(page).toHaveURL(/\/retrospectiva/)
    await expect(page.getByTestId('retro-livros')).not.toHaveText('0')
    await expect(page.getByRole('img', { name: livro.titulo }).or(page.getByText(livro.titulo))).toBeVisible()

    await estante.goto()
    await estante.removerLivro(livro.isbn)
  })
})
