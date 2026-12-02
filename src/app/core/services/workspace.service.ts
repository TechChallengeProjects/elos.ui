import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { ElosApiService } from '../api/elos-api.service';
import { ActionRequest, FeedbackRequest, GoalRequest, MeetingRequest, PersonDto, PersonRequest, WorkspaceDto } from '../api/api.models';
import { ActionItem } from '../models/action-item.model';
import { FeedbackEntry } from '../models/feedback.model';
import { Goal, GoalEvidence } from '../models/goal.model';
import { Meeting } from '../models/meeting.model';
import { NavItem } from '../models/nav-item.model';
import { UserRole } from '../models/role.model';
import { AuthService } from '../auth/auth.service';
import { TeamMember } from '../models/team-member.model';
import { User } from '../models/user.model';

function dateLabel(value: string): string {
  return new Intl.DateTimeFormat('pt-BR', {day:'2-digit', month:'short', year:'numeric'}).format(new Date(value.length === 10 ? `${value}T12:00:00` : value));
}
const EMPTY_USER: PersonDto = {id:'', name:'', role:'employee', title:'', department:'', avatarInitials:'',username:null,managerId:null,isActive:false,mustChangePassword:false};
const EMPTY_MEETING: Meeting = {id:'', title:'Nenhuma 1:1 agendada', counterpart:'', counterpartRole:'', dateLabel:'', timeLabel:'', agenda:[], sharedNotes:[]};


