import api from '@/api';
import { porTipo } from '@/model/church';
import { errorMessage, fieldErrors } from '@/api/api-response-status';
import Button from '@/components/Button';
import CartazPicker from '@/components/CartazPicker';
import { Alert, Badge, Loading } from '@/components/Feedback';
import { Checkbox, Field, Select, TextArea } from '@/components/Field';
import PageHeader from '@/components/PageHeader';
import ResponsaveisPicker from '@/components/ResponsaveisPicker';
import { useAsync } from '@/hooks/use-async';
import { useGoBack } from '@/hooks/use-go-back';
import { useReferenceData } from '@/hooks/use-reference-data';
import { ESTADO_EVENTO_LABEL, ESTADO_EVENTO_TONE, PUBLICO_LABEL, type Evento } from '@/model/evento';
import { fromDateTimeInput, toDateTimeInput } from '@/utils/format';
import { Form, Formik } from 'formik';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import * as yup from 'yup';

const schema = yup.object({
  titulo: yup.string().trim().required('Indique o título.'),
  descricao: yup.string().trim().required('Indique a descrição.'),
  inicio: yup.string().required('Indique a data e a hora de início.'),
  local: yup.string().trim().required('Indique o local (ou "Online").'),
  link_online: yup.string().url('O link não é válido.'),
  vagas: yup.number().transform((v, o) => (o === '' ? undefined : v)).positive('Tem de ser maior que zero.').integer('Número inteiro.'),
  departamento_id: yup.string().required('Escolha quem organiza o evento.'),
});

