import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom, timeout } from 'rxjs';
import { PersonDto } from '../api/api.models';
import { ELOS_API_URL } from '../api/api-url';

@Injectable({providedIn:'root'})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = inject(ELOS_API_URL);
  readonly user = signal<PersonDto | null>(null);
  readonly busy = signal(false);
  readonly error = signal('');
  private restorePromise: Promise<void> | null = null;
  home(): string { return this.user()?.role === 'admin' ? '/people' : this.user()?.role === 'manager' ? '/team' : '/dashboard'; }
  restore(): Promise<void> {
    return this.restorePromise ??= firstValueFrom(this.http.get<PersonDto>(`${this.apiUrl}/auth/me`).pipe(timeout(10000)))
      .then(user => { this.user.set(user); }).catch(() => { this.user.set(null); });
  }
  expire(message = ''): void { this.user.set(null); this.error.set(message); void this.router.navigate(['/login']); }
  async login(username: string, password: string): Promise<void> {
    this.busy.set(true); this.error.set('');
    try {
      const user = await firstValueFrom(this.http.post<PersonDto>(`${this.apiUrl}/auth/login`,{username,password}));
      this.user.set(user);
      await this.router.navigate([user.mustChangePassword ? '/change-password' : this.home()]);
    } catch (error) { this.error.set(this.message(error)); }
    finally { this.busy.set(false); }
  }
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    this.busy.set(true); this.error.set('');
    try {
      const user = await firstValueFrom(this.http.post<PersonDto>(`${this.apiUrl}/auth/change-password`,{currentPassword,newPassword}));
      this.user.set(user);
      await this.router.navigate([this.home()]);
    } catch (error) { this.error.set(this.message(error)); }
    finally { this.busy.set(false); }
  }
  async logout(): Promise<void> {
    this.error.set('');
    try { await firstValueFrom(this.http.post(`${this.apiUrl}/auth/logout`,{})); this.expire(); }
    catch (error) { this.error.set(this.message(error)); }
  }
  private message(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 429) {
        const seconds = Number(error.headers.get('Retry-After'));
        const wait = Number.isFinite(seconds) && seconds > 0 ? ` Tente novamente em aproximadamente ${Math.ceil(seconds / 60)} minuto(s).` : '';
        return (error.error?.detail ?? 'Muitas tentativas. Aguarde antes de tentar novamente.') + wait;
      }
      return error.error?.detail ?? (error.status === 401 ? 'Username ou senha inválidos.' : 'Não foi possível acessar a API. Verifique a conexão e tente novamente.');
    }
    return 'Não foi possível concluir a operação.';
  }
}
