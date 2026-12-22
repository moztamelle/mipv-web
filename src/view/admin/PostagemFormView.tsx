import api from '@/api';
import { errorMessage, fieldErrors, HTTP_STATUS } from '@/api/api-response-status';
import { fileUrl } from '@/api/setup';
import Button from '@/components/Button';
import CartazPicker from '@/components/CartazPicker';
import { Alert, Badge, ErrorState, Loading } from '@/components/Feedback';
import { Checkbox, Field, TextArea } from '@/components/Field';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import { useAsync } from '@/hooks/use-async';
import { useGoBack } from '@/hooks/use-go-back';
import { ESTADO_POSTAGEM, MAX_FOTOS, type FotoPostagem, type Postagem } from '@/model/postagem';
import { Form, Formik } from 'formik';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import * as yup from 'yup';

const MAX_MB = 5;

const schema = yup.object({
  titulo: yup.string().trim().required('Indique o título.').max(200, 'O título pode ter no máximo 200 caracteres.'),
  descricao: yup.string().trim().required('Escreva a descrição.'),
});

/** Uma foto da galeria: já guardada (id) ou escolhida agora (file), só enviada ao guardar. */
interface ItemFoto {
  key: string;
  id?: number;
  imagem?: string;
  file?: File;
  preview?: string;
  descricao: string;
  /** Descrição guardada, para só enviar as que mudaram. */
  original?: string;
}

const deGuardada = (f: FotoPostagem): ItemFoto => ({ key: `f${f.id}`, id: f.id, imagem: f.imagem, descricao: f.descricao ?? '', original: f.descricao ?? '' });

