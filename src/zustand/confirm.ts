import type { ReactNode } from 'react';
import { create } from 'zustand';

interface Options {
  title: string;
  message?: ReactNode;
  /** Texto do botão que avança: diz a acção ("Cancelar evento"), não "OK". */
  confirmLabel: string;
  danger?: boolean;
}

interface PromptOptions extends Options {
  label: string;
  initialValue?: string;
  required?: boolean;
  multiline?: boolean;
}

interface ConfirmState {
  request: (Options & { prompt?: PromptOptions; resolve: (value: string | null) => void }) | null;
  answer: (value: string | null) => void;
}

export const useConfirm = create<ConfirmState>((set, get) => ({
  request: null,
  answer: (value) => {
    const { request } = get();
    set({ request: null });
    request?.resolve(value);
  },
}));

const ask = (options: Options, prompt?: PromptOptions) =>
  new Promise<string | null>((resolve) => {
    useConfirm.getState().answer(null); // um pedido por responder conta como cancelado
    useConfirm.setState({ request: { ...options, prompt, resolve } });
  });

/** Substitui window.confirm: if (!(await confirmAction({…}))) return; */
export const confirmAction = async (options: Options) => (await ask(options)) !== null;

/** Substitui window.prompt: devolve o texto, ou null se a pessoa voltou atrás. */
export const promptAction = (options: PromptOptions) => ask(options, options);
