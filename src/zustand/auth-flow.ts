import { create } from 'zustand';

/** Dados que passam entre os passos da recuperação da palavra-passe (código de confirmação). */
interface AuthFlow {
  login: string;
  hashRest: string;
  canal: 'WHATSAPP' | 'EMAIL';
  code: string;
  start: (data: { login: string; hashRest: string; canal: 'WHATSAPP' | 'EMAIL' }) => void;
  setHashRest: (hashRest: string) => void;
  setCode: (code: string) => void;
  reset: () => void;
}

const empty = { login: '', hashRest: '', canal: 'WHATSAPP' as const, code: '' };

export const useAuthFlow = create<AuthFlow>((set) => ({
  ...empty,
  start: (data) => set({ ...empty, ...data }),
  setHashRest: (hashRest) => set({ hashRest }),
  setCode: (code) => set({ code }),
  reset: () => set(empty),
}));
