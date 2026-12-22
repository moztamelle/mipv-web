import api from '@/api';
import { errorMessage, fieldErrors } from '@/api/api-response-status';
import Button from '@/components/Button';
import { Alert } from '@/components/Feedback';
import { Field, Select } from '@/components/Field';
import PageHeader from '@/components/PageHeader';
import { useReferenceData } from '@/hooks/use-reference-data';
import { ESTADO_CIVIL_LABEL, NIVEL_ACADEMICO_LABEL, OCUPACAO_LABEL, SEXO_LABEL, type User } from '@/model/user';
import { todayInput } from '@/utils/format';
import { fullName, nascimentoESexo, optionalEmail, optionalPhone } from '@/utils/schemas';
import { useAppInfo } from '@/zustand/app-info';
import { Form, Formik } from 'formik';
import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import * as yup from 'yup';

const schema = yup.object({
  name: fullName,
  ...nascimentoESexo,
  data_batismo: yup.string().test('passado', 'A data não pode ser no futuro.', (v) => !v || !/^\d{4}-/.test(v) || v <= todayInput()),
  telemovel: optionalPhone,
  email: optionalEmail,
});

const opcoes = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));

/** Os meus dados, para quem não é administrador (o mesmo que "Os meus dados" na app). */
export default function EditarPerfilView() {
  const { user, setUser } = useAppInfo();
  const { filiais, load } = useReferenceData();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  useEffect(() => void load(), [load]);
  if (!user) return null;
  if (user.papel === 'ADMIN') return <Navigate to={`/membros/${user.id}/editar`} replace />;
  const porEmail = user.login.includes('@');

  return (
    <>
      <PageHeader back="/perfil" title="Os meus dados" subtitle="Quanto mais completo, melhor a igreja o conhece. Só a administração vê estes dados." />
      <Formik
        initialValues={{
          name: user.nome,
          data_nascimento: user.data_nascimento ?? '',
          sexo: user.sexo ?? '',
          filial_id: user.filial_id ? String(user.filial_id) : '',
          telemovel: user.telemovel ?? '',
          email: user.email ?? '',
          morada: user.morada ?? '',
          estado_civil: user.estado_civil ?? '',
          data_batismo: user.data_batismo ?? '',
          nivel_academico: user.nivel_academico ?? '',
          ocupacao: user.ocupacao ?? '',
          area_atuacao: user.area_atuacao ?? '',
        }}
        validationSchema={schema}
        onSubmit={async (values, helpers) => {
          setMessage('');
          const body = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v === '' ? null : v]));
          const r = await api.post<User>('/api/user/update', body);
          if (!r.ok) {
            helpers.setErrors(fieldErrors(r.error));
            setMessage(errorMessage(r.error));
            return;
          }
          setUser(r.data);
          navigate('/perfil');
        }}
      >
        {({ isSubmitting }) => (
          <Form noValidate className="card form section">
            <Alert>{message}</Alert>
            <h2>Dados pessoais</h2>
            <Field name="name" label="Nome completo" autoComplete="name" />
            <div className="form__row">
              <Field name="data_nascimento" label="Data de nascimento" type="date" max={todayInput()} />
              <Select name="sexo" label="Sexo" placeholder="Escolher…" options={opcoes(SEXO_LABEL)} />
            </div>
            <div className="form__row">
              <Select name="estado_civil" label="Estado civil" placeholder="—" options={opcoes(ESTADO_CIVIL_LABEL)} />
              <Field name="data_batismo" label="Data de batismo" type="date" max={todayInput()} />
            </div>
            <Select name="filial_id" label="Filial" hint="Os seus tutelados passam para a mesma filial." options={filiais.map((f) => ({ value: String(f.id), label: f.nome }))} />
            <h2>Contactos</h2>
            <div className="form__row">
              <Field name="telemovel" label={porEmail ? 'Telemóvel (opcional)' : 'Telemóvel'} readOnly={!porEmail} hint={porEmail ? undefined : 'É com este número que entra: não se altera aqui.'} />
              <Field name="email" label={porEmail ? 'Email' : 'Email (opcional)'} type="email" readOnly={porEmail} hint={porEmail ? 'É com este email que entra: não se altera aqui.' : undefined} />
            </div>
            <Field name="morada" label="Bairro / morada" />
            <h2>Formação e trabalho</h2>
            <div className="form__row">
              <Select name="nivel_academico" label="Nível académico" placeholder="—" options={opcoes(NIVEL_ACADEMICO_LABEL)} />
              <Select name="ocupacao" label="Ocupação" placeholder="—" options={opcoes(OCUPACAO_LABEL)} />
            </div>
            <Field name="area_atuacao" label="Área de actuação" placeholder="Ex.: Contabilidade, construção civil, saúde" maxLength={150} />
            <div className="form-page__actions">
              <Button variant="ghost" onClick={() => navigate('/perfil')}>Cancelar</Button>
              <Button type="submit" loading={isSubmitting}>Guardar</Button>
            </div>
          </Form>
        )}
      </Formik>
    </>
  );
}
