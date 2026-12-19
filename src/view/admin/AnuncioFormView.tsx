import api from '@/api';
import { errorMessage, fieldErrors } from '@/api/api-response-status';
import Button from '@/components/Button';
import CartazPicker from '@/components/CartazPicker';
import { Alert, Badge, ErrorState, Loading } from '@/components/Feedback';
import { Checkbox, Field, Select, TextArea } from '@/components/Field';
import PageHeader from '@/components/PageHeader';
import { useAsync } from '@/hooks/use-async';
import { useGoBack } from '@/hooks/use-go-back';
import { useReferenceData } from '@/hooks/use-reference-data';
import { ESTADO_ANUNCIO, type Anuncio } from '@/model/anuncio';
import { PUBLICO_LABEL } from '@/model/evento';
import { fromDateTimeInput, toDateTimeInput } from '@/utils/format';
import { Form, Formik } from 'formik';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import * as yup from 'yup';

const schema = yup.object({
  titulo: yup.string().trim().required('Indique o título.'),
  descricao: yup.string().trim().required('Escreva o anúncio.'),
  departamento_id: yup.string().required('Escolha o departamento.'),
  mostrar_ate: yup.string().required('Indique até quando se mostra o anúncio.'),
  link_online: yup.string().url('O link não é válido.'),
});

export default function AnuncioFormView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const goBack = useGoBack('/anuncios');
  const { filiais, departamentos, load } = useReferenceData();
  const location = useLocation();
  const [message, setMessage] = useState<string>(location.state?.erro ?? '');
  const [cartaz, setCartaz] = useState<File | null>(null);
  useEffect(() => void load(), [load]);
  const existing = useAsync(() => (id ? api.get<Anuncio>(`/api/anuncios/${id}`) : Promise.resolve({ ok: true as const, data: null })), [id]);
  if (existing.loading && !existing.data) return <Loading />;
  if (existing.error) return <ErrorState message={existing.errorText} onRetry={existing.reload} />;
  const a = existing.data;
  const locked = a?.estado === 'CONCLUIDO';

  const opcoesDepartamento = departamentos.map((d) => ({ value: d.id, label: d.nome }));
  // O departamento do anúncio pode ter sido desactivado entretanto
  if (a && !departamentos.some((d) => d.id === a.departamento_id)) opcoesDepartamento.push({ value: a.departamento_id, label: a.departamento });

  return (
    <>
      <PageHeader back="/anuncios" title={a ? 'Editar anúncio' : 'Novo anúncio'} subtitle="Só informativo: os fiéis lêem, mas não se inscrevem." />
      {locked && <Alert kind="warning">Este anúncio já terminou. Para o usar de novo, passe-o a rascunho na lista dos terminados.</Alert>}
      <Formik
        enableReinitialize
        initialValues={{
          titulo: a?.titulo ?? '',
          descricao: a?.descricao ?? '',
          departamento_id: a ? String(a.departamento_id) : '',
          mostrar_ate: a?.mostrar_ate ?? '',
          inicio: toDateTimeInput(a?.inicio),
          local: a?.local ?? '',
          filial_id: a?.filial_id ? String(a.filial_id) : '',
          link_online: a?.link_online ?? '',
          publico_alvo: a?.publico_alvo ?? 'TODOS',
          publicar: false,
        }}
        validationSchema={schema}
        onSubmit={async ({ publicar, ...values }, helpers) => {
          setMessage('');
          const body = { ...values, inicio: fromDateTimeInput(values.inicio), filial_id: values.filial_id || null };
          const r = a ? await api.put<Anuncio>(`/api/anuncios/${a.id}`, body) : await api.post<Anuncio>('/api/anuncios', body);
          if (!r.ok) {
            helpers.setErrors(fieldErrors(r.error));
            return setMessage(errorMessage(r.error));
          }
          // Guarda-se como rascunho, junta-se o cartaz e só no fim se publica (publicar envia a notificação)
          const url = `/api/anuncios/${r.data.id}`;
          const imagem = cartaz ? await api.upload(`${url}/imagem`, 'imagem', cartaz) : null;
          const falhou = (motivo: string) => {
            setMessage(motivo);
            // Já foi criado: continua na edição, para não criar outro ao guardar de novo
            if (!a) navigate(`/anuncios/${r.data.id}`, { replace: true, state: { erro: motivo } });
          };
          if (imagem && !imagem.ok) return falhou(`Os dados foram guardados, mas o cartaz não: ${errorMessage(imagem.error)}`);
          if (publicar && r.data.estado === 'RASCUNHO') {
            const p = await api.patch(`${url}/estado`, { estado: 'PUBLICADO' });
            if (!p.ok) return falhou(`Ficou guardado como rascunho, mas não foi publicado: ${errorMessage(p.error)}`);
          }
          navigate('/anuncios', { state: { estado: publicar ? 'PUBLICADO' : r.data.estado } });
        }}
      >
        {({ isSubmitting }) => (
          <Form noValidate>
            <fieldset disabled={locked} className="form-page">
              <div className="form-page__main">
                <section className="card form">
                  <h2>Anúncio</h2>
                  <Field name="titulo" label="Título" />
                  <TextArea name="descricao" label="Texto" rows={7} />
                  <Field name="link_online" label="Link (opcional)" type="url" placeholder="https://…" />
                </section>
                <section className="card form">
                  <h2>Detalhes</h2>
                  <div className="form__row">
                    <Field name="mostrar_ate" label="Mostrar até" type="date" hint="Depois deste dia deixa de aparecer na app." />
                    <Select name="departamento_id" label="Departamento" placeholder="Escolher…" options={opcoesDepartamento} />
                    <Select name="filial_id" label="Filial" placeholder="Todas as filiais" options={filiais.map((f) => ({ value: f.id, label: f.nome }))} />
                  </div>
                  <div className="form__row">
                    <Field name="inicio" label="Data e hora (opcional)" type="datetime-local" hint="Se o anúncio for sobre um dia certo." />
                    <Field name="local" label="Local (opcional)" />
                  </div>
                </section>
              </div>
              <div className="form-page__side">
                <section className="card form">
                  <h2>Cartaz (opcional)</h2>
                  <CartazPicker imagem={a?.imagem} file={cartaz} onChange={setCartaz} disabled={locked} />
                </section>
                <section className="card form">
                  <div className="section__header">
                    <h2>Publicação</h2>
                    {a && <Badge tone={ESTADO_ANUNCIO[a.estado].tone}>{ESTADO_ANUNCIO[a.estado].label}</Badge>}
                  </div>
                  <Select name="publico_alvo" label="Público-alvo" options={Object.entries(PUBLICO_LABEL).map(([value, label]) => ({ value, label }))} hint="Quem recebe a notificação ao publicar." />
                  {(!a || a.estado === 'RASCUNHO') && <Checkbox name="publicar" label={a?.avisado ? 'Publicar já (o público-alvo já foi avisado)' : 'Publicar já (notifica o público-alvo)'} />}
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
