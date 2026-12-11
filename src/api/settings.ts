import { apiRequest, type Credentials } from './client';

/** The shared guest password (null until an admin sets one). Admins only. */
export const fetchGuestPassword = (credentials: Credentials) =>
  apiRequest<{ password: string | null }>('GET', '/admin/guest-password', { credentials });

/** Changes the shared guest password; guests signed in with the old one must sign in again. */
export const saveGuestPassword = (credentials: Credentials, password: string) =>
  apiRequest<{ password: string }>('PUT', '/admin/guest-password', { credentials, body: { password } });

/** Changes the admin password; admins signed in with the old one must sign in again. */
export const saveAdminPassword = (credentials: Credentials, password: string) =>
  apiRequest<{ saved: true }>('PUT', '/admin/admin-password', { credentials, body: { password } });
