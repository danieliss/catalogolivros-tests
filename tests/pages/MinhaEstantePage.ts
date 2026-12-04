import { Page, Locator, expect } from '@playwright/test'

export class MinhaEstantePage {
  readonly page: Page
  readonly isbnInput: Locator
  readonly adicionarButton: Locator
  readonly erroMensagem: Locator
  readonly inputImportarCsv: Locator
  readonly resultadoImportacao: Locator
  readonly filtroStatus: Locator

  constructor(page: Page) {
    this.page = page
    this.isbnInput = page.getByPlaceholder('Digite o ISBN')
    this.adicionarButton = page.getByRole('button', { name: 'Adicionar', exact: true })
    this.erroMensagem = page.locator('.erro')
    this.inputImportarCsv = page.getByTestId('input-importar-csv')
    this.resultadoImportacao = page.getByTestId('resultado-importacao')
    this.filtroStatus = page.getByLabel('Filtrar por status de leitura')
  }

  async goto() {
    await this.page.goto('/estante')
  }

  async adicionarLivro(isbn: string) {
    await this.isbnInput.fill(isbn)
    await this.adicionarButton.click()
  }

  livroCard(isbn: string): Locator {
    return this.page.getByTestId(`livro-${isbn}`)
  }

  async removerLivro(isbn: string) {
    const card = this.livroCard(isbn)
    await card.getByRole('button', { name: 'Remover' }).click()
  }

  /** Envia um CSV direto do teste (sem arquivo em disco). */
  async importarCsv(conteudo: string, nomeArquivo = 'estante.csv') {
    await this.inputImportarCsv.setInputFiles({
      name: nomeArquivo,
      mimeType: 'text/csv',
      buffer: Buffer.from(conteudo, 'utf-8'),
    })
  }

  /**
   * Cria um livro de teste pela importação de CSV. Não depende da API do
   * Google Books, então o teste não quebra se a API estiver fora do ar.
   */
  async criarLivroDeTeste(isbn: string, titulo: string, paginas = 200) {
    await this.importarCsv(`titulo;autor;isbn;paginas\n${titulo};Autora de Teste;${isbn};${paginas}\n`)
    await expect(this.livroCard(isbn)).toBeVisible()
  }

  async abrirLivro(isbn: string) {
    await this.livroCard(isbn).getByRole('heading').click()
    await expect(this.painelLeitura).toBeVisible()
  }

  get painelLeitura(): Locator {
    return this.page.getByRole('region', { name: 'Minha leitura' })
  }

  async fecharModal() {
    await this.page.getByRole('button', { name: '✕' }).click()
  }

  async marcarStatus(nome: 'Quero ler' | 'Lendo' | 'Lido' | 'Abandonado') {
    const botao = this.painelLeitura.getByRole('button', { name: nome })
    await botao.click()
    await expect(botao).toHaveAttribute('aria-pressed', 'true')
  }
}