@Injectable({ providedIn: 'root' })
export class WorkspaceService {
  private readonly api = inject(ElosApiService);
  private readonly auth = inject(AuthService);
  private readonly snapshot = signal<WorkspaceDto | null>(null);
  private requestVersion = 0;
  readonly role = computed<UserRole>(() => this.auth.user()?.role ?? 'employee');
  readonly memberId = signal<string | null>(null);
  readonly selectedMeetingId = signal<string | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly loadError = signal('');
  readonly writeError = signal('');
  readonly notice = signal('');
  readonly ready = computed(() => this.snapshot() !== null);
  readonly busy = computed(() => this.loading() || this.saving() || !!this.loadError());
  readonly people = computed(() => this.snapshot()?.people ?? []);
  readonly users = computed<Record<UserRole, User>>(() => ({
    employee: this.people().find(p => p.id === this.snapshot()?.employeeId) ?? EMPTY_USER,
    manager: this.people().find(p => p.id === this.snapshot()?.managerId) ?? EMPTY_USER,
    admin: this.auth.user() ?? EMPTY_USER
  }));
  readonly activeUser = computed(() => this.auth.user() ?? EMPTY_USER);
  readonly selectedEmployeeId = computed(() => this.snapshot()?.selectedEmployeeId ?? '');
  readonly selectedEmployee = computed(() => this.people().find(p => p.id === this.selectedEmployeeId()));
  readonly actionItems = computed<ActionItem[]>(() => (this.snapshot()?.actionItems ?? []).map(a => ({
    ...a, ownerLabel: this.people().find(p => p.id === a.employeeId)?.name ?? '',
    dueDate: dateLabel(a.dueDate), linkedGoalId: a.linkedGoalId ?? undefined
  })));
  readonly goals = computed<Goal[]>(() => (this.snapshot()?.goals ?? []).map(g => ({
    ...g, dueDate: dateLabel(g.dueDate), linkedActions: this.actionItems().filter(a => a.linkedGoalId === g.id).map(a => a.id)
  })));
  readonly goalDetails = computed(() => this.snapshot()?.goals ?? []);
  readonly activeGoals = computed(() => this.goals().filter(g => g.progress < 100));
  readonly feedbackEntries = computed<FeedbackEntry[]>(() => (this.snapshot()?.feedbackEntries ?? []).map(f => {
    const author = this.people().find(p => p.id === f.authorId);
    const recipient = this.people().find(p => p.id === f.recipientId);
    return {...f, createdAt: dateLabel(f.createdAtUtc), author: author?.name ?? '', authorRole: author?.title ?? '', recipient: recipient?.name ?? '', recipientRole: recipient?.title ?? ''};
  }));
  readonly meetings = computed(() => this.snapshot()?.meetings ?? []);
  readonly meetingRows = computed(() => this.meetings().map(meeting => ({
    ...meeting,
    employeeName: this.people().find(p => p.id === meeting.employeeId)?.name ?? 'Colaborador',
    managerName: this.people().find(p => p.id === meeting.managerId)?.name ?? 'Gerente',
    dateLabel: dateLabel(meeting.startsAtUtc),
    timeLabel: new Intl.DateTimeFormat('pt-BR', {hour:'2-digit',minute:'2-digit'}).format(new Date(meeting.startsAtUtc))
  })));
  readonly rawMeeting = computed(() => {
    if (this.selectedMeetingId()) return this.meetings().find(m => m.id === this.selectedMeetingId()) ?? null;
    const pending = this.meetings().filter(m => m.employeeId === this.selectedEmployeeId() && !m.completedAtUtc);
    const upcoming = pending.filter(m => new Date(m.startsAtUtc).getTime() >= Date.now()).sort((a,b) => a.startsAtUtc.localeCompare(b.startsAtUtc));
    return upcoming[0] ?? pending[0] ?? null;
  });
  readonly meeting = computed<Meeting>(() => {
    const meeting = this.rawMeeting();
    if (!meeting) return EMPTY_MEETING;
    const counterpart = this.people().find(p => p.id === (this.role() === 'employee' ? meeting.managerId : meeting.employeeId));
    const start = new Date(meeting.startsAtUtc);
    const end = new Date(start.getTime() + meeting.durationMinutes * 60000);
    const time = (value: Date) => new Intl.DateTimeFormat('pt-BR', {hour:'2-digit', minute:'2-digit'}).format(value);
    return {...meeting, title:`1:1 com ${counterpart?.name ?? ''}`, counterpart:counterpart?.name ?? '', counterpartRole:counterpart?.title ?? '', dateLabel:dateLabel(meeting.startsAtUtc), timeLabel:`${time(start)} – ${time(end)}`};
  });
  readonly history = computed<GoalEvidence[]>(() => [
    ...(this.snapshot()?.history ?? []).map(e => ({...e, dateLabel:dateLabel(e.occurredOn)})),
    ...this.feedbackEntries().filter(f => f.recipientId === this.selectedEmployeeId()).map(f => ({id:`feedback-${f.id}`,title:`Feedback de ${f.author}`, type:'feedback' as const, dateLabel:f.createdAt, description:f.message}))
  ]);
  readonly teamMembers = computed<TeamMember[]>(() => (this.snapshot()?.teamMembers ?? []).map(member => {
    const person = this.people().find(p => p.id === member.personId)!;
    const current = member.lastMeetingUtc !== null && new Date(member.lastMeetingUtc).getTime() >= Date.now() - 14 * 86400000;
    return {id:person.id, name:person.name, title:person.title, area:person.department, avatarInitials:person.avatarInitials,
      pdiProgress:member.pdiProgress, lastOneOnOneLabel:member.lastMeetingUtc ? dateLabel(member.lastMeetingUtc) : 'Sem registros', oneOnOneStatus:current ? 'verde' : 'amarelo'};
  }));
  readonly completionRate = computed(() => {
    const actions = this.actionItems();
    return actions.length ? Math.round(100 * actions.filter(a => a.done).length / actions.length) : 0;
  });
  readonly navItems = computed<NavItem[]>(() => this.role() === 'admin' ? [{id:'people',label:'Administração',route:'/people',icon:'team'}] : [
    this.role() === 'employee'
      ? {id:'dashboard',label:'Visão Geral',route:'/dashboard',icon:'grid'}
      : {id:'team',label:'Meu Time',route:'/team',icon:'team'},
    {id:'meetings',label:'Reuniões 1:1',route:'/meetings/live',icon:'meeting'},
    {id:'goals',label:'Metas & PDI',route:'/pdi-goals',icon:'goal'},
    {id:'feedback',label:this.role() === 'employee' ? 'Central de Feedbacks' : 'Feedbacks do Time',route:'/feedback',icon:'feedback'},
    ...(this.role() === 'manager' ? [{id:'people',label:'Cadastro de pessoas',route:'/people',icon:'team'}] : [])
  ]);
  readonly teamMetrics = computed(() => {
    const stats = this.snapshot()?.teamStats;
    return [
      {label:'Presença em 1:1 (14 dias)',value:`${stats?.presenceRate ?? 0}%`},
      {label:'Metas ativas do time',value:`${stats?.activeGoals ?? 0}`},
      {label:'Feedbacks do time',value:`${stats?.feedbackCount ?? 0}`},
      {label:'Conclusão do PDI',value:`${stats?.pdiCompletion ?? 0}%`}
    ];
  });

