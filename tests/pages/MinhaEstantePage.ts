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
    await card.getByRole('button', { name: 'Remover' }).click()
  }
}