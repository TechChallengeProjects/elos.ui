import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector:'app-password-page',standalone:true,imports:[FormsModule],
  template:`<main class="auth-page"><section class="surface-panel auth-card"><div class="auth-brand">elos<span>•</span></div><h1>Alterar senha</h1>
    <p class="muted">{{auth.user()?.mustChangePassword ? 'Antes de continuar, substitua sua senha temporária.' : 'Escolha uma nova senha para sua conta.'}}</p>
    @if(auth.error()){<p role="alert" class="api-error">{{auth.error()}}</p>}
    <form #form="ngForm" (ngSubmit)="submit()">
      <label>Senha atual<input name="current" type="password" required maxlength="128" [(ngModel)]="current" autocomplete="current-password" /></label>
      <label>Nova senha<input name="next" type="password" required minlength="5" maxlength="128" [(ngModel)]="next" autocomplete="new-password" /></label>
      <label>Confirmar nova senha<input name="confirmation" type="password" required [(ngModel)]="confirmation" maxlength="128" autocomplete="new-password" /></label>
      <p class="muted">Use entre 5 e 128 caracteres.</p>
      @if(confirmation && next !== confirmation){<p role="alert">As senhas não coincidem.</p>}
      <button class="pill" type="submit" [disabled]="form.invalid || next !== confirmation || auth.busy()">{{auth.busy() ? 'Salvando...' : 'Salvar nova senha'}}</button>
    </form><button type="button" class="outline-pill" (click)="auth.logout()">Sair</button>
  </section></main>`,changeDetection:ChangeDetectionStrategy.OnPush
})
export class PasswordPageComponent {
  readonly auth=inject(AuthService);current='';next='';confirmation='';
  async submit():Promise<void>{if(this.next===this.confirmation){await this.auth.changePassword(this.current,this.next);this.current='';this.next='';this.confirmation='';}}
}
