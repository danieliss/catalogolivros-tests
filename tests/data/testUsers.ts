// As credenciais vêm do arquivo .env na raiz deste repositório
// (carregado pelo dotenv no playwright.config.ts) ou dos secrets do CI.
function variavelObrigatoria(nome: string): string {
  const valor = process.env[nome]
  if (!valor) {
    throw new Error(
      `Variável de ambiente ${nome} não definida. ` +
        'Crie o arquivo .env na raiz do repositório de testes (veja o .env.example).'
    )
  }
  return valor
}

export const usuarioTeste = {
  get email() {
    return variavelObrigatoria('TEST_USER_EMAIL')
  },
  get password() {
    return variavelObrigatoria('TEST_USER_PASSWORD')
  },
}
