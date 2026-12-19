import api from '@/api';
import { errorMessage, fieldErrors } from '@/api/api-response-status';
import Button from '@/components/Button';
import CoverPicker from '@/components/CoverPicker';
import { Alert, Loading } from '@/components/Feedback';
import { Field, Select, TextArea } from '@/components/Field';
import PageHeader from '@/components/PageHeader';
import { useAsync } from '@/hooks/use-async';
import { useGoBack } from '@/hooks/use-go-back';
import { useReferenceData } from '@/hooks/use-reference-data';
import type { Multimedia, Serie } from '@/model/multimedia';
import { todayInput } from '@/utils/format';
import { Form, Formik } from 'formik';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import * as yup from 'yup';

const schema = yup.object({
  titulo: yup.string().trim().required('Indique o título.'),
  link: yup.string().trim().required('Indique o link.'),
  data_culto: yup.string().required('Indique a data do culto.'),
  tipo_culto_id: yup.string().required('Escolha o tipo de culto.'),
});

export default function MultimediaFormView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const goBack = useGoBack('/multimedia');
  const { filiais, tiposCulto, load } = useReferenceData();
  const [series, setSeries] = useState<Serie[]>([]);
  const location = useLocation();
  const [message, setMessage] = useState((location.state as { message?: string } | null)?.message ?? '');
  const [capa, setCapa] = useState<File | null>(null);
  const [removeCapa, setRemoveCapa] = useState(false);
  useEffect(() => {
    void load();
    void api.get<Serie[]>('/api/multimedia/series').then((r) => r.ok && setSeries(r.data));
  }, [load]);
  const existing = useAsync(() => (id ? api.get<Multimedia>(`/api/multimedia/${id}`) : Promise.resolve({ ok: true as const, data: null })), [id]);
  if (existing.loading) return <Loading />;
  const m = existing.data;
  const sede = filiais.find((f) => f.e_sede);

  return (
    <>
      <PageHeader back="/multimedia" title={m ? 'Editar conteúdo' : 'Novo conteúdo'} subtitle="Cole o link do vídeo ou áudio: a plataforma não guarda o ficheiro." />
      <Formik
        enableReinitialize
        initialValues={{
          titulo: m?.titulo ?? '',
          tipo: m?.tipo ?? 'VIDEO',
          link: m?.link ?? '',
          data_culto: m?.data_culto ?? todayInput(),
          tipo_culto_id: m?.tipo_culto_id ? String(m.tipo_culto_id) : '',
          filial_id: m?.filial_id ? String(m.filial_id) : sede ? String(sede.id) : '',
          pregador_nome: m?.pregador ?? '',
          passagem: m?.passagem ?? '',
          descricao: m?.descricao ?? '',
          serie_id: m?.serie_id ? String(m.serie_id) : '',
          etiquetas: m?.etiquetas.join(', ') ?? '',
          idioma: m?.idioma ?? '',
          duracao: m?.duracao ?? '',
          miniatura_url: m?.miniatura_url ?? '',
          estado: m?.estado === 'PUBLICADO' ? 'PUBLICADO' : 'RASCUNHO',
        }}
        validationSchema={schema}
        onSubmit={async (values, helpers) => {
          setMessage('');
          const body = { ...values, pregador_id: null };
          const r = m ? await api.put<Multimedia>(`/api/multimedia/${m.id}`, body) : await api.post<Multimedia>('/api/multimedia', body);
          if (!r.ok) {
            helpers.setErrors(fieldErrors(r.error));
            setMessage(errorMessage(r.error));
            return;
          }
          // A capa vai depois, porque precisa do id do conteúdo
          const image = capa
            ? await api.upload(`/api/multimedia/${r.data.id}/capa`, 'capa', capa)
            : removeCapa && m?.capa
              ? await api.delete(`/api/multimedia/${r.data.id}/capa`)
              : null;
          if (image && !image.ok) {
            // O conteúdo já existe: fica-se na edição, para não o criar outra vez ao repetir
            const text = `O conteúdo foi guardado, mas a capa não: ${errorMessage(image.error)}`;
            setMessage(text);
            if (!m) navigate(`/multimedia/${r.data.id}`, { replace: true, state: { message: text } });
            return;
          }
          navigate('/multimedia');
        }}
      >
        {({ values, isSubmitting }) => (
          <Form noValidate className="form-page">
            <div className="form-page__main">
              <section className="card form">
                <h2>Conteúdo</h2>
                <Field name="titulo" label="Título" />
                <div className="form__row form__row--link">
                  <Select name="tipo" label="Tipo" options={[{ value: 'VIDEO', label: 'Vídeo' }, { value: 'AUDIO', label: 'Áudio' }]} />
                  <Field name="link" label="Link do conteúdo" inputMode="url" placeholder="https://…" />
                </div>
                <TextArea name="descricao" label="Descrição" />
              </section>
              <section className="card form">
                <h2>Sobre o culto</h2>
                <div className="form__row">
                  <Field name="data_culto" label="Data do culto" type="date" />
                  <Select name="tipo_culto_id" label="Tipo de culto" placeholder="Escolher…" options={tiposCulto.filter((t) => t.estado === 'ATIVO').map((t) => ({ value: t.id, label: t.nome }))} />
                  <Select name="filial_id" label="Filial" options={filiais.map((f) => ({ value: f.id, label: f.nome }))} />
                </div>
                <div className="form__row">
                  <Field name="pregador_nome" label="Pregador / orador" />
                  <Field name="passagem" label="Passagem bíblica" placeholder="João 3:16" />
                  <Field name="duracao" label="Duração" placeholder="1h 20min" />
                </div>
              </section>
              <section className="card form">
                <h2>Organização</h2>
                <div className="form__row">
                  <Select name="serie_id" label="Série" placeholder="Sem série" options={series.map((s) => ({ value: s.id, label: s.nome }))} />
                  <Field name="etiquetas" label="Etiquetas" hint="Separadas por vírgulas (ex.: fé, família)." />
                  <Field name="idioma" label="Idioma" placeholder="Português" />
                </div>
              </section>
            </div>
            <div className="form-page__side">
              <section className="card form">
                <h2>Cartaz / capa</h2>
                <CoverPicker current={removeCapa ? null : m?.capa} linkUrl={values.miniatura_url} file={capa} onPick={setCapa} onRemoveCurrent={() => setRemoveCapa(true)} />
                <Field name="miniatura_url" label="Ou link de uma imagem (opcional)" inputMode="url" placeholder="https://…" hint="Só é usado se não carregar uma imagem. Nos vídeos do YouTube pode ficar vazio." />
              </section>
              <section className="card form">
                <h2>Publicação</h2>
                <Select name="estado" label="Estado" options={[{ value: 'RASCUNHO', label: 'Rascunho (não aparece na app)' }, { value: 'PUBLICADO', label: 'Publicado' }]} />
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
