import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ELOS_API_URL } from '../api/api-url';
import { ElosApiService } from '../api/elos-api.service';
import { PersonDto } from '../api/api.models';
import { AuthService } from './auth.service';
import { authInterceptor } from './auth.interceptor';

describe('API on a separate HTTPS host',()=>{
  const base='https://api.example.com/api';
  const user:PersonDto={id:'manager-1',name:'Pessoa',username:'PesTeste',role:'manager',title:'Gerente',department:'Produto',avatarInitials:'PT',managerId:null,isActive:true,mustChangePassword:false};
  let http:HttpTestingController;
  let auth:AuthService;
  beforeEach(()=>{
    TestBed.configureTestingModule({providers:[provideHttpClient(withInterceptors([authInterceptor])),provideHttpClientTesting(),
      {provide:ELOS_API_URL,useValue:base},{provide:Router,useValue:{navigate:jasmine.createSpy().and.resolveTo(true)}}]});
    auth=TestBed.inject(AuthService);http=TestBed.inject(HttpTestingController);
  });
  afterEach(()=>http.verify());
  function csrf():void {
    const request=http.expectOne(base+'/auth/csrf');
    expect(request.request.withCredentials).toBeTrue();request.flush({token:'test-csrf'});
  }
  it('uses the configured host for login, session restore, password changes and logout',fakeAsync(()=>{
    void auth.login('PesTeste','temporary-test-password');csrf();
    const login=http.expectOne(base+'/auth/login');
    expect(login.request.withCredentials).toBeTrue();expect(login.request.headers.get('X-CSRF-TOKEN')).toBe('test-csrf');
    login.flush(user);tick();expect(auth.user()?.id).toBe(user.id);
    void auth.restore();const restore=http.expectOne(base+'/auth/me');expect(restore.request.withCredentials).toBeTrue();restore.flush(user);tick();
    void auth.changePassword('temporary-test-password','changed-test-password');csrf();
    http.expectOne(base+'/auth/change-password').flush(user);tick();
    void auth.logout();csrf();http.expectOne(base+'/auth/logout').flush(null);tick();expect(auth.user()).toBeNull();
  }));
  it('uses the same host and antiforgery protection for data writes',fakeAsync(()=>{
    void TestBed.inject(ElosApiService).saveNotes('meeting-1','Minhas notas');csrf();
    const request=http.expectOne(base+'/meetings/meeting-1/notes');
    expect(request.request.body).toEqual({content:'Minhas notas'});expect(request.request.withCredentials).toBeTrue();
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('test-csrf');request.flush({});tick();
  }));
  it('does not send credentials or fetch CSRF for unrelated hosts or similar paths',()=>{
    const client=TestBed.inject(HttpClient);
    for(const url of ['https://api.example.com.evil.test/api/goals','https://api.example.com/apiculture','/api/goals','/assets/config.json']){
      client.post(url,{}).subscribe();const request=http.expectOne(url);
      expect(request.request.withCredentials).toBeFalse();expect(request.request.headers.has('X-CSRF-TOKEN')).toBeFalse();request.flush({});
    }
  });
  it('expires a rejected session on the configured host even with query parameters',()=>{
    auth.user.set(user);
    TestBed.inject(HttpClient).get(base+'/goals?filter=active').subscribe({error:()=>{}});
    http.expectOne(base+'/goals?filter=active').flush({}, {status:401,statusText:'Unauthorized'});
    expect(auth.user()).toBeNull();
  });
  it('shows the server retry interval for a temporary login lock without expiring a session',fakeAsync(()=>{
    void auth.login('admin','wrong');csrf();
    http.expectOne(base+'/auth/login').flush({detail:'Muitas tentativas de acesso.'},
      {status:429,statusText:'Too Many Requests',headers:{'Retry-After':'900'}});
    tick();
    expect(auth.error()).toContain('Muitas tentativas de acesso.');
    expect(auth.error()).toContain('15 minuto(s)');
    expect(auth.busy()).toBeFalse();
  }));
});
