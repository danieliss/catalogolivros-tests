import { test, expect } from '@playwright/test'
import { MinhaEstantePage } from '../pages/MinhaEstantePage'
import { EstantePublicaPage } from '../pages/EstantePublicaPage'
import { ARQUIVO_SESSAO } from '../data/auth'

test.describe('Busca na Estante Pública', () => {
  test.describe.configure({ mode: 'serial' })
  test.use({ storageState: ARQUIVO_SESSAO })

  const isbn = '6555320354' // A hora da estrela, Clarice Lispector

  test.beforeEach(async ({ page }) => {
    const estantePage = new MinhaEstantePage(page)
    await estantePage.goto()
    await estantePage.removerTodas(isbn)
    await estantePage.adicionarLivro(isbn)
    await expect(estantePage.livroCard(isbn)).toHaveCount(1, { timeout: 15_000 })
  })

  test.afterEach(async ({ page }) => {
    const estantePage = new MinhaEstantePage(page)
    await estantePage.goto()
    await estantePage.removerTodas(isbn)
  })

  test('buscar por título encontra o livro', async ({ page }) => {
    const publicaPage = new EstantePublicaPage(page)
    await publicaPage.goto()
    await publicaPage.buscar('A hora da estrela')

    await expect(publicaPage.livroCard(isbn)).toBeVisible()
  })

  test('buscar por autor encontra o livro', async ({ page }) => {
    const publicaPage = new EstantePublicaPage(page)
    await publicaPage.goto()
    await publicaPage.buscar('Clarice Lispector')

    await expect(publicaPage.livroCard(isbn)).toBeVisible()
  })

  test('buscar por editora encontra o livro', async ({ page }) => {
    const publicaPage = new EstantePublicaPage(page)
    await publicaPage.goto()
    await publicaPage.buscar('Rocco')
  
    await expect(publicaPage.livroCard(isbn)).toBeVisible()
  })

  test('busca sem correspondência mostra mensagem de vazio', async ({ page }) => {
    const publicaPage = new EstantePublicaPage(page)
    await publicaPage.goto()
    await publicaPage.buscar('termo-que-nao-existe-em-nenhum-livro-xyz')

    await expect(page.getByText('Nenhum livro encontrado.')).toBeVisible()
  })
})