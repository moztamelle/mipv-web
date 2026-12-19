import type { User } from '@/model/user';
import storage from '@/utils/storage';

export const saveSession = (user: User): void => {
  const { token, ...profile } = user;
  if (token) storage.save('TOKEN', token);
  storage.save('USER', profile);
};

export const getToken = (): string | null => storage.getValueFor<string>('TOKEN');

export const getSessionUser = (): User | null => storage.getValueFor<User>('USER');

export const clearSession = (): void => {
  storage.deleteValueFor('TOKEN');
  storage.deleteValueFor('USER');
};
