import api from '@/api';
import type { Departamento, Filial } from '@/model/church';
import type { TipoCulto } from '@/model/multimedia';
import { create } from 'zustand';

/** Listas pequenas usadas em vários formulários (filiais, departamentos, tipos de culto). */
interface ReferenceData {
  filiais: Filial[];
  departamentos: Departamento[];
  tiposCulto: TipoCulto[];
  loaded: boolean;
  load: (force?: boolean) => Promise<void>;
}

export const useReferenceData = create<ReferenceData>((set, get) => ({
  filiais: [],
  departamentos: [],
  tiposCulto: [],
  loaded: false,
  load: async (force) => {
    if (get().loaded && !force) return;
    const [filiais, departamentos, tipos] = await Promise.all([
      api.get<Filial[]>('/api/filiais'),
      api.get<Departamento[]>('/api/departamentos'),
      api.get<TipoCulto[]>('/api/multimedia/tipos-culto'),
    ]);
    set({
      filiais: filiais.ok ? filiais.data : [],
      departamentos: departamentos.ok ? departamentos.data : [],
      tiposCulto: tipos.ok ? tipos.data : [],
      loaded: filiais.ok && departamentos.ok && tipos.ok,
    });
  },
}));
