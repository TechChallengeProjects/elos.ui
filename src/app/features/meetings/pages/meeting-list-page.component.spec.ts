import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { WorkspaceService } from '../../../core/services/workspace.service';
import { MeetingListPageComponent } from './meeting-list-page.component';

describe('Meeting list navigation', () => {
  let query: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let workspace: any;
  let navigate: jasmine.Spy;
  beforeEach(() => {
    query = new BehaviorSubject(convertToParamMap({}));
    navigate = jasmine.createSpy('navigate').and.resolveTo(true);
    workspace = {
      role: signal('manager'), activeUser: signal({id:'manager'}), busy: signal(false), saving: signal(false),
      people: signal([{id:'employee',name:'Pessoa',role:'employee',managerId:'manager',isActive:true}]),
      memberId: signal(null), selectedEmployeeId: signal('employee'), writeError: signal(''),
      meetingRows: signal([
        {id:'old',employeeId:'employee',employeeName:'Pessoa',managerName:'Gerente',startsAtUtc:'2020-01-01T12:00:00Z',completedAtUtc:null,dateLabel:'01/01/2020',timeLabel:'09:00',durationMinutes:30},
        {id:'next',employeeId:'other',employeeName:'Outra pessoa',managerName:'Gerente',startsAtUtc:'2030-01-01T12:00:00Z',completedAtUtc:null,dateLabel:'01/01/2030',timeLabel:'09:00',durationMinutes:30},
        {id:'done',employeeId:'employee',employeeName:'Pessoa',managerName:'Gerente',startsAtUtc:'2020-02-01T12:00:00Z',completedAtUtc:'2020-02-01T13:00:00Z',dateLabel:'01/02/2020',timeLabel:'09:00',durationMinutes:30}
      ]), scheduleMeeting:jasmine.createSpy().and.resolveTo('created-id')
    };
    TestBed.configureTestingModule({imports:[MeetingListPageComponent],providers:[provideRouter([]),
      {provide:WorkspaceService,useValue:workspace},
      {provide:ActivatedRoute,useValue:{queryParamMap:query,snapshot:{queryParamMap:query.value}}}
    ]});
  });
  it('lists every pending meeting, including past dates and different employees, with an exact detail link', () => {
    const fixture=TestBed.createComponent(MeetingListPageComponent); fixture.detectChanges();
    expect(fixture.componentInstance.visibleMeetings().map(m=>m.id)).toEqual(['old','next']);
    const links=Array.from(fixture.nativeElement.querySelectorAll('tbody a')) as HTMLAnchorElement[];
    expect(links.map(link=>link.getAttribute('href'))).toEqual(['/meetings/live/old','/meetings/live/next']);
    expect(fixture.nativeElement.textContent).toContain('Atrasada');
    query.next(convertToParamMap({tab:'completed'})); fixture.detectChanges();
    expect(fixture.componentInstance.visibleMeetings().map(m=>m.id)).toEqual(['done']);
    expect(fixture.nativeElement.querySelector('tbody a').textContent).toContain('Ver registro');
  });
  it('applies only an explicit employee filter', () => {
    const page=TestBed.createComponent(MeetingListPageComponent).componentInstance;
    workspace.memberId.set('employee');
    expect(page.pendingMeetings().map(m=>m.id)).toEqual(['old']);
  });
  it('opens the meeting returned by scheduling', async () => {
    TestBed.overrideProvider(Router,{useValue:{navigate}});
    const page=TestBed.createComponent(MeetingListPageComponent).componentInstance;
    page.startsAt='2030-05-01T10:00';
    await page.schedule();
    expect(workspace.scheduleMeeting).toHaveBeenCalledWith(jasmine.objectContaining({employeeId:'employee',managerId:'manager'}));
    expect(navigate).toHaveBeenCalledWith(['/meetings/live','created-id']);
  });
});
