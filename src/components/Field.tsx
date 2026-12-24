import { useField } from 'formik';
import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import Icon, { type IconName } from './Icon';

interface Base {
  name: string;
  label: string;
  hint?: ReactNode;
}

const Wrapper = ({ label, hint, error, id, children }: { label: string; hint?: ReactNode; error?: string; id: string; children: ReactNode }) => (
  <div className={`field ${error ? 'field--error' : ''}`}>
    <label htmlFor={id}>{label}</label>
    {children}
    {error ? (
      <span className="field__error" role="alert">
        {error}
      </span>
    ) : hint ? (
      <span className="field__hint">{hint}</span>
    ) : null}
  </div>
);

type FieldProps = Base & InputHTMLAttributes<HTMLInputElement> & { icon?: IconName };

/**
 * Campo de texto ligado ao Formik (mostra o erro quando o campo foi tocado). As palavras-passe têm botão para as ver.
 * As datas (date e datetime-local) usam sempre dd/mm/aaaa [hh:mm], seja qual for a língua do navegador.
 */
export function Field(props: FieldProps) {
  return props.type === 'date' || props.type === 'datetime-local' ? <DateField {...props} /> : <TextField {...props} />;
}

function TextField({ name, label, hint, type, icon, ...rest }: FieldProps) {
  const [field, meta] = useField(name);
  const [visible, setVisible] = useState(false);
  const error = meta.touched && meta.error ? meta.error : undefined;
  const input = (
    <input id={name} {...field} value={field.value ?? ''} {...rest} type={type === 'password' && visible ? 'text' : type} aria-invalid={!!error} />
  );
  const control =
    type === 'password' ? (
      <span className="password">
        {input}
        <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Esconder palavra-passe' : 'Mostrar palavra-passe'}>
          <Icon name={visible ? 'eyeOff' : 'eye'} />
        </button>
      </span>
    ) : (
      input
    );
  return (
    <Wrapper label={label} hint={hint} error={error} id={name}>
      {icon ? (
        <span className="input-icon">
          <Icon name={icon} size={19} />
          {control}
        </span>
      ) : (
        control
      )}
    </Wrapper>
  );
}

export function TextArea({ name, label, hint, ...rest }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const [field, meta] = useField(name);
  const error = meta.touched && meta.error ? meta.error : undefined;
  return (
    <Wrapper label={label} hint={hint} error={error} id={name}>
      <textarea id={name} rows={4} {...field} value={field.value ?? ''} {...rest} aria-invalid={!!error} />
    </Wrapper>
  );
}

