import { test, expect } from '@playwright/test'
import { LoginPage } from '../../pages/LoginPage'
import { usuarioTeste } from '../../data/testUsers'

test.describe('Frase do dia', () => {
  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page)
    await login.goto()
    await login.login(usuarioTeste.email, usuarioTeste.password)
    await expect(page).toHaveURL(/\/estante/)
  })

  test('mostra uma frase com autor e continua a mesma ao recarregar', async ({ page }) => {
    const frase = page.getByTestId('frase-do-dia')
    await expect(frase).toBeVisible()
    await expect(frase.locator('blockquote')).not.toBeEmpty()
    await expect(frase.locator('.frase-autor')).not.toBeEmpty()

    const texto = await frase.locator('blockquote').innerText()
    await page.reload()
    await expect(page.getByTestId('frase-do-dia').locator('blockquote')).toHaveText(texto)
  })

  test('muda no dia seguinte', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-04T10:00:00'))
    await page.reload()
    const hoje = await page.getByTestId('frase-do-dia').locator('blockquote').innerText()

    await page.clock.setFixedTime(new Date('2026-12-05T10:00:00'))
    await page.reload()
    await expect(page.getByTestId('frase-do-dia').locator('blockquote')).not.toHaveText(hoje)
  })

  test('compartilhar gera o card da frase', async ({ page }) => {
    await page.getByTestId('frase-do-dia').getByRole('button', { name: /Compartilhar/ }).click()
    const previa = page.getByRole('dialog', { name: 'Prévia da imagem para compartilhar' })
    await expect(previa.getByTestId('previa-card')).toBeVisible()

    const downloadPromise = page.waitForEvent('download')
    await previa.getByRole('button', { name: 'Baixar imagem' }).click()
    expect((await downloadPromise).suggestedFilename()).toBe('frase-do-dia.png')
  })

  test('esconder a frase vale até o fim do dia', async ({ page }) => {
    await page.getByRole('button', { name: 'Esconder a frase até amanhã' }).click()
    await expect(page.getByTestId('frase-do-dia')).toHaveCount(0)

    await page.reload()
    await expect(page.getByRole('heading', { name: 'Minha Estante' })).toBeVisible()
    await expect(page.getByTestId('frase-do-dia')).toHaveCount(0)
  })
})
