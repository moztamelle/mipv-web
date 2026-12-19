import ConfirmHost from '@/components/ConfirmHost';
import AppRoutes from '@/routes';
import { useAppInfo } from '@/zustand/app-info';
import { useEffect } from 'react';

export default function App() {
  const refreshProfile = useAppInfo((s) => s.refreshProfile);

  // Com sessão guardada, actualiza o perfil (papel, serviço validado) ao abrir o site
  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  return (
    <>
      <AppRoutes />
      <ConfirmHost />
    </>
  );
}
