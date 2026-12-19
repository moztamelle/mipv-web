import { minhaArea } from '@/routes/area';
import api from '@/api';
import { errorMessage, fieldErrors, HTTP_STATUS } from '@/api/api-response-status';
import type { User } from '@/model/user';
import { useAppInfo } from '@/zustand/app-info';
import { useAuthFlow } from '@/zustand/auth-flow';
import type { FormikHelpers } from 'formik';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

interface CodeResponse {
  email_whatsapp: string;
  canal: 'WHATSAPP' | 'EMAIL';
  hash_confirmation: string;
}

export function useLogin() {
  const location = useLocation();
  const [message, setMessage] = useState((location.state as { message?: string } | null)?.message ?? '');
  const setUser = useAppInfo((s) => s.setUser);
  const navigate = useNavigate();

  const submit = async (values: { email_whatsapp: string; password: string }) => {
    setMessage('');
    const result = await api.post<User>('/api/user/authentication', {
      email_whatsapp: values.email_whatsapp.trim(),
      password: values.password.trim(),
    });
    if (!result.ok) {
      setMessage(
        result.error.status === HTTP_STATUS.NOT_FOUND
          ? 'Não encontrámos nenhuma conta com este número ou email.'
          : errorMessage(result.error)
      );
      return;
    }
    setUser(result.data);
    const from = (location.state as { from?: string } | null)?.from;
    navigate(result.data.deve_trocar_senha ? '/trocar-palavra-passe' : from ?? minhaArea(result.data.papel), { replace: true });
  };

  return { message, submit };
}

export function useCodeConfirmation() {
  const flow = useAuthFlow();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [info, setInfo] = useState('');

  const submit = async ({ code }: { code: string }) => {
    setMessage('');
    const result = await api.post<User>('/api/user/confirmation?type=RECOVER', {
      email_whatsapp: flow.login,
      hash_confirmation: code.trim() + flow.hashRest,
    });
    if (!result.ok) {
      setMessage(errorMessage(result.error));
      return;
    }
    flow.setCode(code.trim());
    navigate('/nova-palavra-passe');
  };

  const resend = async () => {
    setMessage('');
    setInfo('');
    const result = await api.post<CodeResponse>('/api/user/resend', { email_whatsapp: flow.login });
    if (result.ok) {
      flow.setHashRest(result.data.hash_confirmation);
      setInfo('Enviámos o código novamente.');
    } else {
      setMessage(errorMessage(result.error));
    }
  };

  return { flow, message, info, submit, resend };
}

export function useForgotPassword() {
  const start = useAuthFlow((s) => s.start);
  const navigate = useNavigate();
  const [message, setMessage] = useState('');

  const submit = async ({ email_whatsapp }: { email_whatsapp: string }) => {
    setMessage('');
    const result = await api.post<CodeResponse>('/api/user/recover', { email_whatsapp: email_whatsapp.trim() });
    if (!result.ok) {
      setMessage(errorMessage(result.error));
      return;
    }
    start({ login: result.data.email_whatsapp, hashRest: result.data.hash_confirmation, canal: result.data.canal });
    navigate('/confirmar-codigo');
  };

  return { message, submit };
}

export function useNewPassword() {
  const flow = useAuthFlow();
  const setUser = useAppInfo((s) => s.setUser);
  const navigate = useNavigate();
  const [message, setMessage] = useState('');

  const submit = async ({ password }: { password: string }) => {
    setMessage('');
    const result = await api.post<User>('/api/user/reset-password', {
      email_whatsapp: flow.login,
      hash_confirmation: flow.code + flow.hashRest,
      password,
    });
    if (!result.ok) {
      setMessage(errorMessage(result.error));
      return;
    }
    flow.reset();
    setUser(result.data);
    navigate(minhaArea(result.data.papel), { replace: true });
  };

  return { flow, message, submit };
}

export function useChangePassword(onDone: () => void) {
  const setUser = useAppInfo((s) => s.setUser);
  const [message, setMessage] = useState('');

  const submit = async (values: { password_atual: string; password: string }, helpers: FormikHelpers<{ password_atual: string; password: string; confirm: string }>) => {
    setMessage('');
    const result = await api.post<User>('/api/user/change-password', values);
    if (!result.ok) {
      helpers.setErrors(fieldErrors(result.error));
      setMessage(errorMessage(result.error));
      return;
    }
    setUser(result.data);
    onDone();
  };

  return { message, submit };
}
