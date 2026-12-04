import { test, expect } from '@playwright/test'
import { LoginPage } from '../../pages/LoginPage'
import { MinhaEstantePage } from '../../pages/MinhaEstantePage'
import { usuarioTeste } from '../../data/testUsers'
import { livroUnico } from '../../data/livrosTeste'

test.describe('Progresso e sequência de dias', () => {
  let estante: MinhaEstantePage
  const livro = livroUnico('Progresso')

  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page)
    await login.goto()
    await login.login(usuarioTeste.email, usuarioTeste.password)
    estante = new MinhaEstantePage(page)
    await expect(page).toHaveURL(/\/estante/)
    await estante.criarLivroDeTeste(livro.isbn, livro.titulo, 200)
  })

  test.afterEach(async () => {
    await estante.goto()
    await estante.removerLivro(livro.isbn)
  })

  test('registrar página atualiza o progresso, muda para "Lendo" e conta na sequência', async ({ page }) => {
    await estante.abrirLivro(livro.isbn)
    await estante.painelLeitura.getByLabel('Parei na página').fill('50')
    await estante.painelLeitura.getByRole('button', { name: 'Registrar leitura de hoje' }).click()

    await expect(estante.painelLeitura.getByRole('status')).toHaveText('Leitura de hoje registrada!')
    await expect(estante.painelLeitura.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '25')
    await expect(estante.painelLeitura.getByRole('button', { name: 'Lendo' })).toHaveAttribute('aria-pressed', 'true')

    await estante.fecharModal()
    const sequencia = page.getByRole('region', { name: 'Sequência de leitura' })
    await expect(sequencia.getByTestId('sequencia-atual')).not.toHaveText('0 dias')
    await expect(sequencia).toContainText('Você já leu hoje')
  })

  test('chegar na última página marca o livro como lido', async () => {
    await estante.abrirLivro(livro.isbn)
    await estante.painelLeitura.getByLabel('Parei na página').fill('200')
    await estante.painelLeitura.getByRole('button', { name: 'Registrar leitura de hoje' }).click()
    await expect(estante.painelLeitura.getByRole('button', { name: 'Lido' })).toHaveAttribute('aria-pressed', 'true')
  })

  test('página maior que o total mostra erro e não salva', async () => {
    await estante.abrirLivro(livro.isbn)
    await estante.painelLeitura.getByLabel('Parei na página').fill('500')
    await estante.painelLeitura.getByRole('button', { name: 'Registrar leitura de hoje' }).click()
    await expect(estante.painelLeitura).toContainText('não pode ser maior que o total')
  })
})
