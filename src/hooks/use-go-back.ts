import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/** Volta à página anterior do site; quem abriu a página directamente (sem anterior) vai para a lista indicada. */
export function useGoBack(fallback: string) {
  const navigate = useNavigate();
  return useCallback(() => {
    // idx: posição no histórico, guardada pelo react-router
    if ((window.history.state?.idx ?? 0) > 0) navigate(-1);
    else navigate(fallback, { replace: true });
  }, [navigate, fallback]);
}
