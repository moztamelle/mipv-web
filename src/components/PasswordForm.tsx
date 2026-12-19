import Button from '@/components/Button';
import { Alert } from '@/components/Feedback';
import { Field } from '@/components/Field';
import { password } from '@/utils/schemas';
import { useChangePassword } from '@/viewmodel/auth';
import { Form, Formik } from 'formik';
import * as yup from 'yup';

const schema = yup.object({
  password_atual: yup.string().required('Indique a palavra-passe actual.'),
  password,
  confirm: yup.string().oneOf([yup.ref('password')], 'As palavras-passe não coincidem.').required('Repita a palavra-passe.'),
});

/** Trocar a própria palavra-passe: no perfil e no primeiro acesso com palavra-passe temporária. */
export default function PasswordForm({ temporary, onDone }: { temporary?: boolean; onDone: () => void }) {
  const { message, submit } = useChangePassword(onDone);
  return (
    <Formik
      initialValues={{ password_atual: '', password: '', confirm: '' }}
      validationSchema={schema}
      onSubmit={(values, helpers) => submit({ password_atual: values.password_atual, password: values.password }, helpers)}
    >
      {({ isSubmitting }) => (
        <Form noValidate className="form">
          <Alert>{message}</Alert>
          <Field name="password_atual" label={temporary ? 'Palavra-passe temporária' : 'Palavra-passe actual'} type="password" autoComplete="current-password" />
          <Field name="password" label="Nova palavra-passe" hint="Entre 6 e 24 caracteres." type="password" autoComplete="new-password" />
          <Field name="confirm" label="Repita a nova palavra-passe" type="password" autoComplete="new-password" />
          <div><Button type="submit" loading={isSubmitting}>Guardar palavra-passe</Button></div>
        </Form>
      )}
    </Formik>
  );
}
