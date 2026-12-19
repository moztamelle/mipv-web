const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const pad = (n: number) => String(n).padStart(2, '0');

/** Datas só com dia ('AAAA-MM-DD'), sem mudanças de fuso. */
const parseDay = (value: string) => {
  const [y, m, d] = value.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const formatDay = (value?: string | null) => {
  if (!value) return '';
  const d = value.length === 10 ? parseDay(value) : new Date(value);
  return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
};

/** Idade por extenso; para bebés, em dias ou meses ('12 dias', '8 meses', '5 anos'). */
export const ageText = (birth: string) => {
  const from = parseDay(birth);
  const now = new Date();
  const months = (now.getFullYear() - from.getFullYear()) * 12 + now.getMonth() - from.getMonth() - (now.getDate() < from.getDate() ? 1 : 0);
  const text = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  if (months >= 24) return text(Math.floor(months / 12), 'ano', 'anos');
  if (months >= 1) return text(months, 'mês', 'meses');
  const days = Math.floor((now.getTime() - from.getTime()) / 86_400_000);
  return days < 1 ? 'nasceu hoje' : text(days, 'dia', 'dias');
};

/** Hoje, para o limite dos campos de data ('AAAA-MM-DD'). */
export const todayInput = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const formatDateTime = (value?: string | null) => {
  if (!value) return '';
  const d = new Date(value);
  return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}h${pad(d.getMinutes())}`;
};

export const formatTime = (value: string) => {
  const d = new Date(value);
  return `${pad(d.getHours())}h${pad(d.getMinutes())}`;
};

/** Valor para <input type="datetime-local"> a partir de uma data ISO (hora local). */
export const toDateTimeInput = (value?: string | null) => {
  if (!value) return '';
  const d = new Date(value);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/**
 * Hora do formulário tal como foi escrita ('AAAA-MM-DDTHH:mm'). As colunas são TIMESTAMP sem fuso e a API
 * corre na hora de Maputo: enviar em UTC ('…Z') gravaria a hora errada (o Postgres ignora o fuso).
 */
export const fromDateTimeInput = (value: string) => (value ? `${value.slice(0, 16)}:00` : null);

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
