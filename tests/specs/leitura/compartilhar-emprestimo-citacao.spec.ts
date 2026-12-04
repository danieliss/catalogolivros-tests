import { test, expect } from '@playwright/test'
import { LoginPage } from '../../pages/LoginPage'
import { MinhaEstantePage } from '../../pages/MinhaEstantePage'
import { usuarioTeste } from '../../data/testUsers'
import { livroUnico } from '../../data/livrosTeste'

test.describe('Compartilhar, empréstimo e citações', () => {
  let estante: MinhaEstantePage
  const livro = livroUnico('Compartilhar')

  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page)
    await login.goto()
    await login.login(usuarioTeste.email, usuarioTeste.password)
    estante = new MinhaEstantePage(page)
    await expect(page).toHaveURL(/\/estante/)
    await estante.criarLivroDeTeste(livro.isbn, livro.titulo)
    await estante.abrirLivro(livro.isbn)
  })

  test.afterEach(async () => {
    await estante.goto()
    await estante.removerLivro(livro.isbn)
  })

  test('gera a prévia do card e baixa a imagem PNG', async ({ page }) => {
    await estante.painelLeitura.getByRole('button', { name: /Compartilhar este livro/ }).click()

    const previa = page.getByRole('dialog', { name: 'Prévia da imagem para compartilhar' })
    await expect(previa.getByTestId('previa-card')).toBeVisible()

    const downloadPromise = page.waitForEvent('download')
    await previa.getByRole('button', { name: 'Baixar imagem' }).click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toBe('meu-livro.png')
  })

  test('emprestar mostra o selo na estante e devolver tira o selo', async () => {
    await estante.painelLeitura.getByPlaceholder('Emprestei para...').fill('Maria')
    await estante.painelLeitura.getByRole('button', { name: 'Emprestar' }).click()
    await expect(estante.painelLeitura.getByTestId('emprestimo-ativo')).toContainText('Maria')

    await estante.fecharModal()
    const card = estante.livroCard(livro.isbn)
    await expect(card.getByTestId('selo-emprestado')).toHaveText(/Maria/)

    await estante.filtroStatus.selectOption('emprestado')
    await expect(card).toBeVisible()
    await estante.filtroStatus.selectOption('')

    await estante.abrirLivro(livro.isbn)
    await estante.painelLeitura.getByRole('button', { name: 'Marcar como devolvido' }).click()
    await expect(estante.painelLeitura.getByTestId('emprestimo-ativo')).toHaveCount(0)
    await estante.fecharModal()
    await expect(card.getByTestId('selo-emprestado')).toHaveCount(0)
  })

  test('salvar e apagar uma citação', async () => {
    const trecho = `Trecho de teste ${Date.now()}`
    await estante.painelLeitura.getByPlaceholder('Escreva um trecho que você amou').fill(trecho)
    await estante.painelLeitura.getByPlaceholder('Página').fill('42')
    await estante.painelLeitura.getByRole('button', { name: 'Salvar citação' }).click()

    const citacao = estante.painelLeitura.getByTestId('citacao').filter({ hasText: trecho })
    await expect(citacao).toContainText('p. 42')

    await citacao.getByRole('button', { name: 'Apagar' }).click()
    await expect(citacao).toHaveCount(0)
  })
})