export default function PostagemFormView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const goBack = useGoBack('/gerir-postagens');
  const location = useLocation();
  const [message, setMessage] = useState<string>(location.state?.erro ?? '');
  const [capa, setCapa] = useState<File | null>(null);
  const existing = useAsync(() => (id ? api.get<Postagem>(`/api/postagens/${id}`) : Promise.resolve({ ok: true as const, data: null })), [id]);
  const p = existing.data;

  const [fotos, setFotos] = useState<ItemFoto[]>([]);
  const [removidas, setRemovidas] = useState<number[]>([]);
  const [erroFotos, setErroFotos] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const seq = useRef(0);
  useEffect(() => {
    setFotos((p?.fotos ?? []).map(deGuardada));
    setRemovidas([]);
  }, [p]);
  // As pré-visualizações das fotos escolhidas libertam-se ao sair
  const previews = useRef<string[]>([]);
  useEffect(() => () => previews.current.forEach((u) => URL.revokeObjectURL(u)), []);

  if (existing.loading && !existing.data) return <Loading />;
  if (existing.error) return <ErrorState message={existing.errorText} onRetry={existing.reload} />;

  const juntar = (lista: FileList | null) => {
    if (!lista?.length) return;
    const validas: ItemFoto[] = [];
    let erro = '';
    for (const file of Array.from(lista)) {
      if (!['image/jpeg', 'image/png'].includes(file.type)) erro = 'Só se aceitam fotos JPG ou PNG.';
      else if (file.size > MAX_MB * 1024 * 1024) erro = `Cada foto pode ter no máximo ${MAX_MB} MB.`;
      else if (fotos.length + validas.length >= MAX_FOTOS) erro = `Uma postagem pode ter no máximo ${MAX_FOTOS} fotos.`;
      else {
        const preview = URL.createObjectURL(file);
        previews.current.push(preview);
        validas.push({ key: `n${++seq.current}`, file, preview, descricao: '' });
      }
    }
    setErroFotos(erro ? `Algumas fotos não foram juntadas. ${erro}` : '');
    setFotos((atual) => [...atual, ...validas]);
  };

  const mover = (i: number, d: -1 | 1) =>
    setFotos((atual) => {
      const j = i + d;
      if (j < 0 || j >= atual.length) return atual;
      const nova = [...atual];
      [nova[i], nova[j]] = [nova[j], nova[i]];
      return nova;
    });

  const retirar = (item: ItemFoto) => {
    setFotos((atual) => atual.filter((f) => f.key !== item.key));
    if (item.id) setRemovidas((r) => [...r, item.id!]);
  };

  const descrever = (key: string, descricao: string) => setFotos((atual) => atual.map((f) => (f.key === key ? { ...f, descricao } : f)));

  /** Envia as mudanças da galeria. Devolve o primeiro erro, se houver. */
  const guardarFotos = async (postagemId: number): Promise<string | null> => {
    const url = `/api/postagens/${postagemId}/fotos`;
    for (const fotoId of removidas) {
      const r = await api.delete(`${url}/${fotoId}`);
      if (!r.ok && r.error.status !== HTTP_STATUS.NOT_FOUND) return `não foi possível retirar uma foto: ${errorMessage(r.error)}`;
    }
    const ids: number[] = [];
    let novas = false;
    for (const f of fotos) {
      if (f.file) {
        const r = await api.upload<FotoPostagem>(url, 'foto', f.file, { descricao: f.descricao.trim() });
        if (!r.ok) return `não foi possível enviar a foto “${f.file.name}”: ${errorMessage(r.error)}`;
        ids.push(r.data.id);
        novas = true;
      } else if (f.id) {
        if (f.descricao.trim() !== (f.original ?? '').trim()) {
          const r = await api.patch(`${url}/${f.id}`, { descricao: f.descricao.trim() });
          if (!r.ok) return `não foi possível guardar a descrição de uma foto: ${errorMessage(r.error)}`;
        }
        ids.push(f.id);
      }
    }
    const antes = (p?.fotos ?? []).map((f) => f.id).filter((fid) => !removidas.includes(fid));
    if (novas || ids.some((fid, i) => fid !== antes[i])) {
      const r = await api.put(`${url}/ordem`, { ids });
      if (!r.ok) return `não foi possível guardar a ordem das fotos: ${errorMessage(r.error)}`;
    }
    return null;
  };

  return (
    <>
      <PageHeader back="/gerir-postagens" title={p ? 'Editar postagem' : 'Nova postagem'} subtitle="Título, descrição, foto de capa e, se quiser, mais fotos com descrição." />
      <Formik
        enableReinitialize
        initialValues={{ titulo: p?.titulo ?? '', descricao: p?.descricao ?? '', publicar: false }}
        validationSchema={schema}
        onSubmit={async ({ publicar, ...values }, helpers) => {
          setMessage('');
          const r = p ? await api.put<Postagem>(`/api/postagens/${p.id}`, values) : await api.post<Postagem>('/api/postagens', values);
          if (!r.ok) {
            helpers.setErrors(fieldErrors(r.error));
            return setMessage(errorMessage(r.error));
          }
          // Guarda-se como rascunho, juntam-se as fotos e só no fim se publica (publicar envia a notificação)
          const url = `/api/postagens/${r.data.id}`;
          const falhou = (motivo: string) => {
            setMessage(motivo);
            // Já foi criada: continua na edição, para não criar outra ao guardar de novo
            if (!p) navigate(`/gerir-postagens/${r.data.id}`, { replace: true, state: { erro: motivo } });
            else void existing.reload();
          };
          if (capa) {
            const c = await api.upload(`${url}/capa`, 'capa', capa);
            if (!c.ok) return falhou(`O texto foi guardado, mas a capa não: ${errorMessage(c.error)}`);
          }
          const erro = await guardarFotos(r.data.id);
          if (erro) return falhou(`O texto foi guardado, mas ${erro}`);
          if (publicar && r.data.estado === 'RASCUNHO') {
            const pub = await api.patch(`${url}/estado`, { estado: 'PUBLICADO' });
            if (!pub.ok) return falhou(`Ficou guardada como rascunho, mas não foi publicada: ${errorMessage(pub.error)}`);
          }
          navigate('/gerir-postagens', { state: { estado: publicar ? 'PUBLICADO' : r.data.estado } });
        }}
      >
        {({ isSubmitting }) => (
          <Form noValidate className="form-page">
            <div className="form-page__main">
              <section className="card form">
                <h2>Postagem</h2>
                <Field name="titulo" label="Título" />
                <TextArea name="descricao" label="Descrição" rows={9} />
              </section>
              <section className="card form">
                <div className="section__header">
                  <h2>Mais fotos (opcional)</h2>
                  <span className="muted small">{fotos.length} de {MAX_FOTOS}</span>
                </div>
                {fotos.length > 0 && (
                  <ol className="galeria-editor">
                    {fotos.map((f, i) => (
                      <li key={f.key} className="galeria-editor__item">
                        <img src={f.preview ?? fileUrl(f.imagem)} alt={`Foto ${i + 1}`} />
                        <div className="field galeria-editor__texto">
                          <label htmlFor={`foto-${f.key}`}>Descrição da foto {i + 1} (opcional)</label>
                          <textarea id={`foto-${f.key}`} rows={2} maxLength={500} value={f.descricao} onChange={(e) => descrever(f.key, e.target.value)} />
                          {f.file && <span className="field__hint">Nova: é enviada ao guardar.</span>}
                        </div>
                        <div className="galeria-editor__accoes">
                          <Button variant="ghost" onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Subir a foto ${i + 1}`}><Icon name="chevronUp" size={18} /></Button>
                          <Button variant="ghost" onClick={() => mover(i, 1)} disabled={i === fotos.length - 1} aria-label={`Descer a foto ${i + 1}`}><Icon name="chevronDown" size={18} /></Button>
                          <Button variant="ghost" className="btn--text-danger" onClick={() => retirar(f)} aria-label={`Retirar a foto ${i + 1}`}><Icon name="x" size={18} /></Button>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
                <input ref={input} type="file" accept="image/jpeg,image/png" multiple hidden onChange={(e) => { juntar(e.target.files); e.target.value = ''; }} />
                <div>
                  <Button variant="light" onClick={() => input.current?.click()} disabled={fotos.length >= MAX_FOTOS}><Icon name="image" size={18} /> Juntar fotos</Button>
                </div>
                {erroFotos ? <span className="field__error" role="alert">{erroFotos}</span> : <span className="field__hint">JPG ou PNG, até {MAX_MB} MB cada. Pode escolher várias de uma vez. As mudanças só ficam ao guardar.</span>}
              </section>
            </div>
            <div className="form-page__side">
              <section className="card form">
                <h2>Foto de capa</h2>
                <CartazPicker imagem={p?.capa} file={capa} onChange={setCapa} nome="capa" />
              </section>
              <section className="card form">
                <div className="section__header">
                  <h2>Publicação</h2>
                  {p && <Badge tone={ESTADO_POSTAGEM[p.estado].tone}>{ESTADO_POSTAGEM[p.estado].label}</Badge>}
                </div>
                {(!p || p.estado === 'RASCUNHO')
                  ? <Checkbox name="publicar" label={p?.avisado ? 'Publicar já (os membros já foram avisados)' : 'Publicar já (notifica os membros)'} />
                  : <p className="muted small">Está no site e na app. Para a retirar, use “Retirar” na lista.</p>}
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
