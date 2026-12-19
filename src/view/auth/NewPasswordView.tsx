import Button from '@/components/Button';
import { Alert } from '@/components/Feedback';
import { Field } from '@/components/Field';
import { password } from '@/utils/schemas';
import { useNewPassword } from '@/viewmodel/auth';
import { Form, Formik } from 'formik';
import { Navigate } from 'react-router-dom';
import * as yup from 'yup';
import AuthHeading from './AuthHeading';

const schema = yup.object({
  password,
  confirm: yup.string().oneOf([yup.ref('password')], 'As palavras-passe não coincidem.').required('Repita a palavra-passe.'),
});

export default function NewPasswordView() {
  const { flow, message, submit } = useNewPassword();
  if (!flow.code) return <Navigate to="/recuperar" replace />;
  return (
    <>
      <AuthHeading icon="lock" title="Nova palavra-passe">Escolha uma nova palavra-passe. Depois entra logo na sua conta.</AuthHeading>
      <Formik initialValues={{ password: '', confirm: '' }} validationSchema={schema} onSubmit={submit}>
        {({ isSubmitting }) => (
          <Form noValidate className="form">
            <Alert>{message}</Alert>
            <Field name="password" icon="lock" label="Nova palavra-passe" hint="Entre 6 e 24 caracteres." type="password" autoComplete="new-password" />
            <Field name="confirm" icon="lock" label="Repita a palavra-passe" type="password" autoComplete="new-password" />
            <Button type="submit" block loading={isSubmitting}>Guardar e entrar</Button>
          </Form>
        )}
      </Formik>
    </>
  );
}
