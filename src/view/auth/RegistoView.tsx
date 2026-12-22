import Button from '@/components/Button';
import { Alert } from '@/components/Feedback';
import { Checkbox, Field, Select } from '@/components/Field';
import { useReferenceData } from '@/hooks/use-reference-data';
import { SEXO_LABEL } from '@/model/user';
import { todayInput } from '@/utils/format';
import { emailOrPhone, fullName, nascimentoESexo, password } from '@/utils/schemas';
import { useSignup } from '@/viewmodel/auth';
import { Form, Formik } from 'formik';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as yup from 'yup';
import AuthHeading from './AuthHeading';

const schema = yup.object({
  name: fullName,
  email_whatsapp: emailOrPhone,
  ...nascimentoESexo,
  data_batismo: yup.string().test('passado', 'A data não pode ser no futuro.', (v) => !v || !/^\d{4}-/.test(v) || v <= todayInput()),
  password,
  repetir: yup.string().oneOf([yup.ref('password')], 'As palavras-passe não coincidem.').required('Repita a palavra-passe.'),
  consentimento: yup.boolean().oneOf([true], 'É preciso aceitar para criar a conta.'),
});

const initial = { name: '', email_whatsapp: '', data_nascimento: '', sexo: '', filial_id: '', data_batismo: '', password: '', repetir: '', consentimento: false };

/** Criar conta no site: só o essencial, como na app. Os restantes dados completam-se depois, no perfil. */
export default function RegistoView() {
  const { message, submit } = useSignup();
  const { filiais, load } = useReferenceData();
  useEffect(() => void load(), [load]);
  const sede = filiais.find((f) => f.e_sede);

  return (
    <>
      <AuthHeading icon="user" title="Criar conta">Com a conta pode participar nos eventos, ver as pregações e falar com a igreja. Serve também para entrar na aplicação MIPV.</AuthHeading>
      <Formik
        initialValues={initial}
        validationSchema={schema}
        onSubmit={({ repetir: _, ...v }, helpers) => submit({ ...v, filial_id: v.filial_id || (sede ? String(sede.id) : '') }, helpers)}
      >
        {({ isSubmitting, submitCount, errors }) => (
          <Form noValidate className="form">
            <Alert>{message || (submitCount > 0 && Object.keys(errors).length ? 'Verifique os campos assinalados.' : '')}</Alert>
            <div className="form__row">
              <Field name="name" icon="user" label="Nome completo" autoComplete="name" />
              <Field name="email_whatsapp" icon="message" label="Telemóvel (WhatsApp) ou email" hint="Recebe aqui um código de confirmação. Serve também para entrar." autoComplete="username" inputMode="email" placeholder="Ex.: 84 123 4567" />
            </div>
            <div className="form__row">
              <Field name="data_nascimento" label="Data de nascimento" type="date" max={todayInput()} />
              <Select name="sexo" label="Sexo" placeholder="Escolher…" options={Object.entries(SEXO_LABEL).map(([value, label]) => ({ value, label }))} />
            </div>
            <div className="form__row">
              {filiais.length > 1 && (
                <Select name="filial_id" label="Filial" placeholder={sede?.nome ?? 'Escolher…'} options={filiais.filter((f) => !f.e_sede).map((f) => ({ value: f.id, label: f.nome }))} />
              )}
              <Field name="data_batismo" label="Data de batismo (opcional)" type="date" max={todayInput()} />
            </div>
            <div className="form__row">
              <Field name="password" icon="lock" label="Palavra-passe" hint="Entre 6 e 24 caracteres." type="password" autoComplete="new-password" />
              <Field name="repetir" icon="lock" label="Repetir a palavra-passe" type="password" autoComplete="new-password" />
            </div>
            <Checkbox
              name="consentimento"
              label={<>Aceito que a igreja guarde estes dados. <span className="muted">São usados só para a gestão da igreja. Pode pedir a eliminação da conta a qualquer momento.</span></>}
            />
            <p className="muted small">Os restantes dados pode completar depois, no seu perfil.</p>
            <Button type="submit" block loading={isSubmitting}>Criar conta</Button>
          </Form>
        )}
      </Formik>
      <p className="auth__switch muted">Já tem conta? <Link to="/entrar">Entrar</Link></p>
    </>
  );
}
