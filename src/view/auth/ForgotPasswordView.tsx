import Button from '@/components/Button';
import { Alert } from '@/components/Feedback';
import { Field } from '@/components/Field';
import { emailOrPhone } from '@/utils/schemas';
import { useForgotPassword } from '@/viewmodel/auth';
import { Form, Formik } from 'formik';
import * as yup from 'yup';
import AuthHeading from './AuthHeading';
import BackToLogin from './BackToLogin';

export default function ForgotPasswordView() {
  const { message, submit } = useForgotPassword();
  return (
    <>
      <AuthHeading icon="lock" title="Recuperar palavra-passe">Escreva o telemóvel ou o email da sua conta. Enviamos um código para definir uma nova palavra-passe.</AuthHeading>
      <Formik initialValues={{ email_whatsapp: '' }} validationSchema={yup.object({ email_whatsapp: emailOrPhone })} onSubmit={submit}>
        {({ isSubmitting }) => (
          <Form noValidate className="form">
            <Alert>{message}</Alert>
            <Field name="email_whatsapp" icon="user" label="Telemóvel ou email" autoComplete="username" inputMode="email" placeholder="Ex.: 84 123 4567" />
            <Button type="submit" block loading={isSubmitting}>Enviar código</Button>
          </Form>
        )}
      </Formik>
      <BackToLogin />
    </>
  );
}
