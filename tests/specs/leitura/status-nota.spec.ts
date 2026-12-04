import { test, expect } from '@playwright/test'
import { LoginPage } from '../../pages/LoginPage'
import { MinhaEstantePage } from '../../pages/MinhaEstantePage'
import { usuarioTeste } from '../../data/testUsers'
import { livroUnico } from '../../data/livrosTeste'

// Requer o script supabase/sql/03_leitura.sql rodado e o app publicado com a feature.
test.describe('Status de leitura e nota', () => {
  let estante: MinhaEstantePage
  const livro = livroUnico('Status')

  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page)
    await login.goto()
    await login.login(usuarioTeste.email, usuarioTeste.password)
    estante = new MinhaEstantePage(page)
    await expect(page).toHaveURL(/\/estante/)
    await estante.criarLivroDeTeste(livro.isbn, livro.titulo)
  })

  test.afterEach(async () => {
    await estante.goto()
    await estante.removerLivro(livro.isbn)
  })

  test('marcar como lido mostra o selo no card e funciona no filtro', async () => {
    await estante.abrirLivro(livro.isbn)
    await estante.marcarStatus('Lido')
    await estante.fecharModal()

    const card = estante.livroCard(livro.isbn)
    await expect(card.getByTestId('selo-status')).toHaveText(/Lido/)

    await estante.filtroStatus.selectOption('lido')
    await expect(card).toBeVisible()

    await estante.filtroStatus.selectOption('quero_ler')
    await expect(card).toHaveCount(0)
  })

  test('nota com meia estrela continua salva depois de recarregar', async ({ page }) => {
    await estante.abrirLivro(livro.isbn)
    await estante.painelLeitura.getByRole('button', { name: 'Nota 3,5', exact: true }).click()
    await expect(estante.painelLeitura.getByTestId('estrelas-nota')).toHaveAttribute('data-nota', '3.5')

    await page.reload()
    await expect(estante.livroCard(livro.isbn).getByRole('img', { name: 'Nota 3,5 de 5' })).toBeVisible()
  })

  test('clicar de novo na mesma nota apaga a nota', async () => {
    await estante.abrirLivro(livro.isbn)
    const nota4 = estante.painelLeitura.getByRole('button', { name: 'Nota 4', exact: true })
    await nota4.click()
    await expect(estante.painelLeitura.getByTestId('estrelas-nota')).toHaveAttribute('data-nota', '4')
    await nota4.click()
    await expect(estante.painelLeitura.getByTestId('estrelas-nota')).toHaveAttribute('data-nota', '')
  })
})
