import type { Palette } from '../themes/shared';
import { apiRequest, type Credentials } from './client';

/** The Admin page's custom theme palette (a copy of the current theme until saved). Admins only. */
export const fetchCustomPalette = (credentials: Credentials) =>
  apiRequest<Palette>('GET', '/admin/theme-custom', { credentials });

/** Saves the custom palette. It is only displayed on the Admin page, never applied to the site. */
export const saveCustomPalette = (credentials: Credentials, palette: Palette) =>
  apiRequest<Palette>('PUT', '/admin/theme-custom', { credentials, body: palette });
