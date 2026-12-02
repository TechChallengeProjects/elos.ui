import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth/auth.service';
import { AppShellComponent } from './shared/layout/app-shell/app-shell.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AppShellComponent, RouterOutlet],
  template: '@if(auth.user() && !auth.user()!.mustChangePassword){<app-shell />} @else {<router-outlet />}',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent { readonly auth = inject(AuthService); }
