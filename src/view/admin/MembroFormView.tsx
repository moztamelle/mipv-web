import api from '@/api';
import { porTipo } from '@/model/church';
import { errorMessage, fieldErrors } from '@/api/api-response-status';
import Button from '@/components/Button';
import { Alert, Loading } from '@/components/Feedback';
import { Field, Select, TextArea } from '@/components/Field';
import PageHeader from '@/components/PageHeader';
import { useAsync } from '@/hooks/use-async';
import { useGoBack } from '@/hooks/use-go-back';
import { useReferenceData } from '@/hooks/use-reference-data';
import { ESTADO_CIVIL_LABEL, NIVEL_ACADEMICO_LABEL, OCUPACAO_LABEL, SEXO_LABEL, type Pessoa, BATIZADO_OPCOES, batizadoValor } from '@/model/user';
import { todayInput } from '@/utils/format';
import { fullName, nascimentoESexo, optionalEmail, optionalPhone, tutelado } from '@/utils/schemas';
import { FieldArray, Form, Formik } from 'formik';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as yup from 'yup';

const schema = yup.object({
  name: fullName,
  ...nascimentoESexo,
  telemovel: optionalPhone,
  email: optionalEmail,
  tutelados: yup.array().of(tutelado),
});

/** Registar (sem conta) ou editar um membro ou tutelado. Telemóvel e email não são obrigatórios. */
export default function MembroFormView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const inicio = id ? `/membros/${id}` : '/membros';
  const goBack = useGoBack(inicio);
  const { filiais, departamentos, load } = useReferenceData();
  const [message, setMessage] = useState('');
  useEffect(() => void load(), [load]);
  const existing = useAsync(() => (id ? api.get<Pessoa>(`/api/membros/${id}`) : Promise.resolve({ ok: true as const, data: null })), [id]);
  if (existing.loading) return <Loading />;
  const p = existing.data;
  const dependente = p?.tipo === 'DEPENDENTE';
  const sede = filiais.find((f) => f.e_sede);

  return (
    <>
      <PageHeader back={inicio} title={p ? `Editar ${p.nome}` : 'Registar membro'} subtitle={p ? undefined : 'Para fiéis que não usam a app: telemóvel e email não são obrigatórios.'} />
      <Formik
        enableReinitialize
        initialValues={{
          name: p?.nome ?? '',
          telemovel: p?.telemovel ?? '',
          email: p?.email ?? '',
          filial_id: p?.filial_id ? String(p.filial_id) : sede ? String(sede.id) : '',
          sexo: p?.sexo ?? '',
          data_nascimento: p?.data_nascimento ?? '',
          morada: p?.morada ?? '',
          estado_civil: p?.estado_civil ?? '',
          batizado: batizadoValor(p?.batizado),
          nivel_academico: p?.nivel_academico ?? '',
          ocupacao: p?.ocupacao ?? '',
          area_atuacao: p?.area_atuacao ?? '',
          observacoes: p?.observacoes ?? '',
          departamento_ids: [] as string[],
          tutelados: [] as { name: string; data_nascimento: string; sexo: string; observacoes: string }[],
        }}
        validationSchema={dependente ? tutelado : schema}
        onSubmit={async (values, helpers) => {
          setMessage('');
          const clean = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v === '' ? null : v]));
          const body = {
            ...clean(values),
            departamento_ids: values.departamento_ids.map(Number),
            tutelados: values.tutelados.map(clean),
          };
          const r = p ? await api.put<Pessoa>(`/api/membros/${p.id}`, body) : await api.post<Pessoa>('/api/membros', body);
          // Sem deixar o formulário no histórico: "Voltar" não pode reabri-lo
          if (r.ok && p) goBack();
          else if (r.ok) navigate(`/membros/${r.data.id}`, { replace: true });
          else {
            helpers.setErrors(fieldErrors(r.error));
            setMessage(errorMessage(r.error));
          }
        }}
      >
        {({ values, isSubmitting, setFieldValue }) => (
          <Form noValidate className="form-page">
            <div className="form-page__main">
              <section className="card form">
                <h2>Dados pessoais</h2>
                <Field name="name" label="Nome completo" />
                <div className="form__row">
                  <Field name="data_nascimento" label="Data de nascimento" type="date" max={todayInput()} />
                  <Select name="sexo" label="Sexo" placeholder="Escolher…" options={Object.entries(SEXO_LABEL).map(([value, label]) => ({ value, label }))} />
                  {!dependente && (
                    <Select name="estado_civil" label="Estado civil" placeholder="—" options={Object.entries(ESTADO_CIVIL_LABEL).map(([value, label]) => ({ value, label }))} />
                  )}
                </div>
                {dependente && <TextArea name="observacoes" label="Observações (ex.: alergias)" />}
              </section>
              {!dependente && (
                <section className="card form">
                  <h2>Contactos</h2>
                  <div className="form__row">
                    <Field name="telemovel" label="Telemóvel (opcional)" />
                    <Field name="email" label="Email (opcional)" type="email" />
                  </div>
                  <Field name="morada" label="Bairro / morada" />
                </section>
              )}
              {!dependente && (
                <section className="card form">
                  <h2>Formação e trabalho</h2>
                  <div className="form__row">
                    <Select name="nivel_academico" label="Nível académico" placeholder="—" options={Object.entries(NIVEL_ACADEMICO_LABEL).map(([value, label]) => ({ value, label }))} />
                    <Select name="ocupacao" label="Ocupação" placeholder="—" options={Object.entries(OCUPACAO_LABEL).map(([value, label]) => ({ value, label }))} />
                  </div>
                  <Field name="area_atuacao" label="Área de actuação" placeholder="Ex.: Contabilidade, construção civil, saúde" maxLength={150} />
                </section>
              )}
              {!p && (
                <FieldArray name="tutelados">
                  {({ push, remove }) => (
                    <section className="card form">
                      <div className="section__header">
                        <h2>Tutelados</h2>
                        <Button variant="light" onClick={() => push({ name: '', data_nascimento: '', sexo: '', observacoes: '' })}>Adicionar tutelado</Button>
                      </div>
                      {values.tutelados.length === 0 && <p className="muted">Menores ou outras pessoas a cargo deste membro. Também os pode adicionar depois.</p>}
                      {values.tutelados.map((_, i) => (
                        <div key={i} className="subform" role="group" aria-label={`Tutelado ${i + 1}`}>
                          <div className="section__header">
                            <strong>Tutelado {i + 1}</strong>
                            <Button variant="ghost" onClick={() => remove(i)}>Remover</Button>
                          </div>
                          <Field name={`tutelados.${i}.name`} label="Nome completo" />
                          <div className="form__row">
                            <Field name={`tutelados.${i}.data_nascimento`} label="Data de nascimento" type="date" max={todayInput()} />
                            <Select name={`tutelados.${i}.sexo`} label="Sexo" placeholder="Escolher…" options={Object.entries(SEXO_LABEL).map(([value, label]) => ({ value, label }))} />
                          </div>
                          <Field name={`tutelados.${i}.observacoes`} label="Observações (ex.: alergias)" />
                        </div>
                      ))}
                    </section>
                  )}
                </FieldArray>
              )}
              {!dependente && (
                <section className="card form">
                  <h2>Outras informações</h2>
                  <TextArea name="observacoes" label="Observações" />
                </section>
              )}
            </div>
            <div className="form-page__side">
              <section className="card form">
                <h2>Na igreja</h2>
                {dependente ? (
                  <p className="muted">Filial: <strong>{p?.filial ?? '—'}</strong> (sempre a do responsável).</p>
                ) : (
                  <>
                    <Select name="filial_id" label="Filial" options={filiais.map((f) => ({ value: f.id, label: f.nome }))} hint={p ? 'Os tutelados passam para a mesma filial.' : undefined} />
                    <Select name="batizado" label="Batizado(a)?" placeholder="Não indicado" options={BATIZADO_OPCOES} />
                  </>
                )}
                {!p && departamentos.length > 0 && (
                  <fieldset className="checklist">
                    <legend>Serve na casa do Senhor</legend>
                    {porTipo(departamentos).map((g) => [
                      <strong key={g.value} className="checklist__grupo">{g.varios}</strong>,
                      ...g.itens.map((d) => (
                      <label key={d.id}>
                        <input
                          type="checkbox"
                          checked={values.departamento_ids.includes(String(d.id))}
                          onChange={() =>
                            setFieldValue(
                              'departamento_ids',
                              values.departamento_ids.includes(String(d.id)) ? values.departamento_ids.filter((x) => x !== String(d.id)) : [...values.departamento_ids, String(d.id)]
                            )
                          }
                        />{' '}
                        {d.nome}
                      </label>
                    ))])}
                    <span className="field__hint">Pode escolher vários. O serviço fica já validado.</span>
                  </fieldset>
                )}
              </section>
              <section className="card form">
                <Alert>{message}</Alert>
                <div className="form-page__actions">
                  <Button variant="ghost" onClick={goBack}>Cancelar</Button>
                  <Button type="submit" loading={isSubmitting}>Guardar</Button>
                </div>
              </section>
            </div>
          </Form>
        )}
      </Formik>
    </>
  );
}
