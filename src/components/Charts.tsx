import { useState } from 'react';

export interface Serie {
  label: string;
  color: string;
}

export interface Coluna {
  /** Texto curto do eixo e texto completo da legenda flutuante e da tabela. */
  curto: string;
  nome: string;
  valores: number[];
}

const soma = (valores: number[]) => valores.reduce((a, b) => a + b, 0);

/** Valor do topo do eixo e o passo entre linhas: números redondos e inteiros. */
function escala(max: number) {
  const bruto = Math.max(max, 4) / 4;
  const base = 10 ** Math.floor(Math.log10(bruto));
  const passo = Math.max(1, [1, 2, 5, 10].map((n) => n * base).find((n) => n >= bruto)!);
  const linhas = Math.ceil(Math.max(max, 1) / passo);
  return Array.from({ length: linhas + 1 }, (_, i) => i * passo);
}

/** totais: escreve o total por cima de cada coluna (só com poucas colunas). Colunas empilhadas, com detalhe ao passar o rato ou com o teclado, e os mesmos números em tabela. */
export function ColumnChart({ label, series, data, totais }: { label: string; series: Serie[]; data: Coluna[]; totais?: boolean }) {
  const [activa, setActiva] = useState<number | null>(null);
  const ticks = escala(Math.max(...data.map((d) => soma(d.valores))));
  const topo = ticks[ticks.length - 1];
  return (
    <figure className="chart" aria-label={label}>
      <ul className="chart__legend">
        {series.map((s) => <li key={s.label}><span style={{ background: s.color }} />{s.label}</li>)}
      </ul>
      <div className="chart__plot">
        <div className="chart__grid" aria-hidden="true">
          {ticks.map((t) => <span key={t} style={{ bottom: `${(t / topo) * 100}%` }}><em>{t}</em></span>)}
        </div>
        <div className="chart__cols">
          {data.map((d, i) => {
            const total = soma(d.valores);
            return (
              <button
                key={d.nome}
                type="button"
                className="chart__col"
                aria-label={`${d.nome}: ${total}. ${series.map((s, k) => `${s.label}: ${d.valores[k]}`).join(', ')}`}
                onPointerEnter={() => setActiva(i)}
                onPointerLeave={() => setActiva(null)}
                onFocus={() => setActiva(i)}
                onBlur={() => setActiva(null)}
              >
                {totais && <span className="chart__total" style={{ bottom: `calc(${(total / topo) * 100}% + 4px)` }}>{total}</span>}
                <span className="chart__stack" style={{ height: `${(total / topo) * 100}%` }}>
                  {series.map((s, k) => d.valores[k] > 0 && <span key={s.label} style={{ background: s.color, flexGrow: d.valores[k] }} />)}
                </span>
                {activa === i && (
                  <span className={`chart__tip ${i < data.length / 3 ? 'is-left' : i >= (data.length * 2) / 3 ? 'is-right' : ''}`} style={{ bottom: `calc(${(total / topo) * 100}% + 8px)` }}>
                    <span className="chart__tip-title">{d.nome}</span>
                    {series.map((s, k) => <span key={s.label} className="chart__tip-row"><i style={{ background: s.color }} /><b>{d.valores[k]}</b> {s.label}</span>)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <div className="chart__axis" aria-hidden="true">{data.map((d) => <span key={d.nome}>{data.length > 8 ? <>{d.curto[0]}<i>{d.curto.slice(1)}</i></> : d.curto}</span>)}</div>
      <details className="chart__table">
        <summary>Ver em tabela</summary>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Período</th>{series.map((s) => <th key={s.label} className="num">{s.label}</th>)}<th className="num">Total</th></tr></thead>
            <tbody>{data.map((d) => <tr key={d.nome}><td>{d.nome}</td>{d.valores.map((v, k) => <td key={series[k].label} className="num">{v}</td>)}<td className="num">{soma(d.valores)}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

export interface Barra {
  nome: string;
  total: number;
}

const porCento = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0);

/**
 * Barras horizontais com o valor e a percentagem de quem tem o dado preenchido. Quem falta fica numa linha
 * em baixo: como barra, tapava os grupos. inline: nome, barra e valor na mesma linha (cartões largos).
 */
export function BarList({ items, percent = true, faltam = 0, falta = 'por preencher', inline }: { items: Barra[]; percent?: boolean; faltam?: number; falta?: string; inline?: boolean }) {
  const total = soma(items.map((i) => i.total));
  const base = percent ? total : Math.max(1, ...items.map((i) => i.total));
  return (
    <>
      <ul className={`bars ${inline ? 'bars--inline' : ''}`}>
        {items.map((i) => (
          <li key={i.nome} className={i.total ? '' : 'is-zero'}>
            <span className="bars__name">{i.nome}</span>
            <span className="bars__track"><span style={{ width: `${base ? (i.total / base) * 100 : 0}%` }} /></span>
            <span className="bars__value">{i.total}</span>
            {percent && <span className="bars__pct">{porCento(i.total, total)}%</span>}
          </li>
        ))}
      </ul>
      {faltam > 0 && <p className="missing"><span /><b>{faltam}</b> {falta}</p>}
    </>
  );
}

export interface Parte extends Serie {
  total: number;
}

/** Uma barra dividida em partes, com a legenda e os números por baixo. */
export function SplitBar({ label, parts }: { label: string; parts: Parte[] }) {
  const total = soma(parts.map((p) => p.total));
  return (
    <div className="split">
      <div className="split__bar" role="img" aria-label={`${label}: ${parts.map((p) => `${p.label} ${p.total}`).join(', ')}`}>
        {parts.map((p) => p.total > 0 && <span key={p.label} style={{ background: p.color, flexGrow: p.total }} />)}
      </div>
      <ul className="split__legend">
        {parts.map((p) => (
          <li key={p.label}>
            <span className="split__name"><i style={{ background: p.color }} />{p.label}</span>
            <strong>{p.total}</strong> <span className="split__pct">{porCento(p.total, total)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
