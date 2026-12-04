import { HttpClient, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthenticationService } from '../services/authentication.service';
import { authInterceptProvider } from './jwt.interceptor';

function validToken(): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      email: 'admin@travlr.com',
      name: 'Admin',
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  );
  return `${header}.${payload}.sig`;
}

describe('JwtInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authService: AuthenticationService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        authInterceptProvider,
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthenticationService);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should attach Bearer token to protected API requests but not login/register', () => {
    const token = validToken();
    authService.saveToken(token);

    http.post('http://localhost:3000/api/trips', {}).subscribe();
    const tripsReq = httpMock.expectOne('http://localhost:3000/api/trips');
    expect(tripsReq.request.headers.get('Authorization')).toBe(`Bearer ${token}`);
    tripsReq.flush({});

    http.post('http://localhost:3000/api/login', {}).subscribe();
    const loginReq = httpMock.expectOne('http://localhost:3000/api/login');
    expect(loginReq.request.headers.has('Authorization')).toBe(false);
    loginReq.flush({ token });
  });
});
