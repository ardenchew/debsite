import type { WelcomeLetter } from '../welcome/shared';
import { apiRequest, type Credentials } from './client';

/** The welcome letter (the placeholder until an admin saves one). Any signed-in guest. */
export const fetchWelcome = (credentials: Credentials) =>
  apiRequest<WelcomeLetter>('GET', '/welcome', { credentials });

/** Saves the welcome letter. Admins only. */
export const saveWelcome = (credentials: Credentials, letter: WelcomeLetter) =>
  apiRequest<WelcomeLetter>('PUT', '/admin/welcome', { credentials, body: letter });
