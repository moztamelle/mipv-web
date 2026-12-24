import { type Departamento, porTipo } from '@/model/church';

/** <option>s de departamentos, ministérios e órgãos, agrupados por tipo (para <select> nativos). */
export default function OpcoesEstrutura({ lista }: { lista: Departamento[] }) {
  const grupos = porTipo(lista);
  if (grupos.length === 1) return <>{grupos[0].itens.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}</>;
  return (
    <>
      {grupos.map((g) => (
        <optgroup key={g.value} label={g.varios}>
          {g.itens.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
        </optgroup>
      ))}
    </>
  );
}
