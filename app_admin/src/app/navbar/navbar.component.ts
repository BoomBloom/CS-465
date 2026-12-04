import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-navbar',
  styleUrl: './navbar.component.css',
  templateUrl: './navbar.component.html',
})
export class Navbar {
  private readonly authenticationService = inject(AuthenticationService);
  private readonly router = inject(Router);

  public isLoggedIn(): boolean {
    return this.authenticationService.isLoggedIn();
  }

  public getCurrentUserName(): string {
    if (!this.isLoggedIn()) {
      return '';
    }
    const user = this.authenticationService.getCurrentUser();
    return user.name || user.email;
  }

  public onLogout(): void {
    this.authenticationService.logout();
    this.router.navigate(['']);
  }
}
