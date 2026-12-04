import { test, expect } from '@playwright/test'
import { MinhaEstantePage } from '../pages/MinhaEstantePage'
import { ARQUIVO_SESSAO } from '../data/auth'

test.describe('Remover livro', () => {
  test.use({ storageState: ARQUIVO_SESSAO })

  const isbn = '8551005723'
  let estantePage: MinhaEstantePage

  test.beforeEach(async ({ page }) => {
    estantePage = new MinhaEstantePage(page)
    await estantePage.goto()
    // setup: exatamente UMA cópia do livro na estante
    await estantePage.removerTodas(isbn)
    await estantePage.adicionarLivroEEsperar(isbn)
  })

  test.afterEach(async () => {
    await estantePage.removerTodas(isbn)
  })

  test('remover livro existente some da estante', async () => {
    await estantePage.removerLivro(isbn)

    await expect(estantePage.livroCard(isbn)).toHaveCount(0)
  })
})
