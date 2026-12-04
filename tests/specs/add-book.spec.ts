import { test, expect } from '@playwright/test'
import { MinhaEstantePage } from '../pages/MinhaEstantePage'
import { ARQUIVO_SESSAO } from '../data/auth'

test.describe('Adicionar livro', () => {
  // Começa já logado com a sessão salva pelo projeto "setup" (menos logins = sem limite do Supabase).
  test.use({ storageState: ARQUIVO_SESSAO })

  const isbn = '6555320354'
  let estantePage: MinhaEstantePage

  test.beforeEach(async ({ page }) => {
    estantePage = new MinhaEstantePage(page)
    await estantePage.goto()
    await estantePage.removerTodas(isbn)
  })

  test.afterEach(async () => {
    await estantePage.removerTodas(isbn)
  })

  test('adicionar livro com ISBN válido exibe o livro na estante', async () => {
    await estantePage.adicionarLivro(isbn)

    await expect(estantePage.livroCard(isbn)).toHaveCount(1, { timeout: 15_000 })

    await estantePage.removerLivro(isbn)
    await expect(estantePage.livroCard(isbn)).toHaveCount(0)
  })

  test('adicionar livro com ISBN inexistente mostra mensagem de erro', async () => {
    await estantePage.adicionarLivro('655514444320354')

    await expect(estantePage.erroMensagem).toHaveText('ISBN não encontrado.', { timeout: 15_000 })
  })
})
