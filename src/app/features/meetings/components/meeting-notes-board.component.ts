import { ChangeDetectionStrategy, Component, effect, input, output, signal } from '@angular/core';
import { Meeting } from '../../../core/models/meeting.model';

@Component({
  selector:'app-meeting-notes-board', standalone:true,
  template:`
    <section class="surface-panel notes-panel">
      <div class="panel-header"><div><p class="eyebrow">Notas compartilhadas</p><h3 class="panel-title">Registro da conversa</h3></div></div>
      <label class="notes-label" for="meeting-notes">Anote os principais pontos e combinados da 1:1.</label>
      <textarea id="meeting-notes" [readonly]="readOnly()" [value]="draft()" (input)="draft.set($any($event.target).value)" maxlength="20000" placeholder="Como foi a conversa? Quais são os próximos passos?"></textarea>
      @if(!readOnly()){<button class="pill" type="button" [disabled]="busy() || !meeting().id" (click)="save.emit(draft())">{{ busy() ? 'Salvando...' : 'Salvar notas' }}</button>}
    </section>
  `,
  styles:[`.notes-panel{padding:22px;height:100%;display:flex;flex-direction:column;gap:16px}.notes-label{font-size:14px;color:var(--text-secondary)}textarea{width:100%;min-height:340px;flex:1;padding:16px;border:1px solid var(--border-soft);border-radius:8px;resize:vertical;line-height:1.7;background:white;color:var(--text-primary)}button{align-self:flex-start}`],
  changeDetection:ChangeDetectionStrategy.OnPush
})
export class MeetingNotesBoardComponent {
  readonly meeting = input.required<Meeting>();
  readonly busy = input(false);
  readonly readOnly = input(false);
  readonly save = output<string>();
  readonly draft = signal('');
  private loadedId = '';
  constructor() {
    effect(() => {
      const meeting = this.meeting();
      if (meeting.id !== this.loadedId) {
        this.loadedId = meeting.id;
        this.draft.set(meeting.sharedNotes.map(note => note.paragraphs.join('\n')).join('\n\n'));
      }
    });
  }
}
