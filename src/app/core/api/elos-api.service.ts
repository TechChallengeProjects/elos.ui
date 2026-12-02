import { HttpClient } from '@angular/common/http';
import { Injectable, InjectionToken, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ActionDto, ActionRequest, FeedbackDto, FeedbackRequest, GoalDto, GoalRequest, MeetingDto, MeetingRequest, PersonDto, PersonRequest, WorkspaceDto } from './api.models';

// Use a same-origin /api reverse proxy in production. Override this token if needed.
export const ELOS_API_URL = new InjectionToken<string>('ELOS_API_URL', { providedIn: 'root', factory: () => '/api' });

@Injectable({ providedIn: 'root' })
export class ElosApiService {
  private readonly http = inject(HttpClient);
  private readonly url = inject(ELOS_API_URL);

  workspace(memberId: string | null, meetingId: string | null = null): Promise<WorkspaceDto> {
    return firstValueFrom(this.http.get<WorkspaceDto>(`${this.url}/workspace`, { params: {...(memberId ? {memberId} : {}), ...(meetingId ? {meetingId} : {})} }));
  }
  createAction(request: ActionRequest) { return firstValueFrom(this.http.post<ActionDto>(`${this.url}/actions`, request)); }
  setActionStatus(id: string, done: boolean) { return firstValueFrom(this.http.patch<ActionDto>(`${this.url}/actions/${id}/status`, { done })); }
  createFeedback(request: FeedbackRequest) { return firstValueFrom(this.http.post<FeedbackDto>(`${this.url}/feedback`, request)); }
  createMeeting(request: MeetingRequest) { return firstValueFrom(this.http.post<MeetingDto>(`${this.url}/meetings`, request)); }
  setMeetingCompletion(id: string, completed: boolean, notes?: string) { return firstValueFrom(this.http.patch<MeetingDto>(`${this.url}/meetings/${id}/completion`, {completed, ...(notes === undefined ? {} : {notes})})); }
  saveNotes(id: string, content: string) { return firstValueFrom(this.http.put<MeetingDto>(`${this.url}/meetings/${id}/notes`, { content })); }
  addAgenda(id: string, label: string) { return firstValueFrom(this.http.post<MeetingDto>(`${this.url}/meetings/${id}/agenda`, { label })); }
  setAgendaStatus(id: string, agendaId: string, checked: boolean) { return firstValueFrom(this.http.patch<MeetingDto>(`${this.url}/meetings/${id}/agenda/${agendaId}`, { checked })); }
  savePerson(id: string | null, request: PersonRequest) {
    return firstValueFrom(id ? this.http.put<PersonDto>(`${this.url}/people/${id}`, request) : this.http.post<PersonDto>(`${this.url}/people`, request));
  }
  suggestUsername(name: string) { return this.http.get<{username:string}>(`${this.url}/people/username-suggestion`, {params:{name}}); }
  saveGoal(id: string | null, request: GoalRequest) {
    return firstValueFrom(id ? this.http.put<GoalDto>(`${this.url}/goals/${id}`, request) : this.http.post<GoalDto>(`${this.url}/goals`, request));
  }
  deleteGoal(id: string) { return firstValueFrom(this.http.delete<void>(`${this.url}/goals/${id}`)); }
  setPersonActive(id: string, isActive: boolean) { return firstValueFrom(this.http.patch<PersonDto>(    `${this.url}/people/${id}/status`, {isActive})); }
  resetPassword(id: string, temporaryPassword: string) { return firstValueFrom(this.http.post<void>(`${this.url}/people/${id}/reset-password`, {temporaryPassword})); }
  transferPerson(id: string, managerId: string) { return firstValueFrom(this.http.put<PersonDto>(`${this.url}/people/${id}/manager`, {managerId})); }
}
