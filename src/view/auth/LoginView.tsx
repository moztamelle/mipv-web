import Button from '@/components/Button';
import { Alert } from '@/components/Feedback';
import { Field } from '@/components/Field';
import { emailOrPhone, password } from '@/utils/schemas';
import { useLogin } from '@/viewmodel/auth';
import { Form, Formik } from 'formik';
import { Link } from 'react-router-dom';
import * as yup from 'yup';
import AuthHeading from './AuthHeading';

const schema = yup.object({ email_whatsapp: emailOrPhone, password });

export default function LoginView() {
  const { message, submit } = useLogin();
  return (
    <>
      <AuthHeading icon="user" title="Entrar" hideTitle>Use a mesma conta da aplicação MIPV: o seu número de telemóvel ou email e a palavra-passe.</AuthHeading>
      <Formik initialValues={{ email_whatsapp: '', password: '' }} validationSchema={schema} onSubmit={submit}>
        {({ isSubmitting }) => (
          <Form noValidate className="form">
            <Alert>{message}</Alert>
            <Field name="email_whatsapp" icon="user" label="Telemóvel ou email" autoComplete="username" inputMode="email" placeholder="Ex.: 84 123 4567" />
            <Field name="password" icon="lock" label="Palavra-passe" type="password" autoComplete="current-password" />
            <Link to="/recuperar" className="form__link">Esqueceu a palavra-passe?</Link>
            <Button type="submit" block loading={isSubmitting}>Entrar</Button>
          </Form>
        )}
      </Formik>
      <p className="auth__switch muted">Ainda não tem conta? <Link to="/registo">Criar conta</Link></p>
    </>
  );
}
