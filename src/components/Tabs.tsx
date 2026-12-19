import type { Tone } from './Feedback';

export interface TabItem<T extends string> {
  value: T;
  label: string;
  /** Cor do estado, a mesma da etiqueta (Badge) desse estado. */
  tone?: Tone;
}

interface Props<T extends string> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  items: TabItem<T>[];
}

/** Separadores de estado: cada um com a cor do seu estado. */
export default function Tabs<T extends string>({ label, value, onChange, items }: Props<T>) {
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          role="tab"
          aria-selected={value === item.value}
          className={`tone--${item.tone ?? 'primary'} ${value === item.value ? 'is-active' : ''}`}
          onClick={() => onChange(item.value)}
        >
          {item.tone && <span className="dot" aria-hidden="true" />}
          {item.label}
        </button>
      ))}
    </div>
  );
}
