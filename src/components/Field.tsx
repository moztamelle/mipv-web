import { useField } from 'formik';
import { useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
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

/** Campo de texto ligado ao Formik (mostra o erro quando o campo foi tocado). As palavras-passe têm botão para as ver. */
export function Field({ name, label, hint, type, icon, ...rest }: Base & InputHTMLAttributes<HTMLInputElement> & { icon?: IconName }) {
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
}: Base & SelectHTMLAttributes<HTMLSelectElement> & { options: { value: string | number; label: string }[]; placeholder?: string }) {
  const [field, meta] = useField(name);
  const error = meta.touched && meta.error ? meta.error : undefined;
  return (
    <Wrapper label={label} hint={hint} error={error} id={name}>
      <select id={name} {...field} value={field.value ?? ''} {...rest} aria-invalid={!!error}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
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
