import { HttpBackend, HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('/api/')) return next(request);
  const auth = inject(AuthService);
  const raw = new HttpClient(inject(HttpBackend));
  const secured = request.clone({withCredentials:true});
  const response = ['GET','HEAD','OPTIONS'].includes(request.method) ? next(secured) :
    raw.get<{token:string}>('/api/auth/csrf',{withCredentials:true}).pipe(
      switchMap(csrf => next(secured.clone({setHeaders:{'X-CSRF-TOKEN':csrf.token}}))));
  return response.pipe(catchError((error: unknown) => {
    if (error instanceof HttpErrorResponse && error.status === 401 && !request.url.endsWith('/login') && !request.url.endsWith('/me')) auth.expire();
    return throwError(() => error);
  }));
};
