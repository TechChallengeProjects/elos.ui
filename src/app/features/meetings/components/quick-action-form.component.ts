import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActionItem } from '../../../core/models/action-item.model';
import { Goal } from '../../../core/models/goal.model';

export interface ActionDraft { title: string; dueDate: string; linkedGoalId: string | null; }

@Component({
  selector: 'app-quick-action-form', standalone: true, imports: [FormsModule],
  template: `
    <section class="surface-panel side-panel">
      <div class="panel-header"><div><p class="eyebrow">Ações durante a 1:1</p><h3 class="panel-title">Criar ação</h3></div></div>
      <form class="form-stack" (ngSubmit)="submit()">
        <label class="field"><span>Tarefa</span><input name="title" required maxlength="200" [(ngModel)]="title" placeholder="O que precisa ser feito?" /></label>
        <label class="field"><span>Responsável</span><input [value]="ownerLabel()" readonly /></label>
        <label class="field"><span>Prazo</span><input name="dueDate" type="date" required [(ngModel)]="dueDate" /></label>
        <label class="field"><span>Meta vinculada</span><select name="goal" [(ngModel)]="goalId"><option value="">Sem vínculo</option>@for (goal of goals(); track goal.id) { <option [value]="goal.id">{{ goal.title }}</option> }</select></label>
        <button type="submit" class="pill" [disabled]="busy() || !title.trim() || !dueDate">{{ busy() ? 'Salvando...' : 'Criar ação' }}</button>
      </form>
      <div class="captured-list"><p class="eyebrow">Últimos registros</p>@for (item of items(); track item.id) { <article class="surface-card captured-card"><strong>{{ item.title }}</strong><p class="muted">{{ item.ownerLabel }} · {{ item.dueDate }}</p></article> } @empty { <p class="muted">Nenhuma ação registrada.</p> }</div>
    </section>
  `,
  styles: [`
    .side-panel { padding:22px; height:100%; }
    .form-stack,.captured-list { display:grid;gap:14px;margin-top:18px; }
    .field { display:grid;gap:6px;color:var(--text-secondary);font-size:14px; }
    input,select { width:100%;min-height:42px;padding:10px 12px;border-radius:7px;border:1px solid var(--border-soft);background:white;color:var(--text-primary); }
    input[readonly] { background:#f6f8f9; }
    .captured-card { padding:14px; }
  `], changeDetection: ChangeDetectionStrategy.OnPush
})
export class QuickActionFormComponent {
  readonly items = input.required<ActionItem[]>();
  readonly goals = input.required<Goal[]>();
  readonly ownerLabel = input.required<string>();
  readonly busy = input(false);
  readonly createAction = output<ActionDraft>();
  title = '';
  dueDate = '';
  goalId = '';
  submit(): void {
    if (!this.busy() && this.title.trim() && this.dueDate) this.createAction.emit({title:this.title.trim(),dueDate:this.dueDate,linkedGoalId:this.goalId || null});
  }
}
