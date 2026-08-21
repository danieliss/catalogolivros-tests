import { test, expect } from '@playwright/test'
import { LoginPage } from '../pages/LoginPage'
import { MinhaEstantePage } from '../pages/MinhaEstantePage'
import { EstantePublicaPage } from '../pages/EstantePublicaPage'
import { usuarioTeste } from '../data/testUsers'

test.describe('Busca na Estante Pública', () => {
  test.describe.configure({ mode: 'serial' })

  const isbn = '6555320354' // A hora da estrela, Clarice Lispector

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page)
    await loginPage.goto()
    await loginPage.login(usuarioTeste.email, usuarioTeste.password)

    const estantePage = new MinhaEstantePage(page)
    await estantePage.adicionarLivro(isbn)
    await expect(estantePage.livroCard(isbn)).toBeVisible()
  })

  test.afterEach(async ({ page }) => {
    const estantePage = new MinhaEstantePage(page)
    await estantePage.goto()
    await estantePage.removerLivro(isbn)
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