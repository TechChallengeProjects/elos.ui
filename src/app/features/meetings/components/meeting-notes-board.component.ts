import { ChangeDetectionStrategy, Component, effect, input, output, signal, untracked } from '@angular/core';

@Component({
  selector:'app-meeting-notes-board', standalone:true,
  template:`
    <section class="surface-panel notes-panel">
      <div><p class="eyebrow">{{participantRole()}}</p><h3 class="panel-title">Notas de {{authorName()}}</h3></div>
      <p class="muted">{{readOnly() ? 'Somente leitura' : 'Suas notas — visíveis para o outro participante após salvar.'}}</p>
      <label class="notes-label" [for]="'meeting-notes-'+authorId()">{{readOnly() ? 'Registro de '+authorName() : 'Anote os principais pontos e combinados da 1:1.'}}</label>
      <textarea [id]="'meeting-notes-'+authorId()" [readonly]="readOnly()" [disabled]="busy() && !readOnly()" [value]="draft()" (input)="draft.set($any($event.target).value)" maxlength="20000" [placeholder]="readOnly() ? 'Nenhuma nota salva por este participante.' : 'Como foi a conversa? Quais são os próximos passos?'"></textarea>
      <p class="muted">{{updatedAt() ? 'Última atualização: '+updatedLabel() : 'Nenhuma nota salva.'}}</p>
      @if(!readOnly()){<button class="pill" type="button" [disabled]="busy() || !meetingId()" (click)="save.emit(draft())">{{busy() ? 'Salvando...' : 'Salvar minhas notas'}}</button>}
    </section>
  `,
  styles:[`.notes-panel{padding:22px;height:100%;display:flex;flex-direction:column;gap:14px}.notes-label{font-size:14px;color:var(--text-secondary)}textarea{width:100%;min-height:280px;flex:1;padding:16px;border:1px solid var(--border-soft);border-radius:8px;resize:vertical;line-height:1.7;background:white;color:var(--text-primary)}textarea[readonly]{background:#f7f9fa}button{align-self:flex-start}`],
  changeDetection:ChangeDetectionStrategy.OnPush
})
export class MeetingNotesBoardComponent {
  readonly meetingId = input.required<string>();
  readonly authorId = input.required<string>();
  readonly authorName = input.required<string>();
  readonly participantRole = input.required<string>();
  readonly content = input('');
  readonly updatedAt = input<string | null>(null);
  readonly busy = input(false);
  readonly readOnly = input(false);
  readonly save = output<string>();
  readonly draft = signal('');
  private loadedKey = '';
  private savedContent = '';
  updatedLabel(): string { return new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'}).format(new Date(this.updatedAt()!)); }
  constructor() {
    effect(() => {
      const key = this.meetingId()+':'+this.authorId();
      const content = this.content();
      if (key !== this.loadedKey || this.readOnly() || untracked(this.draft) === this.savedContent) this.draft.set(content);
      this.loadedKey = key;
      this.savedContent = content;
    });
  }
}
