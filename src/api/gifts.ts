import type { GiftsInfo } from '../gifts/shared';
import { apiRequest, type Credentials } from './client';

/** The Gifts section's note and registry link (defaults until an admin saves them). Any signed-in guest. */
export const fetchGifts = (credentials: Credentials) => apiRequest<GiftsInfo>('GET', '/gifts', { credentials });

/** Saves the Gifts section. Admins only. */
export const saveGifts = (credentials: Credentials, gifts: GiftsInfo) =>
  apiRequest<GiftsInfo>('PUT', '/admin/gifts', { credentials, body: gifts });
