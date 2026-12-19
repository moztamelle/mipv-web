/**
 * Sessão no localStorage: o membro fica com a sessão aberta neste navegador até sair.
 * (O meuevento-web usa sessionStorage; aqui a maioria entra pelo telemóvel e não quer repetir o login.)
 */
type Key = 'TOKEN' | 'USER';

const PREFIX = 'mipv:';

function save<T>(key: Key, value: T) {
  localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

function getValueFor<T>(key: Key): T | null {
  const raw = localStorage.getItem(PREFIX + key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function deleteValueFor(key: Key) {
  localStorage.removeItem(PREFIX + key);
}

export default { save, getValueFor, deleteValueFor };
