import { isValidPhoneNumber } from 'libphonenumber-js';
import * as yup from 'yup';
import { todayInput } from './format';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Email ou número moçambicano (sem indicativo vale +258), como na API. */
export const isEmailOrPhone = (value?: string) => {
  const v = (value ?? '').trim();
  return EMAIL.test(v) || isValidPhoneNumber(v, 'MZ');
};

export const emailOrPhone = yup
  .string()
  .required('Indique o número de telemóvel (WhatsApp) ou o email.')
  .test('email_whatsapp', 'Indique um email ou um número de telemóvel válido.', isEmailOrPhone);

export const password = yup
  .string()
  .required('Indique a palavra-passe.')
  .min(6, 'A palavra-passe deve ter pelo menos 6 caracteres.')
  .max(24, 'A palavra-passe pode ter no máximo 24 caracteres.');

export const fullName = yup
  .string()
  .trim()
  .required('Indique o nome completo.')
  .matches(/^\S+\s+\S+/, 'Indique pelo menos dois nomes.');

export const optionalPhone = yup
  .string()
  .test('telemovel', 'O número de telemóvel não é válido.', (v) => !v || isValidPhoneNumber(v, 'MZ'));

export const optionalEmail = yup.string().test('email', 'O email não é válido.', (v) => !v || EMAIL.test(v.trim()));

/** Obrigatórios para toda a gente, membros e tutelados. */
export const nascimentoESexo = {
  data_nascimento: yup
    .string()
    .required('Indique a data de nascimento.')
    .test('passado', 'A data não pode ser no futuro.', (v) => !v || !/^\d{4}-/.test(v) || v <= todayInput()),
  sexo: yup.string().required('Escolha o sexo.'),
};

export const tutelado = yup.object({
  name: yup.string().trim().required('Indique o nome completo.'),
  ...nascimentoESexo,
});
