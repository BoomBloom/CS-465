import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { User } from '../models/user';
import { AuthenticationService } from '../services/authentication.service';

@Component({
  imports: [FormsModule],
  selector: 'app-login',
  styleUrl: './login.component.css',
  templateUrl: './login.component.html',
})
export class Login {
  private readonly router = inject(Router);
  private readonly authenticationService = inject(AuthenticationService);

  protected readonly mode = signal<'login' | 'register'>('login');
  protected readonly formError = signal('');
  protected readonly submitting = signal(false);

  public credentials = {
    name: '',
    email: '',
    password: '',
  };

  setMode(nextMode: 'login' | 'register'): void {
    this.mode.set(nextMode);
    this.formError.set('');
  }

  public onLoginSubmit(): void {
    this.formError.set('');
    const email = this.credentials.email.trim();
    const password = this.credentials.password;
    const name = this.credentials.name.trim();

    if (this.mode() === 'register' && (!name || !email || !password)) {
      this.formError.set('Name, email, and password are required to register.');
      return;
    }

    if (this.mode() === 'login' && (!email || !password)) {
      this.formError.set('Email address and password are required, please try again.');
      return;
    }

    this.doAuth(name, email, password);
  }

  private doAuth(name: string, email: string, password: string): void {
    const user: User = { name, email };
    this.submitting.set(true);

    const authCall$ =
      this.mode() === 'register'
        ? this.authenticationService.register(user, password)
        : this.authenticationService.login(user, password);

    authCall$.subscribe({
      next: () => {
        this.submitting.set(false);
        this.router.navigate(['']);
      },
      error: (err) => {
        this.submitting.set(false);
        this.formError.set(
          err?.error?.message || 'Authentication failed. Please check your credentials and try again.'
        );
      },
    });
  }
}
