import { test, expect } from '@playwright/test'
import { readFile } from 'fs/promises'
import { LoginPage } from '../../pages/LoginPage'
import { MinhaEstantePage } from '../../pages/MinhaEstantePage'
import { usuarioTeste } from '../../data/testUsers'
import { livroUnico } from '../../data/livrosTeste'

test.describe('Importar e exportar CSV', () => {
  let estante: MinhaEstantePage

  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page)
    await login.goto()
    await login.login(usuarioTeste.email, usuarioTeste.password)
    estante = new MinhaEstantePage(page)
    await expect(page).toHaveURL(/\/estante/)
  })

  test('importa a exportação do Goodreads com status, nota e acentos', async () => {
    const livro = livroUnico('Importação Goodreads')
    const csv =
      'Book Id,Title,Author,ISBN,ISBN13,My Rating,Publisher,Number of Pages,Date Read,Exclusive Shelf\n' +
      `1,"${livro.titulo}, com vírgula",Conceição Evaristo,"=""""","=""${livro.isbn}""",4,Pallas,180,2024/05/31,read\n`

    await estante.importarCsv(csv, 'goodreads_library_export.csv')

    await expect(estante.resultadoImportacao).toHaveText('1 livro importado.')
    const card = estante.livroCard(livro.isbn)
    await expect(card).toContainText(`${livro.titulo}, com vírgula`)
    await expect(card).toContainText('Conceição Evaristo')
    await expect(card.getByTestId('selo-status')).toHaveText(/Lido/)
    await expect(card.getByRole('img', { name: 'Nota 4 de 5' })).toBeVisible()

    await estante.removerLivro(livro.isbn)
  })

  test('não duplica livro que já está na estante', async () => {
    const livro = livroUnico('Duplicado')
    const csv = `titulo;autor;isbn\n${livro.titulo};Autora;${livro.isbn}\n`

    await estante.importarCsv(csv)
    await expect(estante.resultadoImportacao).toHaveText('1 livro importado.')

    await estante.importarCsv(csv)
    await expect(estante.resultadoImportacao).toHaveText('0 livros importados, 1 já estavam na estante.')
    await expect(estante.livroCard(livro.isbn)).toHaveCount(1)

    await estante.removerLivro(livro.isbn)
  })

  test('arquivo sem colunas reconhecidas mostra erro', async ({ page }) => {
    await estante.importarCsv('coluna_a;coluna_b\n1;2\n')
    await expect(page.getByText('Não encontrei livros nesse arquivo.', { exact: false })).toBeVisible()
  })

  test('exportar baixa um CSV com cabeçalho e os livros', async ({ page }) => {
    const livro = livroUnico('Exportação')
    await estante.criarLivroDeTeste(livro.isbn, livro.titulo)

    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: /Exportar estante/ }).click()
    const download = await downloadPromise

    expect(download.suggestedFilename()).toBe('minha-estante.csv')
    const conteudo = await readFile(await download.path(), 'utf-8')
    expect(conteudo).toContain('titulo,autor,isbn')
    expect(conteudo).toContain(livro.titulo)

    await estante.removerLivro(livro.isbn)
  })
})
