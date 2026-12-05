import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';
import { PersonDto } from '../api/api.models';

describe('Authentication HTTP flow',()=>{
  let auth:AuthService;let http:HttpTestingController;let router:{navigate:jasmine.Spy};
  const user:PersonDto={id:'admin-1',name:'Admin',username:'admin',role:'admin',title:'Admin',department:'TI',avatarInitials:'AD',managerId:null,isActive:true,mustChangePassword:true};
  beforeEach(()=>{
    router={navigate:jasmine.createSpy().and.returnValue(Promise.resolve(true))};
    TestBed.configureTestingModule({providers:[provideHttpClient(withInterceptors([authInterceptor])),provideHttpClientTesting(),{provide:Router,useValue:router}]});
    auth=TestBed.inject(AuthService);http=TestBed.inject(HttpTestingController);
  });
  afterEach(()=>http.verify());
  it('obtains CSRF protection and sends login credentials with cookies',fakeAsync(()=>{
    void auth.login('admin','temporary-test-password');
    http.expectOne('/api/auth/csrf').flush({token:'csrf-test-token'});
    const request=http.expectOne('/api/auth/login');
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('csrf-test-token');
    expect(request.request.withCredentials).toBeTrue();
    request.flush(user);tick();
    expect(auth.user()?.role).toBe('admin');
    expect(router.navigate).toHaveBeenCalledWith(['/change-password']);
  }));
  it('clears authenticated data when the API rejects an expired session',fakeAsync(()=>{
    auth.user.set({...user,mustChangePassword:false});
    TestBed.inject(HttpClient).get('/api/goals').subscribe({error:()=>{}});
    http.expectOne('/api/goals').flush({}, {status:401,statusText:'Unauthorized'});tick();
    expect(auth.user()).toBeNull();expect(router.navigate).toHaveBeenCalledWith(['/login']);
    expect(auth.error()).toBe('Sua sessão expirou. Entre novamente.');
  }));
  it('does not discard a valid session for a forbidden record or an internal error',()=>{
    auth.user.set({...user,mustChangePassword:false});
    for(const status of [403,500]) {
      TestBed.inject(HttpClient).get('/api/goals').subscribe({error:()=>{}});
      http.expectOne('/api/goals').flush({detail:'Operação indisponível.'},{status,statusText:'Error'});
      expect(auth.user()?.id).toBe(user.id);
    }
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('handles a rejected current-user request after login as an expired session',()=>{
    auth.user.set({...user,mustChangePassword:false});
    TestBed.inject(HttpClient).get('/api/auth/me').subscribe({error:()=>{}});
    http.expectOne('/api/auth/me').flush({},{status:401,statusText:'Unauthorized'});
    expect(auth.user()).toBeNull();expect(auth.error()).toContain('Sua sessão expirou');
  });
});
