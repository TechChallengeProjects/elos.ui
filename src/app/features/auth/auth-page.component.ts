import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector:'app-auth-page',standalone:true,imports:[FormsModule],
  template:`<main class="auth-page"><section class="surface-panel auth-card"><div class="auth-brand">elos<span>•</span></div>
    <p class="eyebrow">PESSOAS EM DESENVOLVIMENTO</p><h1>Bem-vindo ao ELOS</h1><p class="muted">Entre com seu username e senha para continuar.</p>
    @if(auth.error()){<p role="alert" class="api-error">{{auth.error()}}</p>}
    <form #form="ngForm" (ngSubmit)="auth.login(username,password)">
      <label>Username<input name="username" [(ngModel)]="username" required maxlength="64" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Ex.: RodDuarte" /></label>
      <label>Senha<input name="password" [(ngModel)]="password" type="password" required maxlength="128" autocomplete="current-password" /></label>
      <button class="pill" type="submit" [disabled]="form.invalid || auth.busy()">{{auth.busy() ? 'Entrando...' : 'Entrar'}}</button>
    </form><p class="auth-help">Precisa de acesso? Procure o administrador ou seu gestor.</p>
  </section></main>`,
  changeDetection:ChangeDetectionStrategy.OnPush
})
export class AuthPageComponent { readonly auth = inject(AuthService); username=''; password=''; }
