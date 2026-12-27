import { api } from './api';
export const adminToken = {
  get: () => sessionStorage.getItem('adminToken') ?? '',
  set: (t: string) => sessionStorage.setItem('adminToken', t),
  clear: () => sessionStorage.removeItem('adminToken'),
};
export function adminApi<T>(url: string, init: RequestInit = {}): Promise<T> {
  return api<T>(url, { ...init, headers: { 'Content-Type': 'application/json', 'x-admin-token': adminToken.get() } });
}
