import { create } from 'zustand';

/** Áudio que está a tocar no leitor flutuante (canto inferior direito). */
export interface AudioAtual {
  id: string;
  titulo: string;
  subtitulo: string | null;
  src: string;
  capa: string | null;
  /** Leitor do serviço (ex.: Google Drive), usado se o som não abrir directamente. */
  embed: string | null;
}

interface AudioStore {
  atual: AudioAtual | null;
  tocar: (a: AudioAtual) => void;
  fechar: () => void;
}

export const useAudio = create<AudioStore>((set) => ({
  atual: null,
  tocar: (atual) => set({ atual }),
  fechar: () => set({ atual: null }),
}));