  constructor() {
    effect(() => {
      const user = this.auth.user();
      const memberId = this.memberId();
      const meetingId = this.selectedMeetingId();
      if (!user || user.mustChangePassword) {
        this.requestVersion++; this.snapshot.set(null); this.memberId.set(null); this.selectedMeetingId.set(null); this.loading.set(false);
        return;
      }
      void this.load(this.role(), memberId, meetingId);
    });
  }

  selectMember(id: string | null): void { this.memberId.set(id); }
  selectMeeting(id: string | null): void { this.selectedMeetingId.set(id); }
  async reload(): Promise<void> { await this.load(this.role(), this.memberId(), this.selectedMeetingId()); }
  private async load(_role: UserRole, memberId: string | null, meetingId: string | null): Promise<void> {
    const version = ++this.requestVersion;
    this.loading.set(true);
    this.loadError.set('');
    try {
      const snapshot = await this.api.workspace(memberId, meetingId);
      if (version === this.requestVersion) this.snapshot.set(snapshot);
    } catch (error) {
      if (version === this.requestVersion) this.loadError.set(this.errorMessage(error));
    } finally { if (version === this.requestVersion) this.loading.set(false); }
  }
  private async write(operation: () => Promise<unknown>, notice: string): Promise<boolean> {
    if (this.busy()) return false;
    this.saving.set(true); this.writeError.set(''); this.notice.set('');
    try {
      await operation();
      this.notice.set(notice);
      await this.reload();
      return true;
    } catch (error) { this.writeError.set(this.errorMessage(error)); return false; }
    finally { this.saving.set(false); }
  }
  async toggleActionItem(id: string): Promise<void> {
    const action = this.actionItems().find(a => a.id === id);
    if (action) await this.write(() => this.api.setActionStatus(id, !action.done), 'Ação atualizada.');
  }
  addActionItem(request: ActionRequest) { return this.write(() => this.api.createAction(request), 'Ação criada.'); }
  addFeedbackEntry(request: FeedbackRequest) { return this.write(() => this.api.createFeedback(request), 'Feedback salvo.'); }
  async scheduleMeeting(request: MeetingRequest): Promise<string | null> {
    let id: string | null = null;
    const saved = await this.write(async () => { id = (await this.api.createMeeting(request)).id; }, 'Reunião agendada.');
    return saved ? id : null;
  }
  setMeetingCompletion(id: string, completed: boolean, notes?: string) {
    return this.write(() => this.api.setMeetingCompletion(id, completed, notes), completed ? '1:1 concluída.' : '1:1 reaberta.');
  }
  saveNotes(content: string) { return this.write(() => this.api.saveNotes(this.meeting().id, content), 'Notas salvas.'); }
  addAgenda(label: string) { return this.write(() => this.api.addAgenda(this.meeting().id, label), 'Pauta adicionada.'); }
  setAgendaStatus(agendaId: string, checked: boolean) { return this.write(() => this.api.setAgendaStatus(this.meeting().id, agendaId, checked), 'Pauta atualizada.'); }
  async savePerson(id: string | null, request: PersonRequest): Promise<boolean> {
    let username = '';
    const saved = await this.write(async () => { username = (await this.api.savePerson(id, request)).username ?? ''; }, 'Cadastro salvo.');
    if (saved) this.notice.set(`Conta salva. Username de acesso: ${username}.`);
    return saved;
  }
  saveGoal(id: string | null, request: GoalRequest) { return this.write(() => this.api.saveGoal(id, request), id ? 'Meta atualizada.' : 'Meta cadastrada e vinculada ao liderado.'); }
  deleteGoal(id: string) { return this.write(() => this.api.deleteGoal(id), 'Meta excluída. As ações foram mantidas.'); }
  setPersonActive(id: string, isActive: boolean) { return this.write(() => this.api.setPersonActive(id,isActive), isActive ? 'Conta ativada.' : 'Conta desativada.'); }
  resetPassword(id: string, temporaryPassword: string) { return this.write(() => this.api.resetPassword(id,temporaryPassword), 'Senha temporária redefinida.'); }
  transferPerson(id: string, managerId: string) { return this.write(() => this.api.transferPerson(id,managerId), 'Vínculo atualizado. O histórico foi preservado.'); }
  private errorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0 || error.status === 502 || error.status === 504) return 'Não foi possível conectar à API. Verifique se o backend está em execução e tente novamente.';
      return error.error?.detail ?? (Object.values(error.error?.errors ?? {}).flat().join(' ') || 'Não foi possível concluir a operação.');
    }
    return 'Não foi possível concluir a operação. Tente novamente.';
  }
}
