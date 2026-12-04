import { signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { of } from 'rxjs';
import { PersonDto } from '../../../core/api/api.models';
import { ElosApiService } from '../../../core/api/elos-api.service';
import { WorkspaceService } from '../../../core/services/workspace.service';
import { PeoplePageComponent } from './people-page.component';

describe('Automatic nicknames',()=>{
  let page:PeoplePageComponent;
  let fixture:ComponentFixture<PeoplePageComponent>;
  let role=signal<'admin'|'manager'>('admin');
  let suggest:jasmine.Spy;
  let save:jasmine.Spy;
  beforeEach(()=>{
    role=signal<'admin'|'manager'>('admin');
    suggest=jasmine.createSpy().and.returnValue(of({username:'RodDuarte1'}));save=jasmine.createSpy().and.resolveTo(true);
    TestBed.configureTestingModule({imports:[PeoplePageComponent],providers:[
      {provide:ElosApiService,useValue:{suggestUsername:suggest}},
      {provide:WorkspaceService,useValue:{role,activeUser:signal({id:'admin-1'}),people:signal([]),busy:signal(false),saving:signal(false),savePerson:save}}
    ]});
    fixture=TestBed.createComponent(PeoplePageComponent);page=fixture.componentInstance;
  });
  it('fills a suggestion from the full name and requests atomic generation on save',fakeAsync(()=>{
    page.nameChanged('Rodrigo Duarte');tick(300);
    expect(suggest).toHaveBeenCalledWith('Rodrigo Duarte');expect(page.draft.username).toBe('RodDuarte1');
    void page.save();tick();expect(save).toHaveBeenCalledWith(null,jasmine.objectContaining({autoGenerateUsername:true,name:'Rodrigo Duarte'}));
  }));
  for(const profile of ['admin','manager'] as const){
    it(`shows the generated nickname in a disabled field for ${profile}`,fakeAsync(()=>{
      role.set(profile);fixture.detectChanges();
      page.nameChanged('Rodrigo Duarte');tick(300);fixture.detectChanges();
      const input:HTMLInputElement=fixture.nativeElement.querySelector('input[name="username"]');
      expect(input.disabled).toBeTrue();expect(input.value).toBe('RodDuarte1');
      suggest.and.returnValue(of({username:'RodSantos'}));page.nameChanged('Rodrigo Santos');tick(300);fixture.detectChanges();
      expect(input.disabled).toBeTrue();expect(input.value).toBe('RodSantos');
    }));
  }
  it('does not rename an existing account when its display name changes',fakeAsync(()=>{
    const person:PersonDto={id:'person-1',name:'Rodrigo Duarte',username:'existing-login',role:'manager',title:'Gerente',department:'Produto',managerId:null,avatarInitials:'RD',isActive:true,mustChangePassword:false};
    page.edit(person);page.nameChanged('Rodrigo Santos');tick(300);
    expect(page.draft.username).toBe('existing-login');expect(suggest).not.toHaveBeenCalled();
  }));
});
