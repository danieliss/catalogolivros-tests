import { Page, Locator } from '@playwright/test'

export class EstantePublicaPage {
  readonly page: Page
  readonly buscaInput: Locator

  constructor(page: Page) {
    this.page = page
    this.buscaInput = page.getByPlaceholder('Buscar por título, autor ou editora...')
  }

  async goto() {
    await this.page.goto('/estante-publica')
  }

  async buscar(termo: string) {
    await this.buscaInput.fill(termo)
  }

  livroCard(isbn: string): Locator {
    return this.page.getByTestId(`livro-publico-${isbn}`)
  }
}