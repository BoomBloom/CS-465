import { Inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthResponse } from '../models/auth-response';
import { User } from '../models/user';
import { BROWSER_STORAGE } from '../storage';
import { TripData } from './trip-data.service';

const TOKEN_STORAGE_KEY = 'travlr-token';

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  private readonly loggedInState = signal<boolean>(false);

  constructor(
    @Inject(BROWSER_STORAGE) private readonly storage: Storage,
    private readonly tripDataService: TripData
  ) {
    this.loggedInState.set(this.hasValidToken());
  }

  public getToken(): string {
    return this.storage.getItem(TOKEN_STORAGE_KEY) || '';
  }

  public saveToken(token: string): void {
    this.storage.setItem(TOKEN_STORAGE_KEY, token);
    this.loggedInState.set(this.hasValidToken());
  }

  public logout(): void {
    this.storage.removeItem(TOKEN_STORAGE_KEY);
    this.loggedInState.set(false);
  }

  public isLoggedIn(): boolean {
    return this.loggedInState() && this.hasValidToken();
  }

  public getCurrentUser(): User {
    const payload = this.decodePayload();
    if (!payload) {
      return new User();
    }
    return {
      email: typeof payload.email === 'string' ? payload.email : '',
      name: typeof payload.name === 'string' ? payload.name : '',
    };
  }

  public login(user: User, passwd: string): Observable<AuthResponse> {
    return this.tripDataService.login(user, passwd).pipe(
      tap((response) => {
        if (response?.token) {
          this.saveToken(response.token);
        }
      })
    );
  }

  public register(user: User, passwd: string): Observable<AuthResponse> {
    return this.tripDataService.register(user, passwd).pipe(
      tap((response) => {
        if (response?.token) {
          this.saveToken(response.token);
        }
      })
    );
  }

  private hasValidToken(): boolean {
    const payload = this.decodePayload();
    if (!payload || typeof payload.exp !== 'number') {
      return false;
    }
    return payload.exp > Date.now() / 1000;
  }

  private decodePayload(): { email?: string; name?: string; exp?: number } | null {
    const token = this.getToken();
    if (!token) {
      return null;
    }

    const segments = token.split('.');
    if (segments.length !== 3 || !segments[1]) {
      return null;
    }

    try {
      const base64 = segments[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      return JSON.parse(atob(padded));
    } catch {
      return null;
    }
  }
}
