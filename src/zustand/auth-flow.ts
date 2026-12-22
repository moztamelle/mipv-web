import { create } from 'zustand';

/**
 * Dados que passam entre os passos do código de confirmação: criação da conta (CREATION) ou recuperação
 * da palavra-passe (RECOVER). A palavra-passe do registo fica só em memória, para entrar logo depois do código.
 */
interface AuthFlow {
  tipo: 'CREATION' | 'RECOVER';
  login: string;
  hashRest: string;
  canal: 'WHATSAPP' | 'EMAIL';
  code: string;
  password: string;
  /** Para onde ir depois de entrar (só depois de criar a conta). */
  destino: string;
  start: (data: { tipo: 'CREATION' | 'RECOVER'; login: string; hashRest: string; canal: 'WHATSAPP' | 'EMAIL'; password?: string }) => void;
  setHashRest: (hashRest: string) => void;
  setCode: (code: string) => void;
  setDestino: (destino: string) => void;
  reset: () => void;
}

const empty = { tipo: 'RECOVER' as const, login: '', hashRest: '', canal: 'WHATSAPP' as const, code: '', password: '', destino: '' };

export const useAuthFlow = create<AuthFlow>((set) => ({
  ...empty,
  start: (data) => set({ ...empty, ...data }),
  setHashRest: (hashRest) => set({ hashRest }),
  setCode: (code) => set({ code }),
  setDestino: (destino) => set({ destino }),
  reset: () => set(empty),
}));
