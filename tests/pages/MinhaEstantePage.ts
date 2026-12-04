import { Page, Locator, expect } from '@playwright/test'

export class MinhaEstantePage {
  readonly page: Page
  readonly isbnInput: Locator
  readonly adicionarButton: Locator
  readonly erroMensagem: Locator

  constructor(page: Page) {
    this.page = page
    this.isbnInput = page.getByPlaceholder('Digite o ISBN')
    this.adicionarButton = page.getByRole('button', { name: 'Adicionar', exact: true })
    this.erroMensagem = page.locator('.erro')
  }

  async goto() {
    await this.page.goto('/estante')
    await expect(this.page.getByRole('heading', { name: 'Minha Estante' })).toBeVisible({ timeout: 15_000 })
    // A lista de livros chega do Supabase depois do título. Sem esperar, o app ainda
    // acha que a estante está vazia e deixa cadastrar o mesmo livro duas vezes.
    await this.page.waitForLoadState('networkidle')
  }

  async adicionarLivro(isbn: string) {
    await this.isbnInput.fill(isbn)
    await this.adicionarButton.click()
  }

  livroCard(isbn: string): Locator {
    return this.page.getByTestId(`livro-${isbn}`)
  }

  async garantirLivro(isbn: string) {
    if ((await this.livroCard(isbn).count()) === 0) {
      await this.adicionarLivro(isbn)
    }
  }

  capa(isbn: string) {
    const card = this.livroCard(isbn)
    return {
      imagem: card.getByTestId('book-cover-image'),
      placeholder: card.getByTestId('book-cover-placeholder'),
      flag: card.getByTestId('book-cover-flag'),
      botaoAdicionar: card.getByTestId('book-cover-upload'),
      input: card.getByTestId('book-cover-input'),
    }
  }

  get modalLivro(): Locator {
    return this.page.locator('.modal-conteudo')
  }

  async removerLivro(isbn: string) {
    const card = this.livroCard(isbn)
    await card.getByRole('button', { name: 'Remover', exact: true }).click()
  }

  /**
   * Deixa a estante sem nenhuma cópia deste ISBN. Usado antes e depois dos testes:
   * uma execução que falhou no meio pode ter deixado o livro (até repetido) na conta de teste.
   */
  async removerTodas(isbn: string) {
    const cards = this.livroCard(isbn)
    for (let restantes = await cards.count(); restantes > 0; restantes--) {
      await cards.first().getByRole('button', { name: 'Remover', exact: true }).click()
      await expect(cards).toHaveCount(restantes - 1, { timeout: 15_000 })
    }
  }
}