export function Select({
  name,
  label,
  hint,
  options,
  placeholder,
  ...rest
}: Base & SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string | number; label: string; grupo?: string }[]; placeholder?: string }) {
  const [field, meta] = useField(name);
  const error = meta.touched && meta.error ? meta.error : undefined;
  return (
    <Wrapper label={label} hint={hint} error={error} id={name}>
      <select id={name} {...field} value={field.value ?? ''} {...rest} aria-invalid={!!error}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.some((o) => o.grupo)
          ? [...new Set(options.map((o) => o.grupo ?? ''))].map((g) => (
              <optgroup key={g} label={g}>
                {options.filter((o) => (o.grupo ?? '') === g).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </optgroup>
            ))
          : options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
      </select>
    </Wrapper>
  );
}

export function Checkbox({ name, label }: { name: string; label: ReactNode }) {
  const [field, meta] = useField({ name, type: 'checkbox' });
  const error = meta.touched && meta.error ? meta.error : undefined;
  return (
    <div className={`field field--check ${error ? 'field--error' : ''}`}>
      <label>
        <input type="checkbox" {...field} /> <span>{label}</span>
      </label>
      {error && (
        <span className="field__error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

// ---------- Datas em dd/mm/aaaa ----------

const pad = (n: number) => String(n).padStart(2, '0');

/** "aaaa-mm-dd[Thh:mm]" (valor do formulário) → "dd/mm/aaaa[ hh:mm]" (o que se vê). */
const isoParaTexto = (iso: string, comHora: boolean) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(iso ?? '');
  if (!m) return iso ?? '';
  return `${m[3]}/${m[2]}/${m[1]}${comHora ? ` ${m[4] ?? '00'}:${m[5] ?? '00'}` : ''}`;
};

/** "dd/mm/aaaa[ hh:mm]" → "aaaa-mm-dd[Thh:mm]", ou null se não for uma data que exista. */
const textoParaIso = (texto: string, comHora: boolean) => {
  const m = comHora ? /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/.exec(texto) : /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  if (!m) return null;
  const [d, mes, a, h = 0, min = 0] = m.slice(1).map(Number);
  const data = new Date(a, mes - 1, d);
  if (a < 1900 || data.getFullYear() !== a || data.getMonth() !== mes - 1 || data.getDate() !== d || h > 23 || min > 59) return null;
  return `${a}-${pad(mes)}-${pad(d)}${comHora ? `T${pad(h)}:${pad(min)}` : ''}`;
};

/** Põe as barras, o espaço e os dois pontos à medida que se escrevem os algarismos. */
const mascara = (valor: string, comHora: boolean) => {
  const n = valor.replace(/\D/g, '').slice(0, comHora ? 12 : 8);
  let r = n.slice(0, 2);
  if (n.length > 2) r += '/' + n.slice(2, 4);
  if (n.length > 4) r += '/' + n.slice(4, 8);
  if (n.length > 8) r += ' ' + n.slice(8, 10);
  if (n.length > 10) r += ':' + n.slice(10, 12);
  return r;
};

export const ISO_DATA = /^\d{4}-\d{2}-\d{2}/;

/**
 * Caixa de data escrita como dd/mm/aaaa (com hora: dd/mm/aaaa hh:mm), com botão de calendário. Recebe e devolve
 * o formato da API (aaaa-mm-dd / aaaa-mm-ddThh:mm); enquanto a data está incompleta devolve o texto escrito.
 * Serve também fora do Formik.
 */
export function DataInput({
  id,
  value,
  onChange,
  comHora = false,
  min,
  max,
  invalid,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'min' | 'max' | 'type'> & {
  id: string;
  value: string;
  onChange: (valor: string, doCalendario: boolean) => void;
  comHora?: boolean;
  min?: string;
  max?: string;
  invalid?: boolean;
}) {
  const formato = comHora ? 'dd/mm/aaaa hh:mm' : 'dd/mm/aaaa';
  const valor = value ?? '';
  const [texto, setTexto] = useState(() => isoParaTexto(valor, comHora));
  const nativo = useRef<HTMLInputElement>(null);

  // Valor mudado de fora (carregar dados, limpar o formulário): mostra-o
  useEffect(() => {
    if (textoParaIso(texto, comHora) !== valor && texto !== valor) setTexto(isoParaTexto(valor, comHora));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valor]);

  const abrirCalendario = () => {
    const el = nativo.current;
    if (!el) return;
    try {
      el.showPicker();
    } catch {
      el.focus();
      el.click();
    }
  };

  return (
    <span className="data-input">
      <input
        id={id}
        {...rest}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={formato}
        maxLength={formato.length}
        value={texto}
        onChange={(e) => {
          const t = mascara(e.target.value, comHora);
          setTexto(t);
          onChange(t === '' ? '' : textoParaIso(t, comHora) ?? t, false);
        }}
        aria-invalid={invalid}
      />
      <button type="button" onClick={abrirCalendario} aria-label="Escolher no calendário" tabIndex={-1} disabled={rest.disabled}>
        <Icon name="calendar" size={18} />
      </button>
      <input
        ref={nativo}
        className="data-input__nativo"
        type={comHora ? 'datetime-local' : 'date'}
        tabIndex={-1}
        aria-hidden="true"
        min={min}
        max={max}
        value={ISO_DATA.test(valor) ? valor.slice(0, comHora ? 16 : 10) : ''}
        onChange={(e) => {
          setTexto(isoParaTexto(e.target.value, comHora));
          onChange(e.target.value, true);
        }}
      />
    </span>
  );
}

/** Mensagem de erro de uma data (vazio = sem erro). */
export function erroData(v: string, comHora = false, min?: string, max?: string) {
  if (!v) return '';
  if (!ISO_DATA.test(v)) return `Data incompleta ou inválida. Use ${comHora ? 'dd/mm/aaaa hh:mm' : 'dd/mm/aaaa'}.`;
  if (max && v > max) return `A data não pode ser depois de ${isoParaTexto(max, false)}.`;
  if (min && v < min) return `A data não pode ser antes de ${isoParaTexto(min, false)}.`;
  return '';
}

/** Data no Formik: a caixa acima, com o erro do campo. */
function DateField({ name, label, hint, type, min, max, icon: _icon, ...rest }: FieldProps) {
  const comHora = type === 'datetime-local';
  const limite = (v: unknown) => (typeof v === 'string' && v ? v : undefined);
  const [field, meta, helpers] = useField({ name, validate: (v: string) => erroData(v, comHora, limite(min), limite(max)) || undefined });
  const error = meta.touched && meta.error ? meta.error : undefined;
  return (
    <Wrapper label={label} hint={hint ?? (comHora ? 'Dia/mês/ano e hora.' : undefined)} error={error} id={name}>
      <DataInput
        id={name}
        name={name}
        {...rest}
        comHora={comHora}
        min={limite(min)}
        max={limite(max)}
        value={(field.value as string) ?? ''}
        invalid={!!error}
        onBlur={field.onBlur}
        onChange={(v, doCalendario) => {
          void helpers.setValue(v);
          if (doCalendario) void helpers.setTouched(true, false);
        }}
      />
    </Wrapper>
  );
}
