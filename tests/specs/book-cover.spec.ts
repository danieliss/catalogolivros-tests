import fs from 'fs'
import path from 'path'
import { test, expect, Page } from '@playwright/test'
import { LoginPage } from '../pages/LoginPage'
import { MinhaEstantePage } from '../pages/MinhaEstantePage'
import { usuarioTeste } from '../data/testUsers'

// As capas vêm de serviços externos (Open Library, Google Books...). Para o
// teste não depender deles, interceptamos as imagens externas e decidimos se
// a capa "existe" (devolvendo um PNG) ou "não existe" (devolvendo 404).
const FIXTURES = path.join(__dirname, '../fixtures')
const CAPA_VALIDA = path.join(FIXTURES, 'capa-valida.png')
const CAPA_FORMATO_INVALIDO = path.join(FIXTURES, 'capa-formato-invalido.gif')

function ehCapaExterna(url: string) {
  return /openlibrary\.org|books\.google|googleusercontent|brasilapi\.com\.br/.test(url)
}

async function simularCapaExterna(page: Page, existe: boolean) {
  await page.route(
    (url) => ehCapaExterna(url.href),
    async (route) => {
      if (route.request().resourceType() !== 'image') return route.continue()
      return existe
        ? route.fulfill({ status: 200, contentType: 'image/png', body: fs.readFileSync(CAPA_VALIDA) })
        : route.fulfill({ status: 404 })
    }
  )
}

// Evita gravar arquivos reais no Storage e alterar o livro no banco durante o teste.
async function simularUploadNoSupabase(page: Page) {
  await page.route('**/storage/v1/object/covers/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '{"Key":"covers/teste.jpg"}' })
  )
  await page.route(
    (url) => url.pathname.endsWith('/rest/v1/books'),
    (route) => (route.request().method() === 'PATCH' ? route.fulfill({ status: 204 }) : route.continue())
  )
}

test.describe('Capa do livro', () => {
  // Todos os testes usam o mesmo livro: rodam em sequência para não colidirem.
  test.describe.configure({ mode: 'serial' })

  // ISBN próprio desta suíte, para não colidir com os outros specs que rodam em paralelo.
  const isbn = '9780141439518'
  let estantePage: MinhaEstantePage

  test.beforeEach(async ({ page }) => {
    // Cria o page object antes do login: se o login falhar, o afterEach ainda funciona.
    estantePage = new MinhaEstantePage(page)
    const loginPage = new LoginPage(page)
    await loginPage.goto()
    await loginPage.login(usuarioTeste.email, usuarioTeste.password)
    await expect(page).toHaveURL(/\/estante/)
  })

  test.afterEach(async () => {
    if (!estantePage) return
    if ((await estantePage.livroCard(isbn).count()) > 0) {
      await estantePage.removerLivro(isbn)
    }
  })

  test('livro com capa pré-carregada não mostra flag nem botão de alteração', async () => {
    await simularCapaExterna(estantePage.page, true)
    await estantePage.goto()
    await estantePage.garantirLivro(isbn)
    const capa = estantePage.capa(isbn)

    await expect(capa.imagem).toBeVisible()
    await expect(capa.flag).toHaveCount(0)
    await expect(capa.botaoAdicionar).toHaveCount(0)
  })

  test('livro sem capa mostra a flag vermelha e o botão "Adicionar capa"', async () => {
    await simularCapaExterna(estantePage.page, false)
    await estantePage.goto()
    await estantePage.garantirLivro(isbn)
    const capa = estantePage.capa(isbn)

    await expect(capa.placeholder).toBeVisible()
    await expect(capa.flag).toBeVisible()
    await expect(capa.botaoAdicionar).toHaveText('Adicionar capa')
  })

  test('clicar em "Adicionar capa" abre o seletor de arquivo e não abre o modal do livro', async ({ page }) => {
    await simularCapaExterna(page, false)
    await estantePage.goto()
    await estantePage.garantirLivro(isbn)
    const capa = estantePage.capa(isbn)

    const seletorDeArquivo = page.waitForEvent('filechooser')
    await capa.botaoAdicionar.click()
    await seletorDeArquivo

    await expect(estantePage.modalLivro).toHaveCount(0)
  })

  test('foto comum passa pela análise no navegador e é enviada', async ({ page }) => {
    // A primeira análise baixa o modelo (~3,5 MB) e roda o TensorFlow.js.
    test.setTimeout(90_000)
    await simularCapaExterna(page, false)
    await simularUploadNoSupabase(page)
    await estantePage.goto()
    await estantePage.garantirLivro(isbn)
    const capa = estantePage.capa(isbn)

    const upload = page.waitForRequest('**/storage/v1/object/covers/**', { timeout: 60_000 })
    await capa.input.setInputFiles(CAPA_VALIDA)

    await expect(capa.botaoAdicionar).toHaveText('Analisando...')
    const requisicao = await upload
    expect(['POST', 'PUT']).toContain(requisicao.method())
    await expect(estantePage.erroMensagem).toHaveCount(0)
  })

  test('arquivo em formato não suportado mostra mensagem de erro', async ({ page }) => {
    await simularCapaExterna(page, false)
    await estantePage.goto()
    await estantePage.garantirLivro(isbn)
    const capa = estantePage.capa(isbn)

    await capa.input.setInputFiles(CAPA_FORMATO_INVALIDO)

    await expect(estantePage.erroMensagem).toHaveText('Formato não suportado. Use JPG, PNG ou WEBP.')
  })
})
