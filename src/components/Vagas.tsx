/** Inscritos num evento; com vagas limitadas, barra verde → âmbar (80%) → vermelha (lotado). */
export default function Vagas({ ocupadas, vagas }: { ocupadas: number; vagas: number | null }) {
  if (!vagas) return <span className="vagas"><span><strong>{ocupadas}</strong> <span className="muted">sem limite</span></span></span>;
  const pct = Math.min(100, Math.round((ocupadas / vagas) * 100));
  return (
    <span className={`vagas tone--${pct >= 100 ? 'danger' : pct >= 80 ? 'warning' : 'success'}`}>
      <span><strong>{ocupadas}</strong> <span className="muted">/ {vagas}</span></span>
      <span className="vagas__bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
    </span>
  );
}
