import { test, expect } from '@playwright/test'
import { LoginPage } from '../pages/LoginPage'
import { MinhaEstantePage } from '../pages/MinhaEstantePage'
import { usuarioTeste } from '../data/testUsers'

test.describe('Remover livro', () => {
  let estantePage: MinhaEstantePage
  const isbn = '8551005723'
  
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page)
    await loginPage.goto()
    await loginPage.login(usuarioTeste.email, usuarioTeste.password)

    estantePage = new MinhaEstantePage(page)

    // setup: garante que existe um livro para remover neste teste
    await estantePage.adicionarLivro(isbn)
    await expect(estantePage.livroCard(isbn)).toBeVisible()
  })

  test('remover livro existente some da estante', async ({ page }) => {
    await estantePage.removerLivro(isbn)

    await expect(page.getByTestId(`livro-${isbn}`)).toHaveCount(0)
  })
})