import { HttpBackend, HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { ELOS_API_URL } from '../api/api-url';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const apiUrl = inject(ELOS_API_URL);
  const requestPath = request.url.split(/[?#]/)[0];
  if (requestPath !== apiUrl && !requestPath.startsWith(`${apiUrl}/`)) return next(request);
  const auth = inject(AuthService);
  const raw = new HttpClient(inject(HttpBackend));
  const secured = request.clone({withCredentials:true});
  const response = ['GET','HEAD','OPTIONS'].includes(request.method) ? next(secured) :
    raw.get<{token:string}>(`${apiUrl}/auth/csrf`,{withCredentials:true}).pipe(
      switchMap(csrf => next(secured.clone({setHeaders:{'X-CSRF-TOKEN':csrf.token}}))));
  return response.pipe(catchError((error: unknown) => {
    if (error instanceof HttpErrorResponse && error.status === 401 && requestPath !== `${apiUrl}/auth/login` &&
      (requestPath !== `${apiUrl}/auth/me` || auth.user() !== null)) auth.expire('Sua sessão expirou. Entre novamente.');
    return throwError(() => error);
  }));
};
