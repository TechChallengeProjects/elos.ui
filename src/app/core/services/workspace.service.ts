import { Injectable, computed, signal } from '@angular/core';
import { ACTION_ITEMS, CONTINUOUS_HISTORY, FEEDBACK_ENTRIES, GOALS, LIVE_MEETING, TEAM_MEMBERS, USERS } from '../data/mock-data';
import { ActionItem } from '../models/action-item.model';
import { FeedbackEntry } from '../models/feedback.model';
import { NavItem } from '../models/nav-item.model';
import { UserRole } from '../models/role.model';

@Injectable({
  providedIn: 'root'
})
export class WorkspaceService {
  readonly role = signal<UserRole>('employee');
  readonly users = signal(USERS);
  readonly actionItems = signal<ActionItem[]>(ACTION_ITEMS);
  readonly goals = signal(GOALS);
  readonly feedbackEntries = signal(FEEDBACK_ENTRIES);
  readonly meeting = signal(LIVE_MEETING);
  readonly history = signal(CONTINUOUS_HISTORY);
  readonly teamMembers = signal(TEAM_MEMBERS);

  readonly activeUser = computed(() => this.users()[this.role()]);
  readonly activeGoals = computed(() => this.goals().slice(0, 3));
  readonly completionRate = computed(() => {
    const actions = this.actionItems();
    const completed = actions.filter((action) => action.done).length;
    return Math.round((completed / actions.length) * 100);
  });

  readonly navItems = computed<NavItem[]>(() => {
    const employeeItems: NavItem[] = [
      { id: 'dashboard', label: 'Visao Geral', route: '/dashboard', icon: 'grid' },
      { id: 'meetings', label: '1:1 ao Vivo', route: '/meetings/live', icon: 'meeting' },
      { id: 'goals', label: 'Metas & PDI', route: '/pdi-goals', icon: 'goal' },
      { id: 'feedback', label: 'Central de Feedbacks', route: '/feedback', icon: 'feedback' }
    ];

    const managerItems: NavItem[] = [
      { id: 'team', label: 'Meu Time', route: '/team', icon: 'team' },
      { id: 'meetings', label: '1:1 ao Vivo', route: '/meetings/live', icon: 'meeting' },
      { id: 'goals', label: 'Metas & PDI', route: '/pdi-goals', icon: 'goal' },
      { id: 'feedback', label: 'Feedbacks do Time', route: '/feedback', icon: 'feedback' }
    ];

    return this.role() === 'employee' ? employeeItems : managerItems;
  });

  readonly dashboardMetrics = computed(() => [
    { label: 'Metas ativas', value: `${this.activeGoals().length}` },
    { label: 'Action items concluidos', value: `${this.completionRate()}%` },
    { label: 'Feedbacks recentes', value: `${this.feedbackEntries().length}` }
  ]);

  readonly teamMetrics = computed(() => [
    { label: 'Presenca em 1:1', value: '80%' },
    { label: 'Metas ativas do time', value: '12' },
    { label: 'Feedbacks do ciclo', value: '18' },
    {
      label: 'Conclusao do PDI',
      value: `${Math.round(this.teamMembers().reduce((sum, member) => sum + member.pdiProgress, 0) / this.teamMembers().length)}%`
    }
  ]);

  setRole(role: UserRole): void {
    this.role.set(role);
  }

  toggleActionItem(actionId: string): void {
    this.actionItems.update((items) =>
      items.map((item) => (item.id === actionId ? { ...item, done: !item.done } : item))
    );
  }

  addActionItem(action: Omit<ActionItem, 'id' | 'done'>): void {
    this.actionItems.update((items) => [
      {
        id: `a-${items.length + 1}`,
        done: false,
        ...action
      },
      ...items
    ]);
  }

  addFeedbackEntry(entry: Omit<FeedbackEntry, 'id'>): void {
    this.feedbackEntries.update((entries) => [
      {
        id: `f-${entries.length + 1}`,
        ...entry
      },
      ...entries
    ]);
  }
}
