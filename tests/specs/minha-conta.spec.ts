import { test, expect } from '@playwright/test'
import { ARQUIVO_SESSAO } from '../data/auth'
import { usuarioTeste } from '../data/testUsers'

// Tela "Conta": exclusão de conta dentro do app (exigência do Google Play).
// IMPORTANTE: estes testes NUNCA clicam em "Excluir definitivamente", porque
// apagariam o usuário de teste de verdade. Só validamos as travas de segurança.
test.describe('Minha conta', () => {
  test.use({ storageState: ARQUIVO_SESSAO })

  test.beforeEach(async ({ page }) => {
    await page.goto('/conta')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Minha conta')
  })

  test('menu do topo leva à tela Conta', async ({ page }) => {
    await page.goto('/estante')
    await page.getByRole('banner').getByRole('link', { name: 'Conta' }).click()
    await expect(page).toHaveURL(/\/conta$/)
  })

  test('mostra o email da pessoa logada', async ({ page }) => {
    await expect(page.getByTestId('conta-email')).toHaveText(usuarioTeste.email)
  })

  test('exclusão só libera depois de digitar EXCLUIR', async ({ page }) => {
    await page.getByTestId('botao-iniciar-exclusao').click()

    const confirmar = page.getByTestId('botao-confirmar-exclusao')
    const campo = page.getByTestId('campo-confirmacao-exclusao')

    await expect(confirmar).toBeDisabled()
    await campo.fill('excluir conta')
    await expect(confirmar).toBeDisabled()
    await campo.fill('EXCLUIR')
    await expect(confirmar).toBeEnabled()
    // Para aqui de propósito: não confirmar.
  })

  test('cancelar fecha a confirmação sem excluir', async ({ page }) => {
    await page.getByTestId('botao-iniciar-exclusao').click()
    await page.getByTestId('campo-confirmacao-exclusao').fill('EXCLUIR')
    await page.getByRole('button', { name: 'Cancelar' }).click()

    await expect(page.getByTestId('campo-confirmacao-exclusao')).toHaveCount(0)
    await expect(page.getByTestId('botao-iniciar-exclusao')).toBeVisible()
  })
})
