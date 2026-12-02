import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = async route => {
  const auth = inject(AuthService);
  const router = inject(Router);
  await auth.restore();
  const user = auth.user();
  if (!user) return router.parseUrl('/login');
  if (user.mustChangePassword && route.routeConfig?.path !== 'change-password') return router.parseUrl('/change-password');
  const roles = route.data['roles'] as string[] | undefined;
  return !roles || roles.includes(user.role) ? true : router.parseUrl(auth.home());
};
export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthService); const router = inject(Router);
  await auth.restore();
  return !auth.user() ? true : router.parseUrl(auth.user()!.mustChangePassword ? '/change-password' : auth.home());
};
