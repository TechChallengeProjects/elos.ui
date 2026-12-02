import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { GoalDto } from '../../../core/api/api.models';
import { WorkspaceService } from '../../../core/services/workspace.service';
import { PdiGoalsPageComponent } from './pdi-goals-page.component';

describe('Goals registration flow',()=>{
  let fixture:ComponentFixture<PdiGoalsPageComponent>;
  let page:PdiGoalsPageComponent;
  const employee={id:'employee-1',name:'Rodrigo Duarte',role:'employee',managerId:'manager-1',isActive:true};
  const goal:GoalDto={id:'goal-1',employeeId:'employee-1',title:'Meta existente',category:'Desenvolvimento',progress:20,summary:'Resultado esperado',dueDate:'2027-05-31',employeeEvaluation:'Atende expectativas',managerEvaluation:'Atende expectativas'};
  let workspace:Record<string,any>;
  beforeEach(()=>{
    workspace={role:signal('manager'),busy:signal(false),saving:signal(false),notice:signal(''),writeError:signal(''),selectedEmployee:signal(employee),selectedEmployeeId:signal(employee.id),activeUser:signal({id:'manager-1'}),people:signal([employee]),goals:signal([]),goalDetails:signal([goal]),actionItems:signal([]),history:signal([]),saveGoal:jasmine.createSpy().and.resolveTo(true),deleteGoal:jasmine.createSpy().and.resolveTo(true)};
    TestBed.configureTestingModule({imports:[PdiGoalsPageComponent],providers:[provideRouter([]),{provide:WorkspaceService,useValue:workspace}]});
    fixture=TestBed.createComponent(PdiGoalsPageComponent);page=fixture.componentInstance;
  });
  it('shows a first-goal action when the selected employee has no goals',()=>{
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nenhuma meta cadastrada');
    const action=Array.from(fixture.nativeElement.querySelectorAll('button')).find((button:any)=>button.textContent.includes('Cadastrar primeira meta')) as HTMLButtonElement;
    action.click();fixture.detectChanges();
    expect(page.editorOpen()).toBeTrue();expect(fixture.nativeElement.textContent).toContain('Responsável:');expect(page.draft.employeeId).toBe(employee.id);
  });
  it('saves the new goal against the selected employee',async()=>{
    page.newGoal();page.draft={...page.draft,title:'Nova meta',summary:'Concluir a trilha de liderança',dueDate:'2027-05-31'};
    await page.save();
    expect(workspace['saveGoal']).toHaveBeenCalledWith(null,jasmine.objectContaining({employeeId:employee.id,title:'Nova meta',dueDate:'2027-05-31',progress:0}));
    expect(page.editorOpen()).toBeFalse();
  });
  it('keeps the draft open when the backend rejects the save',async()=>{
    workspace['saveGoal'].and.resolveTo(false);page.newGoal();page.draft.title='Continuar depois';await page.save();
    expect(page.editorOpen()).toBeTrue();expect(page.draft.title).toBe('Continuar depois');
  });
  it('uses ISO dates when editing and navigates explicitly when selecting a member',async()=>{
    page.editGoal(goal.id);expect(page.draft.dueDate).toBe('2027-05-31');
    await page.save();expect(workspace['saveGoal']).toHaveBeenCalledWith(goal.id,jasmine.objectContaining({employeeId:employee.id,progress:20}));
    const router=TestBed.inject(Router);spyOn(router,'navigate').and.resolveTo(true);page.selectMember('employee-2');
    expect(router.navigate).toHaveBeenCalledWith([],jasmine.objectContaining({queryParams:{memberId:'employee-2'},queryParamsHandling:'merge'}));
  });
});
