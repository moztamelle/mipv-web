/** Para onde cada pessoa vai depois de entrar: o administrador para o painel, os outros para o seu perfil (dentro do site). */
export const minhaArea = (papel?: string | null) => (papel === 'ADMIN' ? '/painel' : '/perfil');
