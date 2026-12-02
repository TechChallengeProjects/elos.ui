import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { WorkspaceService } from './workspace.service';
import { PersonDto, WorkspaceDto } from '../api/api.models';
import { signal } from '@angular/core';
import { AuthService } from '../auth/auth.service';

function snapshot(): WorkspaceDto {
  return {
    employeeId:'u-jordan',managerId:'u-sam',selectedEmployeeId:'u-jordan',
    people:[
      {id:'u-jordan',name:'Jordan',role:'employee',title:'Designer',department:'Produto',avatarInitials:'JA',managerId:'u-sam',username:'jordan',isActive:true,mustChangePassword:false},
      {id:'u-sam',name:'Sam',role:'manager',title:'Gestor',department:'Produto',avatarInitials:'SR',managerId:null,username:'sam',isActive:true,mustChangePassword:false}
    ],goals:[],actionItems:[],feedbackEntries:[],meetings:[],history:[],teamMembers:[],
    teamStats:{presenceRate:0,activeGoals:0,feedbackCount:0,pdiCompletion:0}
  };
}

describe('WorkspaceService HTTP integration', () => {
  let service: WorkspaceService;
  let http: HttpTestingController;
  let user = signal<PersonDto | null>(null);
  beforeEach(() => {
    user = signal<PersonDto | null>(snapshot().people[0]);
    TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting(),{provide:AuthService,useValue:{user}}]});
    service = TestBed.inject(WorkspaceService);
    http = TestBed.inject(HttpTestingController);
    TestBed.flushEffects();
  });
  afterEach(() => http.verify());

  it('shows a connection error without falling back to mock data', fakeAsync(() => {
    http.expectOne(r => r.url === '/api/workspace').flush({}, {status:502,statusText:'Bad Gateway'});
    tick();
    expect(service.ready()).toBeFalse();
    expect(service.goals()).toEqual([]);
    expect(service.loadError()).toContain('backend');
    expect(service.loading()).toBeFalse();
  }));

  it('clears the previous account data on logout', fakeAsync(() => {
    http.expectOne(r => r.url === '/api/workspace').flush(snapshot()); tick();
    expect(service.ready()).toBeTrue();
    user.set(null); TestBed.flushEffects(); tick();
    expect(service.ready()).toBeFalse(); expect(service.people()).toEqual([]);
  }));

  it('ignores a stale context response when a newer request has completed', fakeAsync(() => {
    const initial = http.expectOne(r => r.url === '/api/workspace');
    user.set(snapshot().people[1]);
    TestBed.flushEffects();
    const latest = {...snapshot(),selectedEmployeeId:'tm-2'};
    http.expectOne(r => r.url === '/api/workspace').flush(latest);
    tick();
    initial.flush(snapshot());
    tick();
    expect(service.selectedEmployeeId()).toBe('tm-2');
  }));

  it('reports a failed write and keeps the loaded state unchanged', fakeAsync(() => {
    http.expectOne(r => r.url === '/api/workspace').flush(snapshot());
    tick();
    let saved: boolean | undefined;
    void service.addFeedbackEntry({authorId:'u-sam',recipientId:'u-jordan',category:'elogio',message:'Uma mensagem de teste válida.'}).then(result => saved = result);
    http.expectOne('/api/feedback').flush({detail:'Mensagem rejeitada.'},{status:400,statusText:'Bad Request'});
    tick();
    expect(saved).toBeFalse();
    expect(service.writeError()).toBe('Mensagem rejeitada.');
    expect(service.feedbackEntries()).toEqual([]);
    expect(service.saving()).toBeFalse();
  }));

  it('uses explicit completion status and refreshes only after the server saves', fakeAsync(() => {
    const data = snapshot();
    data.actionItems = [{id:'a-1',employeeId:'u-jordan',title:'Ação',dueDate:'2027-01-01',done:false,linkedGoalId:null}];
    http.expectOne(r => r.url === '/api/workspace').flush(data);
    tick();
    void service.toggleActionItem('a-1');
    const patch = http.expectOne('/api/actions/a-1/status');
    expect(patch.request.body).toEqual({done:true});
    expect(service.completionRate()).toBe(0);
    patch.flush({...data.actionItems[0],done:true});
    tick();
    const persisted = {...data,actionItems:[{...data.actionItems[0],done:true}]};
    http.expectOne(r => r.url === '/api/workspace').flush(persisted);
    tick();
    expect(service.completionRate()).toBe(100);
    expect(service.saving()).toBeFalse();
  }));

  it('opens the requested meeting and never falls back to another meeting for a missing id', fakeAsync(() => {
    const data=snapshot();
    data.meetings=[
      {id:'m-old',employeeId:'u-jordan',managerId:'u-sam',startsAtUtc:'2020-01-01T12:00:00Z',durationMinutes:30,completedAtUtc:null,managerNotes:"",employeeNotes:"",managerNotesUpdatedAtUtc:null,employeeNotesUpdatedAtUtc:null,agenda:[],sharedNotes:[]},
      {id:'m-next',employeeId:'u-jordan',managerId:'u-sam',startsAtUtc:'2030-01-01T12:00:00Z',durationMinutes:30,completedAtUtc:null,managerNotes:"",employeeNotes:"",managerNotesUpdatedAtUtc:null,employeeNotesUpdatedAtUtc:null,agenda:[],sharedNotes:[]}
    ];
    http.expectOne(r=>r.url==='/api/workspace').flush(data);tick();
    expect(service.rawMeeting()?.id).toBe('m-next');
    service.selectMeeting('m-old');TestBed.flushEffects();
    const request=http.expectOne(r=>r.url==='/api/workspace');
    expect(request.request.params.get('meetingId')).toBe('m-old');request.flush(data);tick();
    expect(service.rawMeeting()?.id).toBe('m-old');
    service.selectMeeting('missing');TestBed.flushEffects();
    http.expectOne(r=>r.url==='/api/workspace').flush({}, {status:404,statusText:'Not Found'});tick();
    expect(service.rawMeeting()).toBeNull();
  }));

  it('sends completion and the current notes together and reloads the saved status', fakeAsync(() => {
    const data=snapshot();
    data.meetings=[{id:'m-1',employeeId:'u-jordan',managerId:'u-sam',startsAtUtc:'2020-01-01T12:00:00Z',durationMinutes:30,completedAtUtc:null,managerNotes:"",employeeNotes:"",managerNotesUpdatedAtUtc:null,employeeNotesUpdatedAtUtc:null,agenda:[],sharedNotes:[]}];
    http.expectOne(r=>r.url==='/api/workspace').flush(data);tick();
    void service.setMeetingCompletion('m-1',true,'Combinados da conversa');
    const request=http.expectOne('/api/meetings/m-1/completion');
    expect(request.request.body).toEqual({completed:true,notes:'Combinados da conversa'});
    request.flush({...data.meetings[0],completedAtUtc:'2026-12-02T12:00:00Z'});tick();
    data.meetings[0].completedAtUtc='2026-12-02T12:00:00Z';
    http.expectOne(r=>r.url==='/api/workspace').flush(data);tick();
    expect(service.meetings()[0].completedAtUtc).toBeTruthy();
    expect(service.rawMeeting()).toBeNull();
  }));

});
