import { formatDay } from '@/utils/format';

/** Dia e mês de um evento num quadrado. */
export default function DateTile({ value }: { value: string }) {
  const [day, month] = formatDay(value).split(' ');
  return (
    <span className="date-tile">
      <strong>{day}</strong>
      <span>{month}</span>
    </span>
  );
}
