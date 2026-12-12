import type { DinnerMenu } from '../rsvp/menu';
import { apiRequest, type Credentials } from './client';

/** The dinner menu (the default until an admin saves one). Any signed-in guest. */
export const fetchMenu = (credentials: Credentials) => apiRequest<DinnerMenu>('GET', '/menu', { credentials });

/** Saves the dinner menu. Admins only. */
export const saveMenu = (credentials: Credentials, menu: DinnerMenu) =>
  apiRequest<DinnerMenu>('PUT', '/admin/menu', { credentials, body: menu });
