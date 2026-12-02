import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { GoalRequest } from '../../../core/api/api.models';
import { EvaluationLevel } from '../../../core/models/goal.model';
import { WorkspaceService } from '../../../core/services/workspace.service';
import { ContinuousHistoryListComponent } from '../components/continuous-history-list.component';
import { GoalAlignmentCardComponent } from '../components/goal-alignment-card.component';
@Component({
    selector: 'app-pdi-goals-page', standalone: true,
    imports: [FormsModule, RouterLink, GoalAlignmentCardComponent, ContinuousHistoryListComponent],
    templateUrl: './pdi-goals-page.component.html',
    styles: [`
    .goals-toolbar,.goal-actions{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
    .goals-toolbar,.goal-editor{padding:24px}.goals-toolbar label{display:grid;gap:6px;min-width:240px;font-size:14px}
    .goals-toolbar select{min-height:42px;padding:10px 12px;border:1px solid var(--border-soft);border-radius:7px;background:white;color:var(--text-primary)}
    .goal-editor>p{margin-top:8px}.goal-editor textarea{width:100%;padding:12px;border:1px solid var(--border-soft);border-radius:7px;min-height:90px;resize:vertical;font:inherit}
    .goal-owner{padding:12px 16px;background:#edf5f2;color:#24645f;border-radius:7px;margin-top:16px;font-size:14px}
    .goal-actions{justify-content:flex-end;margin-top:10px}.goal-empty{display:grid;justify-items:center;gap:14px;padding:40px 24px;text-align:center}
    .goal-entry{min-width:0}.goal-actions p{margin-right:auto;font-size:14px;color:var(--text-secondary)}
    @media(max-width:600px){.goals-toolbar label{min-width:0;width:100%}}
  `], changeDetection: ChangeDetectionStrategy.OnPush
})
export class PdiGoalsPageComponent {
    readonly workspace = inject(WorkspaceService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly params = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
    private readonly editor = viewChild<ElementRef<HTMLElement>>('goalEditor');
    readonly editorOpen = signal(false);
    readonly editingId = signal<string | null>(null);
    readonly deletingId = signal<string | null>(null);
    readonly members = computed(() => this.workspace.people().filter(p => p.role === 'employee' && p.managerId === this.workspace.activeUser().id));
    readonly canCreate = computed(() => !!this.workspace.selectedEmployee()?.isActive);
    readonly overallProgress = computed(() => this.workspace.goals().length ? Math.round(this.workspace.goals().reduce((sum, g) => sum + g.progress, 0) / this.workspace.goals().length) : 0);
    readonly evaluations: EvaluationLevel[] = ['Abaixo do esperado', 'Atende expectativas', 'Acima do esperado', 'Excede expectativas'];
    draft: GoalRequest = this.empty();
    constructor() {
        effect(() => { this.editor()?.nativeElement.focus(); });
        effect(() => {
            if (this.params().get('create') === '1' && !this.workspace.busy() && this.canCreate())
                untracked(() => {
                    this.newGoal();
                    void this.router.navigate([], { relativeTo: this.route, queryParams: { create: null }, queryParamsHandling: 'merge' });
                });
        });
    }
    private empty(): GoalRequest { return { employeeId: this.workspace.selectedEmployeeId(), title: '', category: 'Desenvolvimento', progress: 0, summary: '', dueDate: '', employeeEvaluation: 'Atende expectativas', managerEvaluation: 'Atende expectativas' }; }
    newGoal(): void { if (!this.canCreate())
        return; this.draft = this.empty(); this.editingId.set(null); this.deletingId.set(null); this.editorOpen.set(true); }
    editGoal(id: string): void { const goal = this.workspace.goalDetails().find(g => g.id === id); if (!goal)
        return; const { id: _, ...request } = goal; this.draft = { ...request }; this.editingId.set(id); this.deletingId.set(null); this.editorOpen.set(true); }
    cancel(): void { this.editorOpen.set(false); this.editingId.set(null); }
    selectMember(memberId: string): void { this.cancel(); this.deletingId.set(null); this.workspace.notice.set(''); this.workspace.writeError.set(''); void this.router.navigate([], { relativeTo: this.route, queryParams: { memberId }, queryParamsHandling: 'merge' }); }
    async save(): Promise<void> { if (await this.workspace.saveGoal(this.editingId(), { ...this.draft, progress: Number(this.draft.progress) }))
        this.cancel(); }
    async remove(id: string): Promise<void> { if (await this.workspace.deleteGoal(id)) {
        this.deletingId.set(null);
        if (this.editingId() === id)
            this.cancel();
    } }
    linkedActions(goalId: string) { return this.workspace.actionItems().filter(item => item.linkedGoalId === goalId); }
}
