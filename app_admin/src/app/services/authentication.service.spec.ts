import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthenticationService } from './authentication.service';

function makeToken(expOffsetSeconds: number): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      email: 'admin@travlr.com',
      name: 'Travlr Admin',
      exp: Math.floor(Date.now() / 1000) + expOffsetSeconds,
    })
  );
  return `${header}.${payload}.sig`;
}

describe('AuthenticationService', () => {
  let service: AuthenticationService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthenticationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should validate non-expired and expired tokens', () => {
    expect(service.isLoggedIn()).toBe(false);

    service.saveToken(makeToken(3600));
    expect(service.isLoggedIn()).toBe(true);
    expect(service.getCurrentUser()).toEqual({
      email: 'admin@travlr.com',
      name: 'Travlr Admin',
    });

    service.saveToken(makeToken(-60));
    expect(service.isLoggedIn()).toBe(false);

    service.logout();
    expect(service.getToken()).toBe('');
  });

  it('should store JWT upon login and register', () => {
    const token = makeToken(3600);
    service.login({ email: 'admin@travlr.com', name: '' }, 'pw123').subscribe();
    const loginReq = httpMock.expectOne('http://localhost:3000/api/login');
    loginReq.flush({ token });
    expect(service.getToken()).toBe(token);

    service.logout();
    service.register({ email: 'new@travlr.com', name: 'New Admin' }, 'pw123').subscribe();
    const regReq = httpMock.expectOne('http://localhost:3000/api/register');
    regReq.flush({ token });
    expect(service.getToken()).toBe(token);
  });
});
