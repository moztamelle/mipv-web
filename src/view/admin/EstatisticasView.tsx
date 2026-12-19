import api from '@/api';
import { BarList, ColumnChart, SplitBar, type Barra } from '@/components/Charts';
import { Alert, Empty, ErrorState, Loading, type Tone } from '@/components/Feedback';
import Icon, { type IconName } from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import { useAsync } from '@/hooks/use-async';
import { useReferenceData } from '@/hooks/use-reference-data';
import { ESTADO_CIVIL_LABEL, NIVEL_ACADEMICO_LABEL, OCUPACAO_LABEL } from '@/model/user';
import { useEffect, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

interface Entradas { membros: number; tutelados: number }
interface Grupo { chave: string | null; total: number }
interface Nomeado { id: number; nome: string; total: number }

interface Estatisticas {
  ano: number;
  totais: { total: number; membros: number; tutelados: number; com_conta: number; sem_conta: number; servem: number; batizados: number; responsaveis: number; inativos: number; sem_filial: number };
  por_ano: (Entradas & { ano: number })[];
  por_mes: (Entradas & { mes: number })[];
  sexo: Grupo[];
  idades: Grupo[];
  estado_civil: Grupo[];
  ocupacao: Grupo[];
  nivel_academico: Grupo[];
  filiais: Nomeado[];
  departamentos: Nomeado[];
  eventos: { realizados: number; por_realizar: number; participacoes: number };
}

const SERIES = [{ label: 'Membros', color: '#3f51c4' }, { label: 'Tutelados', color: '#c8862a' }];
/** Os mesmos tons, mais claros, para o cartão azul-escuro. */
const ESCURO = { membros: '#8f9bf5', tutelados: '#e0a545' };
const COR_SEXO = { F: '#d0579f', M: '#0f5f78' };
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const IDADES = {
  CRIANCAS: 'Crianças (até 12)',
  ADOLESCENTES: 'Adolescentes (13 a 17)',
  JOVENS: 'Jovens (18 a 35)',
  ADULTOS: 'Adultos (36 a 59)',
  IDOSOS: 'Idosos (60 ou mais)',
};

/** Todos os grupos pela ordem definida, mesmo a zero, e quantos ainda não têm o dado preenchido. */
const barras = (labels: Record<string, string>, grupos: Grupo[]): { items: Barra[]; faltam: number } => ({
  items: Object.entries(labels).map(([chave, nome]) => ({ nome, total: totalDe(grupos, chave) })),
  faltam: totalDe(grupos, null),
});

const totalDe = (grupos: Grupo[], chave: string | null) => grupos.find((g) => g.chave === chave)?.total ?? 0;

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

function Tile({ icon, tone, value, label, note, to }: { icon: IconName; tone: Tone; value: number; label: string; note?: string; to?: string }) {
  const content = (
    <>
      <span className="stat__icon"><Icon name={icon} /></span>
      <span className="kpi__text">
        <span className="stat__value">{value}</span>
        <span className="stat__label">{label}</span>
        {note && <span className="stat__hint">{note}</span>}
      </span>
    </>
  );
  return to ? <Link to={to} className={`stat kpi tone--${tone}`}>{content}</Link> : <div className={`stat kpi stat--static tone--${tone}`}>{content}</div>;
}

function Numero({ icon, tone, value, label }: { icon: IconName; tone: Tone; value: number; label: string }) {
  return (
    <div className={`tira__item tone--${tone}`}>
      <span className="stat__icon"><Icon name={icon} /></span>
      <span><strong>{value}</strong> {label}</span>
    </div>
  );
}

function Quadro({ title, icon, note, children }: { title: string; icon: IconName; note?: string; children: ReactNode }) {
  return (
    <section className="card quadro">
      <h3><Icon name={icon} size={18} />{title}</h3>
      {children}
      {note && <p className="muted small chart__note">{note}</p>}
    </section>
  );
}

export default function EstatisticasView() {
  const [params, setParams] = useSearchParams();
  const ano = params.get('ano') ?? '';
  const filial = params.get('filial_id') ?? '';
  const { filiais, load } = useReferenceData();
  useEffect(() => void load(), [load]);
  const { data, loading, error, errorText, reload } = useAsync(() => api.get<Estatisticas>('/api/admin/estatisticas', { ano, filial_id: filial }), [ano, filial]);

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const lista = (query: string) => `/membros?${query}${filial ? `${query ? '&' : ''}filial_id=${filial}` : ''}`;

  const filtro = (
    <select className="select-inline" value={filial} onChange={(e) => set('filial_id', e.target.value)} aria-label="Filial">
      <option value="">Todas as filiais</option>
      {filiais.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
    </select>
  );
  const header = <PageHeader title="Estatísticas" subtitle="Os números da igreja: quem somos, quem entrou e quem serve." actions={filtro} />;
  if (!data) return <>{header}{loading ? <Loading /> : <ErrorState message={errorText} onRetry={reload} />}</>;

  const t = data.totais;
  const pct = (n: number) => (t.membros ? `${Math.round((n / t.membros) * 100)}% dos membros` : undefined);
  const doAno = data.por_ano.find((a) => a.ano === data.ano) ?? { membros: 0, tutelados: 0 };
  const anterior = data.por_ano.find((a) => a.ano === data.ano - 1);
  const entraram = doAno.membros + doAno.tutelados;
  const diferenca = anterior ? entraram - anterior.membros - anterior.tutelados : 0;

  return (
    <>
      {header}
      {error && <Alert>{errorText}</Alert>}
      <div className={`stack ${loading ? 'is-loading' : ''}`} aria-busy={loading}>
        <div className="resumo">
          <section className="resumo__hero">
            <img src="/logo.png" alt="" />
            <p className="resumo__label">Fiéis no total{filial && ` · ${filiais.find((f) => String(f.id) === filial)?.nome ?? ''}`}</p>
            <p className="resumo__total">{t.total}</p>
            <SplitBar
              label="Fiéis"
              parts={[
                { label: 'Membros', color: ESCURO.membros, total: t.membros },
                { label: 'Tutelados', color: ESCURO.tutelados, total: t.tutelados },
              ]}
            />
            <p className="resumo__links">
              <Link to={lista('tipo=DEPENDENTE')}>Ver tutelados</Link>
              {t.inativos > 0 && <Link to={lista('estado=INATIVO')}>{plural(t.inativos, 'membro inactivo', 'membros inactivos')}, fora deste total</Link>}
            </p>
          </section>
          <div className="resumo__tiles">
            <Tile icon="user" tone="success" value={t.com_conta} label="Membros com conta" note={pct(t.com_conta)} to={lista('conta=com')} />
            <Tile icon="userX" tone="warning" value={t.sem_conta} label="Membros sem conta" note={pct(t.sem_conta)} to={lista('conta=sem')} />
            <Tile icon="heart" tone="danger" value={t.servem} label="Servem na igreja" note={pct(t.servem)} to={lista('serve=1')} />
            <Tile icon="check" tone="info" value={t.batizados} label="Com data de baptismo" note={pct(t.batizados)} />
          </div>
        </div>

        <div className="bloco__header">
          <h2>O ano de {data.ano}</h2>
          <select className="select-inline" value={data.ano} onChange={(e) => set('ano', e.target.value)} aria-label="Ano">
            {[...data.por_ano].reverse().map((a) => <option key={a.ano} value={a.ano}>{a.ano}</option>)}
          </select>
        </div>
        <div className={data.por_ano.length > 1 ? 'entradas' : undefined}>
          <Quadro title="Entradas por mês" icon="chart" note="Conta a data do registo na plataforma, incluindo quem hoje está inactivo. Quem foi eliminado não aparece.">
            <p className="chart__headline">
              <strong>{entraram}</strong> {entraram === 1 ? 'pessoa registada' : 'pessoas registadas'}
              {anterior && (
                <span className={`badge tone--${diferenca > 0 ? 'success' : diferenca < 0 ? 'warning' : 'neutral'}`}>
                  {diferenca === 0 ? `Igual a ${anterior.ano}` : `${Math.abs(diferenca)} ${diferenca > 0 ? 'a mais' : 'a menos'} do que em ${anterior.ano}`}
                </span>
              )}
            </p>
            {entraram ? (
              <ColumnChart
                label={`Entradas por mês em ${data.ano}`}
                series={SERIES}
                data={data.por_mes.map((m) => ({ curto: MESES[m.mes - 1].slice(0, 3), nome: `${MESES[m.mes - 1]} de ${data.ano}`, valores: [m.membros, m.tutelados] }))}
              />
            ) : <Empty icon="users" title={`Ninguém foi registado em ${data.ano}.`} />}
          </Quadro>
          {data.por_ano.length > 1 && (
            <Quadro title="Entradas por ano" icon="history">
              <ColumnChart totais label="Entradas por ano" series={SERIES} data={data.por_ano.map((a) => ({ curto: String(a.ano), nome: String(a.ano), valores: [a.membros, a.tutelados] }))} />
            </Quadro>
          )}
        </div>
        <section className="card tira" aria-label={`Eventos em ${data.ano}`}>
          <Numero icon="calendar" tone="info" value={data.eventos.realizados} label={data.eventos.realizados === 1 ? 'evento realizado' : 'eventos realizados'} />
          <Numero icon="bell" tone="violet" value={data.eventos.por_realizar} label={data.eventos.por_realizar === 1 ? 'evento por realizar' : 'eventos por realizar'} />
          <Numero icon="check" tone="success" value={data.eventos.participacoes} label="inscrições, com os tutelados" />
        </section>

        <div className="bloco__header"><h2>Quem somos</h2></div>
        <div className="trio">
          <div className="pilha">
            <Quadro title="Mulheres e homens" icon="users">
              <SplitBar
                label="Mulheres e homens"
                parts={[
                  { label: 'Mulheres', color: COR_SEXO.F, total: totalDe(data.sexo, 'F') },
                  { label: 'Homens', color: COR_SEXO.M, total: totalDe(data.sexo, 'M') },
                ]}
              />
              {totalDe(data.sexo, null) > 0 && <p className="missing"><span /><b>{totalDe(data.sexo, null)}</b> por preencher</p>}
            </Quadro>
            {!filial && <Quadro title="Fiéis por filial" icon="building"><BarList items={data.filiais} faltam={t.sem_filial} falta="sem filial" /></Quadro>}
          </div>
          <Quadro title="Idades" icon="calendar"><BarList {...barras(IDADES, data.idades)} /></Quadro>
          <Quadro title="Estado civil dos membros" icon="heart"><BarList {...barras(ESTADO_CIVIL_LABEL, data.estado_civil)} /></Quadro>
        </div>

        <div className="bloco__header"><h2>Formação, trabalho e serviço</h2></div>
        <div className="duo">
          <Quadro title="Nível académico dos membros" icon="bulb"><BarList inline {...barras(NIVEL_ACADEMICO_LABEL, data.nivel_academico)} /></Quadro>
          <div className="pilha">
            <Quadro title="Ocupação dos membros" icon="user"><BarList inline {...barras(OCUPACAO_LABEL, data.ocupacao)} /></Quadro>
            <Quadro title="Quem serve, por departamento" icon="grid" note={data.departamentos.length ? 'Quem serve em dois departamentos conta nos dois.' : undefined}>
              {data.departamentos.length ? <BarList inline items={data.departamentos} percent={false} /> : <Empty icon="grid" title="Ainda não há departamentos." />}
            </Quadro>
          </div>
        </div>
      </div>
    </>
  );
}
