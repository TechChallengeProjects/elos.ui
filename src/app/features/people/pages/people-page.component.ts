import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, of, switchMap, timer } from 'rxjs';
import { ElosApiService } from '../../../core/api/elos-api.service';
import { FormsModule } from '@angular/forms';
import { PersonDto, PersonRequest } from '../../../core/api/api.models';
import { WorkspaceService } from '../../../core/services/workspace.service';

@Component({
  selector:'app-people-page',standalone:true,imports:[FormsModule],
  template:`
    <div class="page-shell">
      <section class="surface-panel people-editor">
        <h2 class="panel-title">{{editingId() ? 'Editar conta' : isAdmin() ? 'Cadastrar administrador ou gerente' : 'Cadastrar liderado'}}</h2>
        <p class="muted">A senha temporária deverá ser substituída no primeiro acesso.</p>
        <form #form="ngForm" class="crud-form" (ngSubmit)="save()">
          <label>Nome<input name="name" required maxlength="200" [ngModel]="draft.name" (ngModelChange)="nameChanged($event)" /></label>
          <label>Username<input name="username" [required]="!automaticUsername" minlength="3" maxlength="64" pattern="[a-zA-Z0-9._-]+" [ngModel]="draft.username" (ngModelChange)="usernameChanged($event)" autocomplete="off" /></label>
          <label>Cargo<input name="title" required maxlength="200" [(ngModel)]="draft.title" /></label>
          <label>Área<input name="department" required maxlength="200" [(ngModel)]="draft.department" /></label>
          <label>Perfil<select name="role" [(ngModel)]="draft.role" [disabled]="!!editingId()">@if(isAdmin()){<option value="manager">Gerente</option><option value="admin">Administrador</option>}@else{<option value="employee">Liderado</option>}</select></label>
          <label>{{editingId() ? 'Nova senha temporária (opcional)' : 'Senha temporária'}}<input name="password" type="password" [required]="!editingId() || needsPassword" minlength="5" maxlength="128" [(ngModel)]="draft.temporaryPassword" autocomplete="new-password" /></label>
          <button class="pill" type="submit" [disabled]="form.invalid || workspace.busy()">{{workspace.saving() ? 'Salvando...' : 'Salvar conta'}}</button>
          @if(editingId()){<button class="outline-pill" type="button" (click)="reset()">Cancelar edição</button>}
        </form>
      </section>
      @if(isAdmin()){
        <section class="surface-panel people-editor"><h2 class="panel-title">Transferir liderado</h2><p class="muted">Atualize o gerente responsável sem excluir metas, ações ou conversas anteriores.</p>
          <form #transferForm="ngForm" class="crud-form" (ngSubmit)="transfer()">
            <label>Liderado<select name="employee" [(ngModel)]="transferId" required><option value="">Selecione</option>@for(person of employees();track person.id){<option [value]="person.id">{{person.name}} · {{managerName(person.managerId)}}</option>}</select></label>
            <label>Novo gerente<select name="manager" [(ngModel)]="transferManagerId" required><option value="">Selecione</option>@for(person of managers();track person.id){<option [value]="person.id">{{person.name}}</option>}</select></label>
            <button class="pill" type="submit" [disabled]="transferForm.invalid || workspace.busy()">Atualizar vínculo</button>
          </form>
        </section>
      }
      <section class="surface-panel team-directory"><div class="directory-heading"><h2 class="panel-title">{{isAdmin() ? 'Contas e vínculos' : 'Meus liderados'}}</h2><span class="directory-count">{{visibleAccounts().length}} {{visibleAccounts().length === 1 ? 'pessoa' : 'pessoas'}}</span></div>
        @if(isAdmin()){
          <div class="account-tabs" role="tablist" aria-label="Categorias de contas">
            @for(tab of accountTabs;track tab.role){
              <button type="button" role="tab" [id]="'accounts-tab-' + tab.role" [attr.aria-selected]="activeAccountTab() === tab.role" aria-controls="accounts-panel" [attr.tabindex]="activeAccountTab() === tab.role ? 0 : -1" [class.active]="activeAccountTab() === tab.role" (click)="activeAccountTab.set(tab.role)" (keydown)="onTabKeydown($event,tab.role)">{{tab.label}} <span class="tab-count">{{accountCount(tab.role)}}</span></button>
            }
          </div>
        }
        <div id="accounts-panel" [attr.role]="isAdmin() ? 'tabpanel' : null" [attr.aria-labelledby]="isAdmin() ? 'accounts-tab-' + activeAccountTab() : null">
        <div class="table-scroll" tabindex="0" role="region" aria-label="Contas cadastradas"><table class="people-table"><thead><tr><th scope="col">Nome / username</th><th scope="col">Perfil</th><th scope="col">Gerente</th><th scope="col">Situação</th><th scope="col">Ações</th></tr></thead><tbody>
          @for(person of visibleAccounts();track person.id){<tr><td><strong>{{person.name}}</strong><div class="muted">{{person.username || 'Acesso ainda não configurado'}}</div></td><td>{{roleLabel(person.role)}}</td><td>{{managerName(person.managerId)}}</td><td><span class="status-badge" [class.status-success]="person.isActive" [class.status-warning]="!person.isActive">{{person.isActive ? 'Ativa' : 'Desativada'}}</span></td><td>
            @if(canManage(person) && person.id !== workspace.activeUser().id){<div class="table-actions"><button type="button" class="ghost-pill" [disabled]="workspace.busy()" (click)="edit(person)">Editar / redefinir senha</button><button type="button" class="outline-pill" [disabled]="workspace.busy()" (click)="workspace.setPersonActive(person.id,!person.isActive)">{{person.isActive ? 'Desativar' : 'Ativar'}}</button></div>}
            @else if(person.role === 'employee' && isAdmin()){<span class="muted">Gerenciado pelo gerente</span>}
            @else{<span class="muted">Sua conta</span>}
          </td></tr>}@empty{<tr><td colspan="5"><div class="empty-state">{{isAdmin() ? 'Nenhuma conta nesta aba.' : 'Nenhum liderado cadastrado.'}}</div></td></tr>}
        </tbody></table></div>
        </div>
      </section>
    </div>
  `,styles:[`
    .people-editor{padding:24px}.people-editor>p{margin-top:8px}
    .account-tabs{display:flex;gap:8px;padding:0 24px 16px;flex-wrap:wrap;border-bottom:1px solid var(--border-default)}
    .account-tabs button{display:inline-flex;align-items:center;gap:8px;min-height:42px;padding:8px 16px;border-radius:8px;background:transparent;color:var(--text-secondary);font-size:14px;font-weight:600;border:1px solid transparent}
    .account-tabs button:hover{background:#f4f7f8}.account-tabs button.active{background:#edf5f2;color:#24645f;border-color:#cce3dc}
    .tab-count{padding:1px 7px;border-radius:5px;background:#e9eef1;font-size:12px}.active .tab-count{background:#d5eae3;color:#174b46}
  `],changeDetection:ChangeDetectionStrategy.OnPush
})
export class PeoplePageComponent {
  readonly workspace=inject(WorkspaceService);
  private readonly api=inject(ElosApiService);
  private readonly names=new Subject<string>();
  readonly suggesting=signal(false);
  automaticUsername=true;
  readonly isAdmin=computed(()=>this.workspace.role()==='admin');
  readonly accounts=computed(()=>this.workspace.people().filter(p=>this.isAdmin() || (p.role==='employee' && p.managerId===this.workspace.activeUser().id)));
  readonly accountTabs: {role:PersonDto['role'];label:string}[]=[{role:'manager',label:'Gerentes'},{role:'employee',label:'Liderados'},{role:'admin',label:'Administradores'}];
  readonly activeAccountTab=signal<PersonDto['role']>('manager');
  readonly visibleAccounts=computed(()=>this.isAdmin() ? this.accounts().filter(person=>person.role===this.activeAccountTab()) : this.accounts());
  accountCount(role:PersonDto['role']):number{return this.accounts().filter(person=>person.role===role).length;}
  onTabKeydown(event:KeyboardEvent,role:PersonDto['role']):void{
    const index=this.accountTabs.findIndex(tab=>tab.role===role);
    const next=event.key==='ArrowRight'?(index+1)%this.accountTabs.length:event.key==='ArrowLeft'?(index+this.accountTabs.length-1)%this.accountTabs.length:event.key==='Home'?0:event.key==='End'?this.accountTabs.length-1:-1;
    if(next<0)return;
    event.preventDefault();const nextRole=this.accountTabs[next].role;this.activeAccountTab.set(nextRole);
    (event.currentTarget as HTMLElement).parentElement?.querySelector<HTMLButtonElement>('#accounts-tab-'+nextRole)?.focus();
  }
  readonly employees=computed(()=>this.workspace.people().filter(p=>p.role==='employee'));
  readonly managers=computed(()=>this.workspace.people().filter(p=>p.role==='manager' && p.isActive));
  readonly editingId=signal<string|null>(null);
  draft:PersonRequest=this.empty();needsPassword=false;transferId='';transferManagerId='';
  private empty():PersonRequest{return{name:'',username:'',temporaryPassword:'',role:this.isAdmin()?'manager':'employee',title:'',department:'',managerId:this.isAdmin()?null:this.workspace.activeUser().id};}
  canManage(p:PersonDto):boolean{return this.isAdmin()?p.role!=='employee':p.role==='employee'&&p.managerId===this.workspace.activeUser().id;}
  managerName(id:string|null):string{return this.workspace.people().find(p=>p.id===id)?.name ?? '—';}
  roleLabel(role:string):string{return role==='admin'?'Administrador':role==='manager'?'Gerente':'Liderado';}
  constructor(){
    this.names.pipe(switchMap(name=>{
      if(!name.trim() || !this.automaticUsername){this.suggesting.set(false);return of({username:''});}
      this.suggesting.set(true);
      return timer(300).pipe(switchMap(()=>this.api.suggestUsername(name)),catchError(()=>of({username:''})));
    }),takeUntilDestroyed()).subscribe(result=>{this.suggesting.set(false);if(this.automaticUsername)this.draft.username=result.username;});
  }
  nameChanged(name:string):void{this.draft.name=name;if(this.automaticUsername)this.names.next(name);}
  usernameChanged(username:string):void{this.draft.username=username;this.automaticUsername=false;this.names.next('');}
  edit(p:PersonDto):void{this.names.next('');this.editingId.set(p.id);this.automaticUsername=!p.username;this.needsPassword=!p.username;this.draft={name:p.name,username:p.username??'',role:p.role,title:p.title,department:p.department,managerId:p.managerId,temporaryPassword:''};if(this.automaticUsername)this.names.next(p.name);}
  reset():void{this.names.next('');this.editingId.set(null);this.needsPassword=false;this.automaticUsername=true;this.draft=this.empty();}
  async save():Promise<void>{if(await this.workspace.savePerson(this.editingId(),{...this.draft,autoGenerateUsername:this.automaticUsername}))this.reset();}
  async transfer():Promise<void>{if(await this.workspace.transferPerson(this.transferId,this.transferManagerId)){this.transferId='';this.transferManagerId='';}}
}
