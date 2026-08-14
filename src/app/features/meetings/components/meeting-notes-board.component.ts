import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Meeting } from '../../../core/models/meeting.model';

@Component({
  selector: 'app-meeting-notes-board',
  standalone: true,
  template: `
    <section class="surface-panel notes-panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">Notas compartilhadas</p>
          <h3 class="panel-title">Captura em tempo real</h3>
        </div>
        <span class="status-badge status-neutral">Salvo agora</span>
      </div>

      <div class="toolbar">
        <span>H2</span>
        <span>B</span>
        <span>I</span>
        <span>Lista</span>
        <span>123</span>
      </div>

      <div class="notes-content">
        @for (block of meeting().sharedNotes; track block.id) {
          <section class="note-block">
            <h4>{{ block.title }}</h4>
            @for (paragraph of block.paragraphs; track paragraph) {
              <p>{{ paragraph }}</p>
            }
          </section>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .notes-panel {
        padding: 22px;
        min-height: 100%;
      }

      .toolbar {
        display: flex;
        gap: 16px;
        padding: 14px 0;
        margin-top: 16px;
        color: var(--text-secondary);
        border-top: 1px solid var(--border-default);
        border-bottom: 1px solid var(--border-default);
      }

      .notes-content {
        display: grid;
        gap: 18px;
        padding-top: 18px;
      }

      .note-block h4,
      .note-block p {
        margin: 0;
      }

      .note-block {
        display: grid;
        gap: 10px;
      }

      .note-block p {
        color: var(--text-secondary);
        line-height: 1.7;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MeetingNotesBoardComponent {
  readonly meeting = input.required<Meeting>();
}
