import { InjectionToken } from '@angular/core';
import { environment } from '../../../environments/environment';

export const ELOS_API_URL = new InjectionToken<string>('ELOS_API_URL', {
  providedIn: 'root',
  factory: () => environment.apiBaseUrl.replace(/\/+$/, '')
});
