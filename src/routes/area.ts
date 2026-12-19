/** Onde cada pessoa trabalha depois de entrar: o administrador no painel, o fiel nos eventos. */
export const minhaArea = (papel?: string | null) => (papel === 'ADMIN' ? '/painel' : '/eventos');
