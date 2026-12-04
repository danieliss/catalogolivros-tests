import { defineConfig, devices } from '@playwright/test'
import dotenv from 'dotenv'
import path from 'path'

dotenv.config({ path: path.resolve(__dirname, '.env') })

// Sem BASE_URL, todo page.goto('/...') falha com erros confusos.
// Melhor parar logo, dizendo o que falta.
if (!process.env.BASE_URL) {
  throw new Error(
    'BASE_URL não definida. Localmente: crie o .env (veja .env.example). ' +
      'No CI: GitHub > Settings > Secrets and variables > Actions > BASE_URL.'
  )
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',

  use: {
    baseURL: process.env.BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    // Faz o login uma vez e salva a sessão para os outros projetos.
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      name: 'chromium',
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      dependencies: ['setup'],
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      dependencies: ['setup'],
      use: { ...devices['Desktop Safari'] },
    },
    // O app é publicado na Play Store: testar também em tela de celular Android.
    {
      name: 'mobile-chrome',
      dependencies: ['setup'],
      use: { ...devices['Pixel 7'] },
    },
  ],
})