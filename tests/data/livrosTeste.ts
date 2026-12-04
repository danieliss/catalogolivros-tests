/**
 * Gera um ISBN e um título únicos por execução. Os testes rodam em paralelo
 * (e em 3 navegadores no CI) com o mesmo usuário, então dados fixos colidiriam.
 */
export function livroUnico(prefixo: string) {
  const sufixo = `${Date.now()}${Math.floor(Math.random() * 1000)}`
  return {
    isbn: `999${sufixo}`,
    titulo: `${prefixo} ${sufixo}`,
  }
}
