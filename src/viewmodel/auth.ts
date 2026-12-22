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
          ? 'Não encontrámos nenhuma conta com este número ou email. Pode criar uma em “Criar conta”.'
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
  const setUser = useAppInfo((s) => s.setUser);
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [info, setInfo] = useState('');

  const submit = async ({ code }: { code: string }) => {
    setMessage('');
    const result = await api.post<User>(`/api/user/confirmation?type=${flow.tipo}`, {
      email_whatsapp: flow.login,
      hash_confirmation: code.trim() + flow.hashRest,
    });
    if (!result.ok) {
      setMessage(errorMessage(result.error));
      return;
    }
    if (flow.tipo === 'RECOVER') {
      flow.setCode(code.trim());
      navigate('/nova-palavra-passe');
      return;
    }
    // Conta nova confirmada: entra logo e vai ao perfil, onde vê o que falta preencher
    const login = await api.post<User>('/api/user/authentication', { email_whatsapp: flow.login, password: flow.password });
    if (!login.ok) {
      flow.reset();
      navigate('/entrar', { replace: true, state: { message: 'A sua conta está confirmada. Entre com o seu número ou email e a palavra-passe.' } });
      return;
    }
    // Com a sessão guardada, a guarda das páginas de login leva ao destino (o perfil limpa o fluxo)
    flow.setDestino('/perfil?bem-vindo=1');
    setUser(login.data);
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
    start({ tipo: 'RECOVER', login: result.data.email_whatsapp, hashRest: result.data.hash_confirmation, canal: result.data.canal });
    navigate('/confirmar-codigo');
  };

  return { message, submit };
}

/** Registo no site: os mesmos dados essenciais que na app. O resto completa-se depois, no perfil. */
export function useSignup() {
  const start = useAuthFlow((s) => s.start);
  const navigate = useNavigate();
  const [message, setMessage] = useState('');

  const submit = async (values: Record<string, unknown> & { email_whatsapp: string; password: string }, helpers: FormikHelpers<any>) => {
    setMessage('');
    const body = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v === '' ? null : v]));
    const result = await api.post<CodeResponse>('/api/user/signup', { ...body, email_whatsapp: values.email_whatsapp.trim(), password: values.password.trim() });
    if (!result.ok) {
      helpers.setErrors(fieldErrors(result.error));
      setMessage(errorMessage(result.error));
      return;
    }
    start({ tipo: 'CREATION', login: result.data.email_whatsapp, hashRest: result.data.hash_confirmation, canal: result.data.canal, password: values.password.trim() });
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
