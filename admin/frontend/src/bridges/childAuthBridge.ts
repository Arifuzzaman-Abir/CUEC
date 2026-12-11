import { useAuth as useBaseAuth } from '../context/AuthContext.tsx';

export function useAuth() {
  const ctx = useBaseAuth();
  const user = ctx.user;

  return {
    ...ctx,
    isEventController:
      user?.role === 'administrator' ||
      (user?.role === 'controller' && user?.clubAffiliation !== 'computer_club'),
    isEventManager:
      user?.role === 'administrator' ||
      (user?.role === 'controller' && user?.clubAffiliation !== 'computer_club'),
    isCuccController:
      user?.role === 'administrator' ||
      (user?.role === 'controller' && user?.clubAffiliation === 'computer_club')
  };
}
