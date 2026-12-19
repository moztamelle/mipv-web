import Button from '@/components/Button';
import { Alert } from '@/components/Feedback';
import { Field } from '@/components/Field';
import { useCodeConfirmation } from '@/viewmodel/auth';
import { Form, Formik } from 'formik';
import { Navigate } from 'react-router-dom';
import * as yup from 'yup';
import AuthHeading from './AuthHeading';
import BackToLogin from './BackToLogin';

const schema = yup.object({ code: yup.string().required('Indique o código.').matches(/^\d{6}$/, 'O código tem 6 dígitos.') });

export default function CodeConfirmationView() {
  const { flow, message, info, submit, resend } = useCodeConfirmation();
  if (!flow.login) return <Navigate to="/entrar" replace />;

  return (
    <>
      <AuthHeading icon="message" title="Confirmar código">
        Enviámos um código de 6 dígitos {flow.canal === 'WHATSAPP' ? 'por WhatsApp para' : 'por email para'} <strong>{flow.login}</strong>. Vale 15 minutos.
      </AuthHeading>
      <Formik initialValues={{ code: '' }} validationSchema={schema} onSubmit={submit}>
        {({ isSubmitting }) => (
          <Form noValidate className="form">
            <Alert>{message}</Alert>
            <Alert kind="success">{info}</Alert>
            <Field name="code" label="Código" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus className="input--code" />
            <Button type="submit" block loading={isSubmitting}>Confirmar</Button>
            <p className="auth__switch muted">Não recebeu? <button type="button" className="link" onClick={resend}>Reenviar código</button></p>
          </Form>
        )}
      </Formik>
      <BackToLogin />
    </>
  );
}
