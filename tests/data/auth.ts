import path from 'path'

// Sessão do usuário de teste salva pelo projeto "setup" (tests/auth.setup.ts).
// A pasta playwright/.auth está no .gitignore: nunca vai para o Git.
export const ARQUIVO_SESSAO = path.resolve(__dirname, '../../playwright/.auth/usuario.json')