export default function EventoFormView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const goBack = useGoBack('/eventos');
  const { filiais, departamentos, load } = useReferenceData();
  const location = useLocation();
  const [message, setMessage] = useState<string>(location.state?.erro ?? '');
  const [cartaz, setCartaz] = useState<File | null>(null);
  useEffect(() => void load(), [load]);
  const existing = useAsync(() => (id ? api.get<Evento>(`/api/eventos/${id}`) : Promise.resolve({ ok: true as const, data: null })), [id]);
  if (existing.loading && !existing.data) return <Loading />;
  const e = existing.data;
  const locked = e && (e.estado === 'CANCELADO' || e.estado === 'CONCLUIDO');

  const grupos = porTipo(departamentos);
  const opcoesDepartamento: { value: number; label: string; grupo?: string }[] = grupos.flatMap((g) => g.itens.map((d) => ({ value: d.id, label: d.nome, grupo: grupos.length > 1 ? g.varios : undefined })));
  // O departamento do evento pode ter sido desactivado entretanto
  if (e?.departamento_id && !departamentos.some((d) => d.id === e.departamento_id)) {
    opcoesDepartamento.push({ value: e.departamento_id, label: e.departamento ?? '' });
  }

  return (
    <>
      <PageHeader
        back="/eventos"
        title={e ? 'Editar evento' : 'Novo evento'}
        subtitle={e && e.estado === 'PUBLICADO' ? 'Se mudar a data, a hora ou o local, os inscritos e interessados são avisados.' : undefined}
        actions={e && <Link className="btn btn--light" to={`/eventos/${e.id}/inscritos`}>Inscritos ({e.ocupadas})</Link>}
      />
      {locked && <Alert kind="warning">Este evento está {e.estado === 'CANCELADO' ? 'cancelado' : 'concluído'} e já não pode ser editado.</Alert>}
      <Formik
        enableReinitialize
        initialValues={{
          titulo: e?.titulo ?? '',
          descricao: e?.descricao ?? '',
          inicio: toDateTimeInput(e?.inicio),
          fim: toDateTimeInput(e?.fim),
          filial_id: e?.filial_id ? String(e.filial_id) : '',
          local: e?.local ?? '',
          link_online: e?.link_online ?? '',
          publico_alvo: e?.publico_alvo ?? 'TODOS',
          departamento_id: e?.departamento_id ? String(e.departamento_id) : '',
          vagas: e?.vagas ? String(e.vagas) : '',
          prazo_inscricao: toDateTimeInput(e?.prazo_inscricao),
          permite_tutelados: e?.permite_tutelados ?? true,
          para: e?.apenas_servos ? 'SERVOS' : 'TODOS',
          responsavel_contacto: e?.responsavel_contacto ?? '',
          responsaveis: e?.responsaveis ?? [],
          publicar: false,
        }}
        validationSchema={schema}
        onSubmit={async (values, helpers) => {
          setMessage('');
          const { publicar, para, ...rest } = values;
          const body = {
            ...rest,
            apenas_servos: para === 'SERVOS',
            permite_tutelados: para === 'SERVOS' ? false : values.permite_tutelados,
            inicio: fromDateTimeInput(values.inicio),
            fim: fromDateTimeInput(values.fim),
            prazo_inscricao: fromDateTimeInput(values.prazo_inscricao),
            filial_id: values.filial_id || null,
            vagas: values.vagas || null,
            responsaveis: values.responsaveis.map((p) => p.id),
          };
          const r = e ? await api.put<Evento>(`/api/eventos/${e.id}`, body) : await api.post<Evento>('/api/eventos', body);
          if (!r.ok) {
            helpers.setErrors(fieldErrors(r.error));
            return setMessage(errorMessage(r.error));
          }
          // Guarda-se como rascunho, junta-se o cartaz e só no fim se publica (publicar envia a notificação)
          const url = `/api/eventos/${r.data.id}`;
          const imagem = cartaz ? await api.upload(`${url}/imagem`, 'imagem', cartaz) : null;
          const falhou = (motivo: string) => {
            setMessage(motivo);
            // Já foi criado: continua na edição, para não criar outro ao guardar de novo
            if (!e) navigate(`/eventos/${r.data.id}`, { replace: true, state: { erro: motivo } });
          };
          if (imagem && !imagem.ok) return falhou(`Os dados foram guardados, mas o cartaz não: ${errorMessage(imagem.error)}`);
          if (publicar && r.data.estado === 'RASCUNHO') {
            const p = await api.patch(`${url}/estado`, { estado: 'PUBLICADO' });
            if (!p.ok) return falhou(`Ficou guardado como rascunho, mas não foi publicado: ${errorMessage(p.error)}`);
          }
          navigate('/eventos', { state: { estado: publicar ? 'PUBLICADO' : r.data.estado } });
        }}
      >
        {({ values, errors, setFieldValue, isSubmitting }) => (
          <Form noValidate>
            <fieldset disabled={!!locked} className="form-page">
              <div className="form-page__main">
                <section className="card form">
                  <h2>Evento</h2>
                  <Field name="titulo" label="Título" />
                  <TextArea name="descricao" label="Descrição" />
                </section>
                <section className="card form">
                  <h2>Data e local</h2>
                  <div className="form__row">
                    <Field name="inicio" label="Início" type="datetime-local" />
                    <Field name="fim" label="Fim (opcional)" type="datetime-local" />
                  </div>
                  <div className="form__row">
                    <Field name="local" label="Local" placeholder="Sede, ou Online" />
                    <Select name="filial_id" label="Filial" placeholder="Todas as filiais" options={filiais.map((f) => ({ value: f.id, label: f.nome }))} />
                    <Field name="link_online" label="Link online (opcional)" type="url" placeholder="https://…" />
                  </div>
                </section>
                <section className="card form">
                  <h2>Organização</h2>
                  <div className="form__row">
                    <Select name="departamento_id" label="Organizado por" placeholder="Escolher…" options={opcoesDepartamento} hint="O departamento, ministério ou órgão que organiza o evento." />
                    <Field name="responsavel_contacto" label="Contacto do responsável (opcional)" />
                  </div>
                  {!locked && (
                    <ResponsaveisPicker
                      value={values.responsaveis}
                      onChange={(v) => void setFieldValue('responsaveis', v)}
                      error={errors.responsaveis as string | undefined}
                    />
                  )}
                </section>
              </div>
              <div className="form-page__side">
                <section className="card form">
                  <h2>Cartaz (opcional)</h2>
                  <CartazPicker imagem={e?.imagem} file={cartaz} onChange={setCartaz} disabled={!!locked} />
                </section>
                <section className="card form">
                  <h2>Inscrições</h2>
                  <div className="form__row">
                    <Field name="vagas" label="Vagas" type="number" min={1} hint="Vazio = sem limite. Cada tutelado ocupa uma vaga." />
                    <Field name="prazo_inscricao" label="Data limite para participar (opcional)" hint="Depois desta data e hora, ninguém pode participar nem marcar interesse. Vazio: até ao início do evento." type="datetime-local" />
                  </div>
                  {values.para === 'SERVOS'
                    ? <p className="muted small">Só para quem serve: não se inscrevem tutelados.</p>
                    : <Checkbox name="permite_tutelados" label="Os fiéis podem inscrever os seus tutelados" />}
                </section>
                <section className="card form">
                  <div className="section__header">
                    <h2>Publicação</h2>
                    {e && <Badge tone={ESTADO_EVENTO_TONE[e.estado]}>{ESTADO_EVENTO_LABEL[e.estado]}</Badge>}
                  </div>
                  <Select name="para" label="Para quem é o evento" options={[{ value: 'TODOS', label: 'Para todos' }, { value: 'SERVOS', label: 'Só para quem serve na igreja' }]} hint={values.para === 'SERVOS' ? 'Só quem serve num departamento, ministério ou órgão o vê e pode participar ou marcar interesse.' : 'Todos o vêem e podem participar.'} />
                  <Select name="publico_alvo" label="Público-alvo" options={Object.entries(PUBLICO_LABEL).map(([value, label]) => ({ value, label }))} hint="Quem recebe a notificação ao publicar." />
                  {(!e || e.estado === 'RASCUNHO') && <Checkbox name="publicar" label="Publicar já (notifica o público-alvo)" />}
                  <Alert>{message}</Alert>
                  {!locked && (
                    <div className="form-page__actions">
                      <Button variant="ghost" onClick={goBack}>Cancelar</Button>
                      <Button type="submit" loading={isSubmitting}>Guardar</Button>
                    </div>
                  )}
                </section>
              </div>
            </fieldset>
          </Form>
        )}
      </Formik>
    </>
  );
}
